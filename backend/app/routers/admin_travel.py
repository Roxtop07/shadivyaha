"""Admin travel operations board endpoints.

One card per guest arrival (``GuestTrip``). Chauffeur details and the 7-step
SOP live on the trip's ``Pickup`` and its ``PickupChecklistItem`` rows, so
ticks survive restarts and every tick records which staff member made it.
"""

from __future__ import annotations

import uuid
from datetime import UTC, datetime
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import (
    CurrentEvent,
    DbSession,
    StaffPrincipal,
    get_event_for_principal,
    require_coordinator,
    require_hospitality,
    require_staff,
)
from app.models.enums import DriveArrangement, PickupStatus, RsvpStatus, TransportMode, TripDirection
from app.models.guest import Guest
from app.models.travel import Driver, GuestTrip, Pickup, PickupChecklistItem, Vehicle
from app.schemas.travel import AssignChauffeurRequest, PickupOut, PickupSopItemOut, ToggleSopRequest
from app.services.phone import InvalidPhoneNumber, normalise_phone
from app.services.seed_data import PICKUP_SOP_ITEMS

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}/travel",
    tags=["admin_travel"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)

_SOP_CODES = {item["code"] for item in PICKUP_SOP_ITEMS}
#: A pickup in one of these states was closed out by a person; ticks don't move it.
_TERMINAL_STATUSES = {PickupStatus.DROPPED, PickupStatus.NO_SHOW, PickupStatus.CANCELLED}


def _trips_query(event_id: uuid.UUID):
    return (
        select(GuestTrip)
        .options(
            selectinload(GuestTrip.guest),
            selectinload(GuestTrip.pickups)
            .selectinload(Pickup.checklist_items)
            .selectinload(PickupChecklistItem.completed_by),
            selectinload(GuestTrip.pickups).selectinload(Pickup.assigned_staff),
            selectinload(GuestTrip.pickups).selectinload(Pickup.vehicle),
            selectinload(GuestTrip.pickups).selectinload(Pickup.driver),
        )
        .where(GuestTrip.event_id == event_id, GuestTrip.direction == TripDirection.ARRIVAL)
    )


def _pickup_of(trip: GuestTrip) -> Pickup | None:
    return min(trip.pickups, key=lambda p: p.created_at or datetime.min.replace(tzinfo=UTC), default=None)


def _sop_items(pickup: Pickup | None) -> list[PickupSopItemOut]:
    done = {item.code: item for item in pickup.checklist_items} if pickup else {}
    items: list[PickupSopItemOut] = []
    for sop in PICKUP_SOP_ITEMS:
        row = done.get(sop["code"])
        checked = bool(row and row.completed_at)
        items.append(
            PickupSopItemOut(
                code=sop["code"],
                question=sop["question"],
                helper_text=sop.get("helper_text"),
                is_checked=checked,
                checked_at=row.completed_at if checked else None,
                checked_by_staff_id=row.completed_by_staff_id if checked else None,
                checked_by_staff_name=(
                    row.completed_by.full_name if checked and row.completed_by else None
                ),
            )
        )
    return items


def _status(pickup: Pickup | None, checked_count: int) -> PickupStatus:
    if pickup and pickup.status in _TERMINAL_STATUSES:
        return pickup.status
    if checked_count >= 6:
        return PickupStatus.GUEST_MET
    if checked_count >= 1:
        return PickupStatus.EN_ROUTE
    if pickup and pickup.driver_name_snapshot:
        return PickupStatus.ASSIGNED
    return PickupStatus.UNASSIGNED


def _pickup_out(trip: GuestTrip) -> PickupOut:
    guest = trip.guest
    pickup = _pickup_of(trip)
    sop = _sop_items(pickup)
    return PickupOut(
        id=str(trip.id),
        trip_id=str(trip.id),
        guest_id=str(guest.id),
        guest_name=guest.full_name,
        guest_phone=guest.phone,
        pax=trip.pax_travelling or guest.pax,
        travel_date=trip.travel_date.isoformat() if trip.travel_date else "",
        scheduled_at=trip.scheduled_at.isoformat() if trip.scheduled_at else "",
        scheduled_time_text=trip.scheduled_time_text,
        mode=trip.mode,
        service_number=trip.service_number,
        origin_city=trip.origin_city or "",
        arrival_point=trip.arrival_point,
        terminal=trip.terminal,
        status=_status(pickup, sum(1 for s in sop if s.is_checked)),
        driver_name=pickup.driver_name_snapshot if pickup else None,
        driver_phone=pickup.driver_phone_snapshot if pickup else None,
        vehicle_number=pickup.vehicle_registration_snapshot if pickup else None,
        assigned_coordinator_id=(
            str(pickup.assigned_staff_id) if pickup and pickup.assigned_staff_id else None
        ),
        assigned_coordinator_name=(
            pickup.assigned_staff.full_name if pickup and pickup.assigned_staff else None
        ),
        is_vip=guest.is_vip,
        special_requirements=trip.special_requirements or guest.preferences,
        drive_arrangement=trip.drive_arrangement,
        pickup_point=pickup.pickup_point if pickup else None,
        placard_text=(pickup.placard_text if pickup and pickup.placard_text else guest.full_name),
        vehicle_id=str(pickup.vehicle_id) if pickup and pickup.vehicle_id else None,
        driver_id=str(pickup.driver_id) if pickup and pickup.driver_id else None,
        vehicle_model=pickup.vehicle.make_model if pickup and pickup.vehicle else None,
        vehicle_capacity=pickup.vehicle.seat_capacity if pickup and pickup.vehicle else None,
        driver_languages=(pickup.driver.languages or []) if pickup and pickup.driver else [],
        sop_checklist=sop,
    )


async def _load_trip(db: DbSession, event_id: uuid.UUID, trip_id: str) -> GuestTrip:
    try:
        trip_uuid = uuid.UUID(trip_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pickup not found") from exc
    trip = (
        await db.execute(_trips_query(event_id).where(GuestTrip.id == trip_uuid))
    ).scalar_one_or_none()
    if trip is None or trip.guest is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pickup not found")
    return trip


async def _ensure_pickup(db: DbSession, trip: GuestTrip) -> Pickup:
    """The trip's pickup row, created with the full SOP checklist on first use."""
    pickup = _pickup_of(trip)
    if pickup is not None:
        return pickup
    pickup = Pickup(
        event_id=trip.event_id,
        trip_id=trip.id,
        guest_id=trip.guest_id,
        status=PickupStatus.UNASSIGNED,
        scheduled_for=trip.scheduled_at,
    )
    db.add(pickup)
    await db.flush()
    for position, sop in enumerate(PICKUP_SOP_ITEMS, start=1):
        db.add(
            PickupChecklistItem(
                event_id=trip.event_id,
                pickup_id=pickup.id,
                code=sop["code"],
                label=sop["question"],
                helper_text=sop.get("helper_text"),
                position=position,
                stage=sop.get("stage", "pre_arrival"),
                is_required=sop.get("is_required", True),
            )
        )
    await db.flush()
    return pickup


async def _reload(db: DbSession, event_id: uuid.UUID, trip_id: uuid.UUID) -> PickupOut:
    db.expire_all()
    trip = (await db.execute(_trips_query(event_id).where(GuestTrip.id == trip_id))).scalar_one()
    return _pickup_out(trip)


#: Arrangements where ShadiVyaha supplies the car and driver. Only these are
#: the travel desk's job; guests who drive or arrange their own transport are not.
VEHICLE_ARRANGEMENTS = (DriveArrangement.COMPANY_PICKUP, DriveArrangement.CHAUFFEUR)


@router.get("/pickups", response_model=list[PickupOut])
async def list_travel_pickups(
    event_id: uuid.UUID, db: DbSession, include_own_transport: bool = False
) -> list[PickupOut]:
    """Arrivals needing a ShadiVyaha vehicle, with chauffeur and SOP state.

    ``include_own_transport=true`` also lists self-drive / no-transport guests,
    so a coordinator can switch one of them onto a ShadiVyaha vehicle.
    """
    stmt = (
        _trips_query(event_id)
        .join(Guest, Guest.id == GuestTrip.guest_id)
        .where(
            Guest.deleted_at.is_(None),
            Guest.overall_rsvp_status != RsvpStatus.NOT_ATTENDING,
        )
        .order_by(GuestTrip.travel_date, GuestTrip.scheduled_at, Guest.full_name)
    )
    if not include_own_transport:
        stmt = stmt.where(GuestTrip.drive_arrangement.in_(VEHICLE_ARRANGEMENTS))
    trips = (await db.execute(stmt)).scalars().all()
    return [_pickup_out(trip) for trip in trips]


_SHEET_COLUMNS = [
    "Arrival date", "Time", "Guest / family", "Placard name", "Pax", "VIP", "Phone",
    "Mode", "Flight / train no.", "From", "Terminal", "Pickup point",
    "Vehicle reg. no.", "Vehicle model", "Seats", "Driver", "Driver phone", "Driver languages",
    "Status", "SOP done", "Special requirements",
]


def _sheet_row(p: PickupOut) -> list:
    return [
        p.travel_date, p.scheduled_time_text or "", p.guest_name, p.placard_text, p.pax, "Yes" if p.is_vip else "",
        p.guest_phone, p.mode.value if hasattr(p.mode, "value") else p.mode, p.service_number or "", p.origin_city,
        p.terminal or "", p.pickup_point or "", p.vehicle_number or "", p.vehicle_model or "",
        p.vehicle_capacity or "", p.driver_name or "", p.driver_phone or "", ", ".join(p.driver_languages),
        p.status.value.replace("_", " "), f"{sum(1 for s in p.sop_checklist if s.is_checked)}/{len(p.sop_checklist)}",
        p.special_requirements or "",
    ]


@router.get("/sheet")
async def travel_sheet(event_id: uuid.UUID, event: CurrentEvent, db: DbSession) -> Response:
    """Download the travel sheet (Excel): every arrival in a ShadiVyaha vehicle."""
    from openpyxl import Workbook
    from openpyxl.styles import Font
    from openpyxl.utils import get_column_letter

    pickups = await list_travel_pickups(event_id, db)
    wb = Workbook()
    ws = wb.active
    ws.title = "Travel sheet"
    ws.append([f"{event.name} — travel sheet ({len(pickups)} arrivals in ShadiVyaha vehicles)"])
    ws["A1"].font = Font(bold=True, size=13)
    ws.append([])
    ws.append(_SHEET_COLUMNS)
    for cell in ws[3]:
        cell.font = Font(bold=True)
    for p in pickups:
        ws.append(_sheet_row(p))
    ws.freeze_panes = "A4"
    for i, title in enumerate(_SHEET_COLUMNS, start=1):
        ws.column_dimensions[get_column_letter(i)].width = max(12, min(32, len(title) + 4))
    buf = BytesIO()
    wb.save(buf)
    filename = f"travel-sheet-{event.code or event_id}.xlsx".replace(" ", "-")
    return Response(
        content=buf.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.post(
    "/pickups/{pickup_id}/assign",
    response_model=PickupOut,
    dependencies=[Depends(require_hospitality)],
)
async def assign_chauffeur(
    event_id: uuid.UUID,
    pickup_id: str,
    body: AssignChauffeurRequest,
    event: CurrentEvent,
    db: DbSession,
) -> PickupOut:
    """Record the car and chauffeur for an arrival. The guest is told only when a coordinator sends it."""
    trip = await _load_trip(db, event_id, pickup_id)
    if trip.drive_arrangement not in VEHICLE_ARRANGEMENTS:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This guest is arranging their own transport. Switch them to a ShadiVyaha vehicle first.",
        )

    vehicle = None
    if body.vehicle_id:
        vehicle = (
            await db.execute(
                select(Vehicle)
                .options(selectinload(Vehicle.default_driver))
                .where(Vehicle.id == body.vehicle_id, Vehicle.organization_id == event.organization_id)
            )
        ).scalar_one_or_none()
        if vehicle is None or not vehicle.is_active:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found in the vehicle master")
        party = trip.pax_travelling or trip.guest.pax
        if party > vehicle.seat_capacity:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    f"{vehicle.make_model or vehicle.registration_number} seats {vehicle.seat_capacity}; "
                    f"this party is {party}. Pick a bigger vehicle."
                ),
            )

    driver = None
    if body.driver_id:
        driver = (
            await db.execute(
                select(Driver).where(Driver.id == body.driver_id, Driver.organization_id == event.organization_id)
            )
        ).scalar_one_or_none()
        if driver is None or not driver.is_active:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Driver not found in the vehicle master")
    elif not body.driver_name and vehicle is not None and vehicle.default_driver and vehicle.default_driver.is_active:
        driver = vehicle.default_driver

    driver_name = driver.full_name if driver else (body.driver_name or "").strip()
    raw_phone = driver.phone if driver else body.driver_phone
    if not driver_name or not raw_phone:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Choose a driver from the vehicle master or enter the driver's name and phone.",
        )
    try:
        driver_phone = normalise_phone(raw_phone)
    except InvalidPhoneNumber as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid chauffeur phone number"
        ) from exc

    pickup = await _ensure_pickup(db, trip)
    pickup.vehicle_id = vehicle.id if vehicle else None
    pickup.driver_id = driver.id if driver else None
    pickup.driver_name_snapshot = driver_name
    pickup.driver_phone_snapshot = driver_phone
    registration = vehicle.registration_number if vehicle else (body.vehicle_number or "").strip().upper()
    pickup.vehicle_registration_snapshot = registration or None
    pickup.pickup_point = (body.pickup_point or "").strip() or None
    pickup.placard_text = (body.placard_text or "").strip() or trip.guest.full_name
    pickup.assigned_at = datetime.now(UTC)
    if pickup.status == PickupStatus.UNASSIGNED:
        pickup.status = PickupStatus.ASSIGNED
    await db.commit()
    return await _reload(db, event_id, trip.id)


@router.post(
    "/pickups/{pickup_id}/sop/{sop_code}",
    response_model=PickupOut,
    dependencies=[Depends(require_hospitality)],
)
async def toggle_pickup_sop(
    event_id: uuid.UUID,
    pickup_id: str,
    sop_code: str,
    body: ToggleSopRequest,
    principal: StaffPrincipal,
    db: DbSession,
) -> PickupOut:
    """Tick or untick one SOP step, stamped with the signed-in staff member."""
    if sop_code not in _SOP_CODES:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Unknown SOP step")
    trip = await _load_trip(db, event_id, pickup_id)
    pickup = await _ensure_pickup(db, trip)
    item = (
        await db.execute(
            select(PickupChecklistItem).where(
                PickupChecklistItem.pickup_id == pickup.id, PickupChecklistItem.code == sop_code
            )
        )
    ).scalar_one_or_none()
    if item is None:
        # Pickup created elsewhere without its checklist: add the missing step.
        sop = next(s for s in PICKUP_SOP_ITEMS if s["code"] == sop_code)
        item = PickupChecklistItem(
            event_id=trip.event_id, pickup_id=pickup.id, code=sop_code, label=sop["question"],
            helper_text=sop.get("helper_text"), stage=sop.get("stage", "pre_arrival"),
        )
        db.add(item)
    if body.is_checked:
        item.completed_at = datetime.now(UTC)
        item.completed_by_staff_id = principal.subject_id
    else:
        item.completed_at = None
        item.completed_by_staff_id = None
    await db.commit()
    return await _reload(db, event_id, trip.id)


from datetime import date
from pydantic import BaseModel


class UpdateTripRequest(BaseModel):
    mode: str | None = None
    carrier: str | None = None
    service_number: str | None = None
    travel_date: date | None = None
    scheduled_time_text: str | None = None
    origin_city: str | None = None
    destination_city: str | None = None
    terminal: str | None = None
    luggage_details: str | None = None
    special_requirements: str | None = None
    notes: str | None = None
    is_confirmed: bool | None = None
    pax_travelling: int | None = None
    pax: int | None = None
    pickup_point: str | None = None
    #: company_pickup / chauffeur put the guest on the travel desk; self_drive /
    #: not_required take them off it.
    drive_arrangement: DriveArrangement | None = None


@router.patch(
    "/pickups/{pickup_id}/trip",
    response_model=PickupOut,
    dependencies=[Depends(require_hospitality)],
)
async def update_pickup_trip(
    event_id: uuid.UUID,
    pickup_id: str,
    body: UpdateTripRequest,
    db: DbSession,
) -> PickupOut:
    """Update guest flight, timing, terminal, and travel requirements."""
    trip = await _load_trip(db, event_id, pickup_id)
    data = body.model_dump(exclude_unset=True)
    pickup_point = data.pop("pickup_point", None)
    pax = data.pop("pax", None)
    if pax is not None and "pax_travelling" not in data:
        data["pax_travelling"] = pax
    for field, val in data.items():
        if val is not None:
            setattr(trip, field, val)
    if pickup_point is not None:
        pickup = _pickup_of(trip)
        if pickup:
            pickup.pickup_point = pickup_point
    await db.commit()
    return await _reload(db, event_id, trip.id)


class UpdatePickupStatusRequest(BaseModel):
    status: PickupStatus = PickupStatus.GUEST_MET


@router.post(
    "/pickups/{pickup_id}/status",
    response_model=PickupOut,
    dependencies=[Depends(require_hospitality)],
)
async def update_pickup_status(
    event_id: uuid.UUID,
    pickup_id: str,
    principal: StaffPrincipal,
    db: DbSession,
    body: UpdatePickupStatusRequest = UpdatePickupStatusRequest(status=PickupStatus.GUEST_MET),
) -> PickupOut:
    """Update pickup check-in status directly (e.g. check in guest as GUEST_MET, EN_ROUTE, DROPPED)."""
    trip = await _load_trip(db, event_id, pickup_id)
    pickup = await _ensure_pickup(db, trip)
    pickup.status = body.status
    await db.commit()
    return await _reload(db, event_id, trip.id)
