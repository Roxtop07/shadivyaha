"""Admin guests endpoints."""

from __future__ import annotations

import uuid
from datetime import date, datetime, timezone
import logging
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import selectinload
from app.config import settings
from app.deps import (
    CurrentEvent,
    DbSession,
    get_event_for_principal,
    require_coordinator,
    require_hospitality,
    require_owner,
    require_staff,
)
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
from app.services.phone import InvalidPhoneNumber, normalise_phone
from app.services.notifications.automation import (
    send_rsvp_reminder,
    send_automated_whatsapp_message,
)

logger = logging.getLogger("shaddi_vivah")


def _phone_or_422(raw: str) -> str:
    """E.164 phone, the form OTP login looks up; 422 if it isn't a phone number."""
    try:
        phone = normalise_phone(raw)
    except InvalidPhoneNumber as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=f"Invalid phone number: {raw}"
        ) from exc
    if not phone:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Phone number is required")
    return phone

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}/guests",
    tags=["admin_guests"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)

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

@router.post(
    "",
    response_model=GuestOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_coordinator)],
)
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
        phone=_phone_or_422(body.phone),
        side=body.side or None,
        is_vip=body.is_vip,
        city=body.city or None,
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

    # Only record an arrival the coordinator actually gave us: an invented date
    # would put a fake pickup on the travel desk's board.
    if travel_date:
        trip = GuestTrip(
            event_id=event_id,
            guest_id=guest.id,
            direction=TripDirection.ARRIVAL,
            travel_date=travel_date,
            scheduled_time_text=body.arrival_time or None,
            mode=mode,
            origin_city=body.city or None,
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

@router.patch("/{guest_id}", response_model=GuestOut, dependencies=[Depends(require_hospitality)])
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
            selectinload(Guest.room_allocations)
            .selectinload(RoomAllocation.event_venue)
            .selectinload(EventVenue.venue),
        )
        .where(Guest.event_id == event_id, Guest.id == guest_id)
    )
    guest = (await db.execute(stmt)).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    update_dict = body.model_dump(exclude_unset=True)
    if update_dict.get("phone") is not None:
        update_dict["phone"] = _phone_or_422(update_dict["phone"])
    for k, v in update_dict.items():
        setattr(guest, k, v)

    await db.commit()
    await db.refresh(guest)

    # Extract assigned room if any
    assigned_room = None
    assigned_hotel = None
    if guest.room_allocations:
        alloc = guest.room_allocations[0]
        assigned_room = alloc.room_label
        if alloc.event_venue and alloc.event_venue.venue:
            assigned_hotel = alloc.event_venue.venue.name

    out = GuestOut.model_validate(guest)
    out.assigned_room_number = assigned_room
    out.assigned_hotel_name = assigned_hotel
    return out

@router.post("/import", dependencies=[Depends(require_coordinator)])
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
            # Never invent a phone number: messages would reach a stranger.
            phone = normalise_phone(str(row.get("phone") or ""))
            if not phone:
                raise ValueError("missing phone number")
            full_name = str(row.get("full_name") or "").strip()
            if not full_name:
                raise ValueError("missing guest name")
            
            try:
                pax = int(row.get("pax") or 1)
            except (ValueError, TypeError):
                pax = 1
                
            side = str(row.get("side") or "").strip() or None
            vip_val = row.get("is_vip")
            is_vip = vip_val in (True, 1, "1", "true", "TRUE", "yes", "YES", "Yes")
            city = str(row.get("origin_city") or "").strip() or None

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

            # Savepoint per row: a bad row (e.g. duplicate phone) can't poison the batch.
            async with db.begin_nested():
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

                # Arrival trip only when the sheet gives a date (see create_guest).
                if travel_date:
                    trip = GuestTrip(
                        event_id=event_id,
                        guest_id=guest.id,
                        direction=TripDirection.ARRIVAL,
                        travel_date=travel_date,
                        scheduled_time_text=str(row.get("arrival_time") or "") or None,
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
        except IntegrityError:
            errors.append(f"Row {idx + 1}: this phone number is already on the guest list")
        except Exception as err:
            # No row content in logs: it holds guests' names and phone numbers.
            logger.warning("guest.import_row_error row=%s type=%s", idx + 1, type(err).__name__)
            errors.append(f"Row {idx + 1}: {err}")

    await db.commit()
    return {"imported": imported_count, "errors": errors}

@router.post(
    "/{guest_id}/remind",
    response_model=NotificationMessageOut,
    dependencies=[Depends(require_coordinator)],
)
async def send_guest_reminder(
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
    event: CurrentEvent,
    db: DbSession,
) -> NotificationMessageOut:
    """Send WhatsApp reminder to a specific guest."""
    guest = (
        await db.execute(select(Guest).where(Guest.id == guest_id, Guest.event_id == event_id))
    ).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    # Send through the configured WhatsApp provider; the log row records the
    # provider's real result rather than assuming delivery.
    result = await send_rsvp_reminder(db, event, guest)
    notif = await db.get(NotificationMessage, uuid.UUID(result["message_id"]))
    if notif is None or notif.status == MessageStatus.FAILED:
        reason = (notif.error_message if notif else None) or "Please try again."
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"WhatsApp did not accept the reminder. {reason}",
        )

    out = NotificationMessageOut.model_validate(notif)
    out.guest_name = guest.full_name
    return out


@router.delete(
    "/{guest_id}",
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(require_owner)],
)
async def delete_guest(
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
    db: DbSession,
) -> dict:
    """Delete a guest from the wedding. Super Admin (owner) only."""
    guest = (
        await db.execute(select(Guest).where(Guest.id == guest_id, Guest.event_id == event_id))
    ).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    deleted_name = guest.full_name
    await db.delete(guest)
    await db.commit()
    return {"success": True, "deleted_guest_id": str(guest_id), "guest_name": deleted_name}

