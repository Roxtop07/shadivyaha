"""Admin room allocation grid endpoints."""

from __future__ import annotations

import re
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import (
    CurrentEvent,
    DbSession,
    get_event_for_principal,
    require_coordinator,
    require_hospitality,
    require_owner,
    require_staff,
)
from app.models.enums import RoomAllocationStatus, RsvpStatus
from app.models.guest import Guest
from app.models.venue import Venue, VenueRoom, EventVenue, RoomAllocation
from app.schemas.guest import GuestOut
from app.schemas.venue import (
    AssignRoomRequest,
    BulkCreateRoomsRequest,
    CreateHotelRequest,
    CreateRoomRequest,
    RoomAllocationOut,
    UpdateHotelRequest,
    UpdateRoomRequest,
    VacateRoomRequest,
    STAY_FIELDS,
    HotelStayOut,
    VenueOut,
    VenueRoomOut,
)

VENUE_EXTRA_FIELDS = (
    "contact_designation", "contact_email", "star_rating", "google_maps_url",
    "distance_from_airport_km", "distance_from_station_km", "amenities", "notes",
)


def _venue_out(venue: Venue, booking: EventVenue | None) -> VenueOut:
    out = VenueOut.model_validate(venue)
    if booking is None:
        return out
    stay = HotelStayOut(
        **{req: getattr(booking, col) for req, col in STAY_FIELDS.items() if req != "room_rate"},
        room_rate=float(booking.negotiated_room_rate) if booking.negotiated_room_rate is not None else None,
    )
    return out.model_copy(update={"stay": stay})


async def _event_venue(db, event_id: uuid.UUID, venue_id: uuid.UUID) -> EventVenue | None:
    return (
        await db.execute(
            select(EventVenue).where(EventVenue.event_id == event_id, EventVenue.venue_id == venue_id)
        )
    ).scalars().first()

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}/rooms",
    tags=["admin_rooms"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)


async def _booked_venue(db: DbSession, event_id: uuid.UUID, venue_id: uuid.UUID) -> Venue:
    """A hotel booked for this wedding, or 404. Stops edits to another wedding's hotels."""
    venue = (
        await db.execute(
            select(Venue)
            .join(EventVenue, EventVenue.venue_id == Venue.id)
            .options(selectinload(Venue.rooms))
            .where(Venue.id == venue_id, EventVenue.event_id == event_id)
        )
    ).scalar_one_or_none()
    if not venue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hotel not found")
    return venue

@router.get("")
async def get_room_allocation_grid(event_id: uuid.UUID, event: CurrentEvent, db: DbSession) -> dict:
    """Get venues, room inventory, allocations, and unassigned guests."""
    # Only hotels booked for this wedding: rooms elsewhere can't be allocated.
    venues_stmt = (
        select(Venue)
        .join(EventVenue, EventVenue.venue_id == Venue.id)
        .options(selectinload(Venue.rooms))
        .where(
            EventVenue.event_id == event_id,
            Venue.is_active == True,
            Venue.organization_id == event.organization_id,
        )
        .order_by(Venue.name)
    )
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
        .where(
            Guest.event_id == event_id,
            Guest.id.not_in(assigned_guest_ids),
            Guest.deleted_at.is_(None),
            Guest.needs_accommodation.is_(True),
            Guest.overall_rsvp_status != RsvpStatus.NOT_ATTENDING,
        )
        .order_by(Guest.full_name)
    )
    unassigned_guests = (await db.execute(unassigned_stmt)).scalars().all()

    allocations_out = []
    for a in allocations:
        v_name = a.event_venue.venue.name if a.event_venue and a.event_venue.venue else None
        allocations_out.append(
            RoomAllocationOut(
                id=a.id,
                event_id=a.event_id,
                event_venue_id=a.event_venue_id,
                venue_name=v_name,
                room_id=a.room_id,
                room_number=a.room_label,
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

    bookings = {
        ev.venue_id: ev
        for ev in (await db.execute(select(EventVenue).where(EventVenue.event_id == event_id))).scalars()
    }
    return {
        "venues": [_venue_out(v, bookings.get(v.id)) for v in venues],
        "allocations": allocations_out,
        "unassignedGuests": [GuestOut.model_validate(g) for g in unassigned_guests],
    }

@router.post("/assign", dependencies=[Depends(require_hospitality)])
async def assign_room(
    event_id: uuid.UUID, body: AssignRoomRequest, event: CurrentEvent, db: DbSession
) -> dict:
    """Assign a room to a guest party."""
    try:
        guest_uuid = uuid.UUID(body.guest_id)
        room_uuid = uuid.UUID(body.room_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found") from exc

    guest = (
        await db.execute(select(Guest).where(Guest.id == guest_uuid, Guest.event_id == event_id))
    ).scalar_one_or_none()
    room = (await db.execute(select(VenueRoom).where(VenueRoom.id == room_uuid))).scalar_one_or_none()
    # The room must belong to a venue booked for this wedding.
    event_venue = (
        await db.execute(
            select(EventVenue).where(
                EventVenue.event_id == event_id,
                EventVenue.venue_id == (room.venue_id if room else None),
            )
        )
    ).scalar_one_or_none()

    if not guest or not room or not event_venue:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")

    allocations = (
        await db.execute(
            select(RoomAllocation)
            .options(selectinload(RoomAllocation.guest))
            .where(
                RoomAllocation.event_id == event_id,
                (RoomAllocation.room_id == room.id) | (RoomAllocation.guest_id == guest.id),
            )
        )
    ).scalars().all()
    occupants = [a for a in allocations if a.room_id == room.id and a.guest_id != guest.id]
    own = next((a for a in allocations if a.guest_id == guest.id), None)

    replaced_guest_name = None
    if occupants:
        if not body.replace_existing:
            names = ", ".join(a.guest.full_name for a in occupants if a.guest) or "another guest"
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Room {room.room_number} is already allocated to {names}.",
            )
        replaced_guest_name = ", ".join(a.guest.full_name for a in occupants if a.guest) or None
        for a in occupants:
            await db.delete(a)

    moved_from_room = own.room_label if own is not None and own.room_id != room.id else None
    if own is not None:
        # The guest already had a room: move them rather than double-booking.
        own.event_venue_id = event_venue.id
        own.room_id = room.id
        own.room_label = room.room_number
        own.status = RoomAllocationStatus.ASSIGNED
    else:
        db.add(
            RoomAllocation(
                event_id=event_id,
                event_venue_id=event_venue.id,
                room_id=room.id,
                room_label=room.room_number,
                guest_id=guest.id,
                status=RoomAllocationStatus.ASSIGNED,
                check_in_date=event.start_date,
                check_out_date=event.end_date,
                occupancy=guest.pax,
            )
        )
    await db.commit()
    return {
        "success": True,
        "room_number": room.room_number,
        "guest_name": guest.full_name,
        "moved_from_room": moved_from_room,
        "replaced_guest_name": replaced_guest_name,
    }


@router.post("/vacate", dependencies=[Depends(require_owner)])
async def vacate_room(event_id: uuid.UUID, body: VacateRoomRequest, db: DbSession) -> dict:
    """Free a room; its guest goes back to the unassigned list."""
    room_uuid = None
    alloc_uuid = None
    if body.room_id:
        try:
            room_uuid = uuid.UUID(body.room_id)
        except ValueError:
            pass
    if body.allocation_id:
        try:
            alloc_uuid = uuid.UUID(body.allocation_id)
        except ValueError:
            pass

    stmt = (
        select(RoomAllocation)
        .options(selectinload(RoomAllocation.guest))
        .where(RoomAllocation.event_id == event_id)
    )
    if room_uuid and alloc_uuid:
        stmt = stmt.where((RoomAllocation.room_id == room_uuid) | (RoomAllocation.id == alloc_uuid))
    elif room_uuid:
        stmt = stmt.where(RoomAllocation.room_id == room_uuid)
    elif alloc_uuid:
        stmt = stmt.where(RoomAllocation.id == alloc_uuid)
    else:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room or allocation not specified")

    allocations = (await db.execute(stmt)).scalars().all()
    if not allocations:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not allocated")
    released = [a.guest.full_name for a in allocations if a.guest]
    for a in allocations:
        await db.delete(a)
    await db.commit()
    return {"success": True, "released_guest_names": released}


@router.post("/hotels", response_model=VenueOut, dependencies=[Depends(require_hospitality)])
async def create_hotel(
    event_id: uuid.UUID,
    body: CreateHotelRequest,
    event: CurrentEvent,
    db: DbSession,
) -> VenueOut:
    """Super Admin / Coordinator: Add a hotel to this wedding event."""
    slug_base = re.sub(r"[^a-z0-9]+", "-", body.name.lower()).strip("-")
    unique_slug = f"{slug_base}-{str(uuid.uuid4())[:6]}"

    venue = Venue(
        organization_id=event.organization_id,
        name=body.name.strip(),
        slug=unique_slug,
        venue_type=body.venue_type or "Heritage Hotel",
        city=body.city or event.primary_city or "Jaipur",
        state=body.state,
        country=body.country,
        address=body.address,
        contact_name=body.contact_name,
        contact_phone=body.contact_phone,
        total_rooms=body.total_rooms if body.total_rooms is not None else 20,
        is_active=True,
        **{f: getattr(body, f) for f in VENUE_EXTRA_FIELDS},
    )
    db.add(venue)
    await db.flush()

    stay = {col: getattr(body, req) for req, col in STAY_FIELDS.items() if getattr(body, req) is not None}
    stay.setdefault("rooms_blocked", body.total_rooms if body.total_rooms is not None else 20)
    event_venue = EventVenue(event_id=event.id, venue_id=venue.id, role="accommodation", **stay)
    db.add(event_venue)
    await db.commit()

    stmt = select(Venue).options(selectinload(Venue.rooms)).where(Venue.id == venue.id)
    created = (await db.execute(stmt)).scalar_one()
    return _venue_out(created, event_venue)


@router.patch("/hotels/{venue_id}", response_model=VenueOut, dependencies=[Depends(require_hospitality)])
async def update_hotel(
    event_id: uuid.UUID,
    venue_id: uuid.UUID,
    body: UpdateHotelRequest,
    db: DbSession,
) -> VenueOut:
    """Update hotel details (name, location, address, contact, capacity)."""
    venue = await _booked_venue(db, event_id, venue_id)
    booking = await _event_venue(db, event_id, venue_id)

    data = body.model_dump(exclude_unset=True)
    # Clearable text fields may be blanked; everything else ignores nulls.
    clearable = {"address", "contact_name", "contact_phone", "contact_designation", "contact_email",
                 "google_maps_url", "notes", "state", "cancellation_policy", "inclusions"}
    for field, val in data.items():
        if val is None and field not in clearable:
            continue
        if field in STAY_FIELDS:
            if booking is not None:
                setattr(booking, STAY_FIELDS[field], val)
        else:
            setattr(venue, field, val)
    await db.commit()

    stmt = (
        select(Venue)
        .options(selectinload(Venue.rooms))
        .where(Venue.id == venue.id)
        .execution_options(populate_existing=True)
    )
    updated = (await db.execute(stmt)).scalar_one()
    return _venue_out(updated, await _event_venue(db, event_id, venue_id))


@router.post("/hotels/{venue_id}/rooms", response_model=VenueRoomOut, dependencies=[Depends(require_hospitality)])
async def create_room(
    event_id: uuid.UUID,
    venue_id: uuid.UUID,
    body: CreateRoomRequest,
    db: DbSession,
) -> VenueRoomOut:
    """Add a room with floor and capacity to a hotel."""
    venue = await _booked_venue(db, event_id, venue_id)

    # Check duplicate room number in this venue
    existing = (
        await db.execute(
            select(VenueRoom).where(
                VenueRoom.venue_id == venue_id,
                VenueRoom.room_number == body.room_number.strip(),
            )
        )
    ).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Room {body.room_number} already exists in {venue.name}.",
        )

    room = VenueRoom(
        venue_id=venue_id,
        room_number=body.room_number.strip(),
        floor=body.floor.strip() if body.floor else "1st Floor",
        room_type=body.room_type or "Deluxe Room",
        building=body.building,
        max_occupancy=body.max_occupancy or 2,
        is_accessible=body.is_accessible,
        is_active=True,
    )
    db.add(room)
    await db.commit()
    await db.refresh(room)
    return VenueRoomOut.model_validate(room)


@router.post(
    "/hotels/{venue_id}/rooms/bulk",
    response_model=list[VenueRoomOut],
    dependencies=[Depends(require_hospitality)],
)
async def bulk_create_rooms(
    event_id: uuid.UUID,
    venue_id: uuid.UUID,
    body: BulkCreateRoomsRequest,
    db: DbSession,
) -> list[VenueRoomOut]:
    """Add ``count`` numbered rooms in one building/floor. All or nothing."""
    venue = await _booked_venue(db, event_id, venue_id)
    prefix = body.prefix.strip()
    numbers = [f"{prefix}{body.start_number + i}" for i in range(body.count)]

    taken = sorted({r.room_number for r in venue.rooms} & set(numbers))
    if taken:
        shown = ", ".join(taken[:5]) + (" ..." if len(taken) > 5 else "")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"{len(taken)} of these rooms already exist in {venue.name}: {shown}",
        )

    rooms = [
        VenueRoom(
            venue_id=venue.id,
            room_number=number,
            floor=body.floor.strip() if body.floor else None,
            building=body.building.strip() if body.building else None,
            room_type=body.room_type or "Deluxe Room",
            max_occupancy=body.max_occupancy,
            is_accessible=body.is_accessible,
            is_active=True,
        )
        for number in numbers
    ]
    db.add_all(rooms)
    # Keep the hotel's headline capacity at least as large as its inventory.
    inventory = len(venue.rooms) + len(rooms)
    if (venue.total_rooms or 0) < inventory:
        venue.total_rooms = inventory
    await db.commit()
    for room in rooms:
        await db.refresh(room)
    return [VenueRoomOut.model_validate(r) for r in rooms]


@router.patch("/rooms/{room_id}", response_model=VenueRoomOut, dependencies=[Depends(require_hospitality)])
async def update_room(
    event_id: uuid.UUID,
    room_id: uuid.UUID,
    body: UpdateRoomRequest,
    db: DbSession,
) -> VenueRoomOut:
    """Update room details (room number, floor, room type, occupancy)."""
    room = (
        await db.execute(
            select(VenueRoom)
            .join(EventVenue, EventVenue.venue_id == VenueRoom.venue_id)
            .where(VenueRoom.id == room_id, EventVenue.event_id == event_id)
        )
    ).scalar_one_or_none()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")

    data = body.model_dump(exclude_unset=True)
    for field, val in data.items():
        if val is not None:
            setattr(room, field, val)
    await db.commit()
    await db.refresh(room)
    return VenueRoomOut.model_validate(room)
