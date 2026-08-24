"""Admin travel operations board endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import DbSession
from app.models.enums import PickupStatus, TransportMode
from app.models.guest import Guest
from app.models.travel import GuestTrip
from app.schemas.travel import PickupOut, PickupSopItemOut, ToggleSopRequest, UpdatePickupStatusRequest
from app.services.seed_data import PICKUP_SOP_ITEMS

router = APIRouter(prefix="/api/v1/admin/events/{event_id}/travel", tags=["admin_travel"])

# In-memory SOP toggle map for fast ops during wedding event day
_SOP_STATE: dict[str, dict[str, dict]] = {}

@router.get("/pickups", response_model=list[PickupOut])
async def list_travel_pickups(
    event_id: uuid.UUID,
    db: DbSession,
    date: str | None = "all",
) -> list[PickupOut]:
    """List arrivals and pickups with 7-step SOP checklist."""
    stmt = (
        select(GuestTrip)
        .options(selectinload(GuestTrip.guest))
        .where(GuestTrip.event_id == event_id)
        .order_by(GuestTrip.scheduled_at)
    )
    trips = (await db.execute(stmt)).scalars().all()

    pickups: list[PickupOut] = []
    for trip in trips:
        guest = trip.guest
        if not guest:
            continue

        p_id = str(trip.id)
        trip_sop = _SOP_STATE.setdefault(p_id, {})

        sop_items: list[PickupSopItemOut] = []
        for sop in PICKUP_SOP_ITEMS:
            code = sop["code"]
            saved = trip_sop.get(code, {})
            sop_items.append(
                PickupSopItemOut(
                    code=code,
                    question=sop["question"],
                    helper_text=sop.get("helper_text"),
                    is_checked=saved.get("checked", False),
                    checked_at=saved.get("checked_at"),
                    checked_by_staff_name=saved.get("staff_name"),
                )
            )

        # Compute status
        checked_count = sum(1 for s in sop_items if s.is_checked)
        computed_status = PickupStatus.UNASSIGNED
        if checked_count >= 6:
            computed_status = PickupStatus.GUEST_MET
        elif checked_count >= 1:
            computed_status = PickupStatus.EN_ROUTE

        pickups.append(
            PickupOut(
                id=p_id,
                trip_id=p_id,
                guest_id=str(guest.id),
                guest_name=guest.full_name,
                guest_phone=guest.phone,
                pax=trip.pax_travelling or guest.pax,
                travel_date=str(trip.travel_date or "2026-08-22"),
                scheduled_at=trip.scheduled_at.isoformat() if trip.scheduled_at else "2026-08-22T09:45:00Z",
                scheduled_time_text=trip.scheduled_time_text or "09:45 AM",
                mode=trip.mode,
                service_number=trip.service_number or "AI-491",
                origin_city=trip.origin_city or "New Delhi",
                arrival_point=trip.arrival_point or "Jaipur Airport",
                terminal=trip.terminal or "T2 Gate 3",
                status=computed_status,
                driver_name="Ram Singh",
                driver_phone="+91 94140 77889",
                vehicle_number="RJ 14 PA 8890",
                vehicle_type="Innova Crysta (White)",
                assigned_coordinator_name="Karan Sharma",
                is_vip=guest.is_vip,
                special_requirements=trip.special_requirements or guest.preferences,
                sop_checklist=sop_items,
            )
        )

    return pickups

@router.post("/pickups/{pickup_id}/sop/{sop_code}", response_model=PickupOut)
async def toggle_pickup_sop(
    event_id: uuid.UUID,
    pickup_id: str,
    sop_code: str,
    body: ToggleSopRequest,
    db: DbSession,
) -> PickupOut:
    """Optimistic toggle of an SOP item with coordinator stamp."""
    trip_sop = _SOP_STATE.setdefault(pickup_id, {})
    trip_sop[sop_code] = {
        "checked": body.is_checked,
        "checked_at": datetime.now(timezone.utc) if body.is_checked else None,
        "staff_name": body.staff_name if body.is_checked else None,
    }

    pickups = await list_travel_pickups(event_id, db)
    for p in pickups:
        if p.id == pickup_id:
            return p

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pickup not found")
