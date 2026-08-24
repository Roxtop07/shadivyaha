"""Admin guests endpoints."""

from __future__ import annotations

import uuid
from datetime import date, datetime, timezone
import logging
from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import DbSession
from app.models.enums import (
    DriveArrangement,
    MessageDirection,
    MessageStatus,
    NotificationChannel,
    NotificationPurpose,
    RsvpStatus,
    TransportMode,
    TripDirection,
)
from app.models.guest import Guest, GuestFunctionRsvp, GuestMember
from app.models.travel import GuestTrip
from app.models.notification import NotificationMessage
from app.models.venue import EventVenue, RoomAllocation
from app.schemas.guest import GuestCreate, GuestOut, GuestUpdate, ImportGuestsRequest
from app.schemas.notification import NotificationMessageOut

logger = logging.getLogger("shaddi_vivah")

router = APIRouter(prefix="/api/v1/admin/events/{event_id}/guests", tags=["admin_guests"])

@router.get("", response_model=list[GuestOut])
async def list_guests(
    event_id: uuid.UUID,
    db: DbSession,
    search: str | None = None,
    side: str | None = None,
    rsvp: str | None = None,
    vip: bool | None = None,
) -> list[GuestOut]:
    """List guests for an event with search & filters."""
    stmt = (
        select(Guest)
        .options(
            selectinload(Guest.primary_arrival_trip),
            selectinload(Guest.rsvps),
            selectinload(Guest.members),
            selectinload(Guest.room_allocations)
            .selectinload(RoomAllocation.event_venue)
            .selectinload(EventVenue.venue),
        )
        .where(Guest.event_id == event_id)
        .order_by(Guest.full_name)
    )

    if side and side != "ALL":
        stmt = stmt.where(Guest.side == side)
    if rsvp and rsvp != "ALL":
        stmt = stmt.where(Guest.overall_rsvp_status == rsvp)
    if vip is True:
        stmt = stmt.where(Guest.is_vip == True)

    guests = (await db.execute(stmt)).scalars().all()

    # Post-filter search if provided
    result: list[GuestOut] = []
    for g in guests:
        if search:
            q = search.lower()
            match = (
                q in g.full_name.lower()
                or q in g.phone
                or (g.city and q in g.city.lower())
                or (g.side and q in g.side.lower())
            )
            if not match:
                continue

        # Extract assigned room if any
        assigned_room = None
        assigned_hotel = None
        if g.room_allocations:
            alloc = g.room_allocations[0]
            assigned_room = alloc.room_label
            if alloc.event_venue and alloc.event_venue.venue:
                assigned_hotel = alloc.event_venue.venue.name

        out = GuestOut.model_validate(g)
        out.assigned_room_number = assigned_room
        out.assigned_hotel_name = assigned_hotel
        result.append(out)

    return result

@router.post("", response_model=GuestOut, status_code=status.HTTP_201_CREATED)
async def create_guest(
    event_id: uuid.UUID,
    body: GuestCreate,
    db: DbSession,
) -> GuestOut:
    """Manually add a single guest party to the wedding."""
    # Date parsing
    travel_date = None
    if body.arrival_date:
        try:
            for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%m/%d/%Y"):
                try:
                    travel_date = datetime.strptime(body.arrival_date.strip(), fmt).date()
                    break
                except ValueError:
                    pass
        except Exception:
            pass
    if not travel_date:
        travel_date = date(2026, 8, 22)

    # Mode parsing
    raw_mode = (body.mode or "flight").lower().strip()
    mode = TransportMode.FLIGHT
    if "train" in raw_mode or "rail" in raw_mode:
        mode = TransportMode.TRAIN
    elif "car" in raw_mode or "drive" in raw_mode or "auto" in raw_mode:
        mode = TransportMode.CAR
    elif "bus" in raw_mode:
        mode = TransportMode.BUS

    # Drive arrangement
    raw_drive = (body.drive_arrangement or "company_pickup").lower().strip()
    drive_arrangement = DriveArrangement.COMPANY_PICKUP
    if "self" in raw_drive:
        drive_arrangement = DriveArrangement.SELF_DRIVE
    elif "chauffeur" in raw_drive:
        drive_arrangement = DriveArrangement.CHAUFFEUR

    guest = Guest(
        event_id=event_id,
        full_name=body.full_name.strip(),
        pax=max(body.pax, 1),
        phone=body.phone.strip(),
        side=body.side or "Groom Side",
        is_vip=body.is_vip,
        city=body.city or "New Delhi",
        elders_count=body.elders_count,
        children_count=body.children_count,
        dietary_preference=body.dietary_preference,
        preferences=body.preferences,
        luggage_details=body.luggage_details,
        overall_rsvp_status=RsvpStatus.PENDING,
        portal_enabled=True,
        needs_accommodation=True,
        needs_pickup=True,
    )
    db.add(guest)
    await db.flush()

    trip = GuestTrip(
        event_id=event_id,
        guest_id=guest.id,
        direction=TripDirection.ARRIVAL,
        travel_date=travel_date,
        scheduled_time_text=body.arrival_time or "12:00 PM",
        mode=mode,
        origin_city=body.city or "New Delhi",
        drive_arrangement=drive_arrangement,
        pax_travelling=body.pax,
        carrier=body.carrier,
        service_number=body.service_number,
        self_reported=False,
        is_confirmed=False,
    )
    db.add(trip)
    await db.flush()

    guest.primary_arrival_trip_id = trip.id
    await db.commit()

    # Re-fetch with eager loaded relationships
    stmt = (
        select(Guest)
        .options(
            selectinload(Guest.primary_arrival_trip),
            selectinload(Guest.rsvps),
            selectinload(Guest.members),
            selectinload(Guest.room_allocations),
        )
        .where(Guest.id == guest.id)
    )
    loaded_guest = (await db.execute(stmt)).scalar_one()
    return GuestOut.model_validate(loaded_guest)

@router.patch("/{guest_id}", response_model=GuestOut)
async def update_guest(
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
    body: GuestUpdate,
    db: DbSession,
) -> GuestOut:
    """Update guest profile attributes."""
    stmt = (
        select(Guest)
        .options(
            selectinload(Guest.primary_arrival_trip),
            selectinload(Guest.rsvps),
            selectinload(Guest.members),
        )
        .where(Guest.event_id == event_id, Guest.id == guest_id)
    )
    guest = (await db.execute(stmt)).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    update_dict = body.model_dump(exclude_unset=True)
    for k, v in update_dict.items():
        setattr(guest, k, v)

    await db.commit()
    await db.refresh(guest)
    return GuestOut.model_validate(guest)

@router.post("/import")
async def import_guests(
    event_id: uuid.UUID,
    body: ImportGuestsRequest,
    db: DbSession,
) -> dict:
    """Import a batch of mapped guest rows from spreadsheet."""
    imported_count = 0
    errors: list[str] = []
    
    for idx, row in enumerate(body.rows):
        try:
            phone = str(row.get("phone") or f"+9199000{1000 + idx}")
            full_name = str(row.get("full_name") or f"Imported Guest {idx + 1}")
            
            try:
                pax = int(row.get("pax") or 1)
            except (ValueError, TypeError):
                pax = 1
                
            side = str(row.get("side") or "Groom Side")
            vip_val = row.get("is_vip")
            is_vip = vip_val in (True, 1, "1", "true", "TRUE", "yes", "YES", "Yes")
            city = str(row.get("origin_city") or "New Delhi")

            try:
                elders_count = int(row.get("elders_count") or 0)
            except (ValueError, TypeError):
                elders_count = 0

            try:
                children_count = int(row.get("children_count") or 0)
            except (ValueError, TypeError):
                children_count = 0

            # Safe date parsing
            raw_date = row.get("arrival_date")
            travel_date = None
            if raw_date:
                if isinstance(raw_date, date):
                    travel_date = raw_date
                elif isinstance(raw_date, datetime):
                    travel_date = raw_date.date()
                else:
                    date_str = str(raw_date).strip()
                    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%m/%d/%Y", "%Y/%m/%d"):
                        try:
                            travel_date = datetime.strptime(date_str, fmt).date()
                            break
                        except ValueError:
                            pass
            if not travel_date:
                travel_date = date(2026, 8, 22)

            # Safe transport mode parsing
            raw_mode = str(row.get("mode") or "flight").lower().strip()
            mode = TransportMode.FLIGHT
            if "train" in raw_mode or "rail" in raw_mode:
                mode = TransportMode.TRAIN
            elif "car" in raw_mode or "drive" in raw_mode or "auto" in raw_mode:
                mode = TransportMode.CAR
            elif "bus" in raw_mode:
                mode = TransportMode.BUS

            # Safe drive arrangement parsing
            raw_drive = str(row.get("drive_arrangement") or "company_pickup").lower().strip()
            drive_arrangement = DriveArrangement.COMPANY_PICKUP
            if "self" in raw_drive:
                drive_arrangement = DriveArrangement.SELF_DRIVE
            elif "chauffeur" in raw_drive:
                drive_arrangement = DriveArrangement.CHAUFFEUR

            guest = Guest(
                event_id=event_id,
                full_name=full_name,
                pax=max(pax, 1),
                phone=phone,
                side=side,
                is_vip=is_vip,
                city=city,
                elders_count=elders_count,
                children_count=children_count,
                luggage_details=str(row.get("luggage_details") or "") if row.get("luggage_details") else None,
                preferences=str(row.get("preferences") or "") if row.get("preferences") else None,
                overall_rsvp_status=RsvpStatus.PENDING,
                portal_enabled=True,
                needs_accommodation=True,
                needs_pickup=True,
            )
            db.add(guest)
            await db.flush()

            # Add arrival trip
            trip = GuestTrip(
                event_id=event_id,
                guest_id=guest.id,
                direction=TripDirection.ARRIVAL,
                travel_date=travel_date,
                scheduled_time_text=str(row.get("arrival_time") or "12:00 PM"),
                mode=mode,
                origin_city=city,
                drive_arrangement=drive_arrangement,
                pax_travelling=pax,
                self_reported=False,
                is_confirmed=False,
            )
            db.add(trip)
            await db.flush()
            guest.primary_arrival_trip_id = trip.id
            imported_count += 1
        except Exception as err:
            logger.exception("guest.import_row_error: %s", str(err))
            errors.append(f"Row {idx + 1}: {str(err)}")

    await db.commit()
    return {"imported": imported_count, "errors": errors}

@router.post("/{guest_id}/remind", response_model=NotificationMessageOut)
async def send_guest_reminder(
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
    db: DbSession,
) -> NotificationMessageOut:
    """Send WhatsApp reminder to a specific guest."""
    guest = (await db.execute(select(Guest).where(Guest.id == guest_id))).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    notif = NotificationMessage(
        event_id=event_id,
        guest_id=guest.id,
        to_phone=guest.phone,
        direction=MessageDirection.OUTBOUND,
        channel=NotificationChannel.WHATSAPP,
        purpose=NotificationPurpose.RSVP_REMINDER,
        status=MessageStatus.DELIVERED,
        body=f"Namaste {guest.full_name}! Reminder regarding Aarav & Ananya's wedding. Please confirm your attendance: https://shaddivivah.app/portal/home",
    )
    db.add(notif)
    await db.commit()
    await db.refresh(notif)
    
    out = NotificationMessageOut.model_validate(notif)
    out.guest_name = guest.full_name
    return out
