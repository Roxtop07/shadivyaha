"""Vehicle master: the company's cars and drivers, picked from on the travel desk."""

from __future__ import annotations

import re
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import selectinload

from app.deps import DbSession, StaffPrincipal, require_hospitality, require_staff
from app.models.travel import Driver, Vehicle
from app.schemas.fleet import DriverIn, DriverOut, DriverPatch, VehicleIn, VehicleOut, VehiclePatch
from app.services.phone import InvalidPhoneNumber, normalise_phone

router = APIRouter(prefix="/api/v1/admin/fleet", tags=["admin_fleet"], dependencies=[Depends(require_staff)])


def _registration(raw: str) -> str:
    """'rj14 ab-1234' -> 'RJ14 AB 1234': one spelling, so duplicates are caught."""
    return re.sub(r"[\s-]+", " ", raw.strip().upper())


def _phone(raw: str | None, field: str) -> str | None:
    try:
        return normalise_phone(raw)
    except InvalidPhoneNumber as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"Invalid {field}") from exc


def _languages(values: list[str]) -> list[str]:
    seen: list[str] = []
    for v in values:
        name = v.strip().title()
        if name and name not in seen:
            seen.append(name)
    return seen


async def _driver(db: DbSession, principal: StaffPrincipal, driver_id: uuid.UUID) -> Driver:
    driver = (
        await db.execute(
            select(Driver).where(Driver.id == driver_id, Driver.organization_id == principal.organization_id)
        )
    ).scalar_one_or_none()
    if driver is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Driver not found")
    return driver


async def _vehicle(db: DbSession, principal: StaffPrincipal, vehicle_id: uuid.UUID) -> Vehicle:
    vehicle = (
        await db.execute(
            select(Vehicle)
            .options(selectinload(Vehicle.default_driver))
            .where(Vehicle.id == vehicle_id, Vehicle.organization_id == principal.organization_id)
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if vehicle is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    return vehicle


# -- drivers -----------------------------------------------------------------


@router.get("/drivers", response_model=list[DriverOut])
async def list_drivers(principal: StaffPrincipal, db: DbSession) -> list[Driver]:
    return list(
        (
            await db.execute(
                select(Driver)
                .where(Driver.organization_id == principal.organization_id)
                .order_by(Driver.is_active.desc(), Driver.full_name)
            )
        ).scalars()
    )


@router.post("/drivers", response_model=DriverOut, dependencies=[Depends(require_hospitality)])
async def create_driver(body: DriverIn, principal: StaffPrincipal, db: DbSession) -> Driver:
    driver = Driver(
        organization_id=principal.organization_id,
        full_name=body.full_name.strip(),
        phone=_phone(body.phone, "driver phone"),
        alternate_phone=_phone(body.alternate_phone, "alternate phone"),
        licence_number=(body.licence_number or "").strip() or None,
        languages=_languages(body.languages),
        notes=body.notes,
        is_active=True,
    )
    db.add(driver)
    await db.commit()
    await db.refresh(driver)
    return driver


@router.patch("/drivers/{driver_id}", response_model=DriverOut, dependencies=[Depends(require_hospitality)])
async def update_driver(driver_id: uuid.UUID, body: DriverPatch, principal: StaffPrincipal, db: DbSession) -> Driver:
    driver = await _driver(db, principal, driver_id)
    data = body.model_dump(exclude_unset=True)
    if "phone" in data and data["phone"] is not None:
        data["phone"] = _phone(data["phone"], "driver phone")
    if "alternate_phone" in data:
        data["alternate_phone"] = _phone(data["alternate_phone"], "alternate phone")
    if "languages" in data and data["languages"] is not None:
        data["languages"] = _languages(data["languages"])
    for field, value in data.items():
        if value is not None or field in {"alternate_phone", "licence_number", "notes"}:
            setattr(driver, field, value)
    await db.commit()
    await db.refresh(driver)
    return driver


# -- vehicles ----------------------------------------------------------------


@router.get("/vehicles", response_model=list[VehicleOut])
async def list_vehicles(principal: StaffPrincipal, db: DbSession) -> list[Vehicle]:
    return list(
        (
            await db.execute(
                select(Vehicle)
                .options(selectinload(Vehicle.default_driver))
                .where(Vehicle.organization_id == principal.organization_id)
                .order_by(Vehicle.is_active.desc(), Vehicle.seat_capacity, Vehicle.registration_number)
            )
        ).scalars()
    )


@router.post("/vehicles", response_model=VehicleOut, dependencies=[Depends(require_hospitality)])
async def create_vehicle(body: VehicleIn, principal: StaffPrincipal, db: DbSession) -> Vehicle:
    if body.default_driver_id:
        await _driver(db, principal, body.default_driver_id)
    vehicle = Vehicle(
        organization_id=principal.organization_id,
        registration_number=_registration(body.registration_number),
        make_model=(body.make_model or "").strip() or None,
        vehicle_class=(body.vehicle_class or "").strip() or None,
        seat_capacity=body.seat_capacity,
        luggage_capacity=body.luggage_capacity,
        has_ac=body.has_ac,
        wheelchair_accessible=body.wheelchair_accessible,
        has_luggage_carrier=body.has_luggage_carrier,
        default_driver_id=body.default_driver_id,
        is_active=True,
    )
    db.add(vehicle)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Vehicle {vehicle.registration_number} is already in the vehicle master.",
        ) from exc
    return await _vehicle(db, principal, vehicle.id)


@router.patch("/vehicles/{vehicle_id}", response_model=VehicleOut, dependencies=[Depends(require_hospitality)])
async def update_vehicle(
    vehicle_id: uuid.UUID, body: VehiclePatch, principal: StaffPrincipal, db: DbSession
) -> Vehicle:
    vehicle = await _vehicle(db, principal, vehicle_id)
    data = body.model_dump(exclude_unset=True)
    if data.get("default_driver_id"):
        await _driver(db, principal, data["default_driver_id"])
    if data.get("registration_number"):
        data["registration_number"] = _registration(data["registration_number"])
    for field, value in data.items():
        if value is not None or field in {"default_driver_id", "make_model", "vehicle_class", "luggage_capacity"}:
            setattr(vehicle, field, value)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Another vehicle has that registration number.") from exc
    return await _vehicle(db, principal, vehicle_id)
