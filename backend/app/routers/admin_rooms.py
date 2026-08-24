"""Admin room allocation grid endpoints."""

from __future__ import annotations

import uuid
from datetime import date
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import DbSession
from app.models.enums import RoomAllocationStatus
from app.models.guest import Guest
from app.models.venue import Venue, VenueRoom, EventVenue, RoomAllocation
from app.schemas.guest import GuestOut
from app.schemas.venue import VenueOut, RoomAllocationOut, AssignRoomRequest

router = APIRouter(prefix="/api/v1/admin/events/{event_id}/rooms", tags=["admin_rooms"])

@router.get("")
async def get_room_allocation_grid(event_id: uuid.UUID, db: DbSession) -> dict:
    """Get venues, room inventory, allocations, and unassigned guests."""
    venues_stmt = select(Venue).options(selectinload(Venue.rooms)).where(Venue.is_active == True)
    venues = (await db.execute(venues_stmt)).scalars().all()

    allocations_stmt = (
        select(RoomAllocation)
        .options(selectinload(RoomAllocation.guest), selectinload(RoomAllocation.event_venue).selectinload(EventVenue.venue))
        .where(RoomAllocation.event_id == event_id)
    )
    allocations = (await db.execute(allocations_stmt)).scalars().all()

    assigned_guest_ids = {a.guest_id for a in allocations if a.guest_id}
    unassigned_stmt = (
        select(Guest)
        .options(
            selectinload(Guest.primary_arrival_trip),
            selectinload(Guest.rsvps),
            selectinload(Guest.members),
        )
        .where(Guest.event_id == event_id, Guest.id.not_in(assigned_guest_ids))
    )
    unassigned_guests = (await db.execute(unassigned_stmt)).scalars().all()

    allocations_out = []
    for a in allocations:
        v_name = a.event_venue.venue.name if a.event_venue and a.event_venue.venue else "Rambagh Palace"
        allocations_out.append(
            RoomAllocationOut(
                id=a.id,
                event_id=a.event_id,
                event_venue_id=a.event_venue_id,
                venue_name=v_name,
                room_id=a.room_id,
                room_number=a.room_label or "101",
                guest_id=a.guest_id,
                guest_name=a.guest.full_name if a.guest else None,
                guest_pax=a.guest.pax if a.guest else None,
                guest_phone=a.guest.phone if a.guest else None,
                is_vip=a.guest.is_vip if a.guest else False,
                status=a.status,
                check_in_date=a.check_in_date,
                check_out_date=a.check_out_date,
                occupancy=a.occupancy,
                extra_bed_count=a.extra_bed_count,
                notes=a.notes,
            )
        )

    return {
        "venues": [VenueOut.model_validate(v) for v in venues],
        "allocations": allocations_out,
        "unassignedGuests": [GuestOut.model_validate(g) for g in unassigned_guests],
    }

@router.post("/assign")
async def assign_room(event_id: uuid.UUID, body: AssignRoomRequest, db: DbSession) -> dict:
    """Assign a room to a guest party."""
    guest_uuid = uuid.UUID(body.guest_id)
    room_uuid = uuid.UUID(body.room_id)

    guest = (await db.execute(select(Guest).where(Guest.id == guest_uuid))).scalar_one_or_none()
    room = (await db.execute(select(VenueRoom).where(VenueRoom.id == room_uuid))).scalar_one_or_none()
    event_venue = (await db.execute(select(EventVenue).where(EventVenue.event_id == event_id))).scalars().first()

    if not guest or not room or not event_venue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")

    alloc = RoomAllocation(
        event_id=event_id,
        event_venue_id=event_venue.id,
        room_id=room.id,
        room_label=room.room_number,
        guest_id=guest.id,
        status=RoomAllocationStatus.ASSIGNED,
        check_in_date=date(2026, 8, 22),
        check_out_date=date(2026, 8, 26),
        occupancy=guest.pax,
    )
    db.add(alloc)
    await db.commit()
    return {"success": True, "room_number": room.room_number, "guest_name": guest.full_name}
