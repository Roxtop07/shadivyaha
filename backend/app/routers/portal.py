"""Guest portal endpoints (Hard isolation: zero vendor, cost, or pricing exposure).

Every endpoint resolves the guest from the guest token (``CurrentGuest``); no
endpoint accepts a guest id from the caller, so one guest can never read or
write another guest's data.
"""

from __future__ import annotations

from datetime import UTC, datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import CurrentGuest, DbSession, require_guest
from app.models.enums import FilePurpose, RsvpStatus, TripDirection
from app.models.event import Event, EventFunction
from app.models.files import FileAsset
from app.models.guest import GuestFunctionRsvp
from app.models.enums import DriveArrangement
from app.models.travel import GuestTrip, Pickup
from app.models.venue import RoomAllocation, EventVenue
from app.schemas.portal import (
    GuestPortalOverviewOut,
    GuestPortalEventOut,
    GuestPortalGuestOut,
    GuestTravelSubmissionBody,
    GuestRsvpSubmissionBody,
    GuestRsvpStateOut,
    GuestRoomViewOut,
    GuestPickupViewOut,
    FunctionRsvpItem,
)
from app.schemas.event import EventFunctionOut

router = APIRouter(
    prefix="/api/v1/portal",
    tags=["guest_portal"],
    dependencies=[Depends(require_guest)],
)

#: Documents a guest may see in their own portal.
_GUEST_DOCUMENT_PURPOSES = (FilePurpose.GUEST_ID_PROOF, FilePurpose.GUEST_TRAVEL_TICKET)


async def _guest_event(db: DbSession, guest: CurrentGuest) -> Event:
    stmt = select(Event).options(selectinload(Event.functions)).where(Event.id == guest.event_id)
    event = (await db.execute(stmt)).scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    return event


async def _arrival_trip(db: DbSession, guest: CurrentGuest) -> GuestTrip | None:
    stmt = select(GuestTrip).where(
        GuestTrip.guest_id == guest.id,
        GuestTrip.event_id == guest.event_id,
        GuestTrip.direction == TripDirection.ARRIVAL,
    )
    if guest.primary_arrival_trip_id:
        stmt = stmt.where(GuestTrip.id == guest.primary_arrival_trip_id)
    return (await db.execute(stmt)).scalars().first()


@router.get("/overview", response_model=GuestPortalOverviewOut)
async def get_portal_overview(guest: CurrentGuest, db: DbSession) -> GuestPortalOverviewOut:
    """Get guest portal overview with wedding event info and ceremony cards."""
    event = await _guest_event(db, guest)

    return GuestPortalOverviewOut(
        event=GuestPortalEventOut(
            id=event.id,
            name=event.name,
            code=event.code,
            bride_name=event.bride_name,
            groom_name=event.groom_name,
            hashtag=event.hashtag,
            start_date=event.start_date,
            end_date=event.end_date,
            primary_city=event.primary_city,
            welcome_message=None,
            hospitality_contact_phone=event.hospitality_contact_phone,
        ),
        functions=[EventFunctionOut.model_validate(fn) for fn in event.functions if fn.is_guest_visible],
        guest=GuestPortalGuestOut(
            id=guest.id,
            full_name=guest.full_name,
            phone=guest.phone,
            pax=guest.pax,
            elders_count=guest.elders_count,
            children_count=guest.children_count,
            side=guest.side,
            overall_rsvp_status=guest.overall_rsvp_status,
            rsvp_confirmed_pax=guest.rsvp_confirmed_pax,
        ),
    )


@router.get("/travel", response_model=GuestTravelSubmissionBody)
async def get_portal_travel(guest: CurrentGuest, db: DbSession) -> GuestTravelSubmissionBody:
    """Get this guest's arrival details, or an empty form if none are saved."""
    trip = await _arrival_trip(db, guest)
    if not trip:
        return GuestTravelSubmissionBody(
            arrival_date="",
            origin_city=guest.city or "",
            pax_travelling=guest.pax,
            elders_count=guest.elders_count,
            children_count=guest.children_count,
        )

    return GuestTravelSubmissionBody(
        arrival_date=trip.travel_date.isoformat() if trip.travel_date else "",
        arrival_time=trip.scheduled_time_text,
        mode=trip.mode,
        origin_city=trip.origin_city or "",
        carrier=trip.carrier,
        service_number=trip.service_number,
        terminal=trip.terminal,
        pnr=trip.pnr,
        drive_arrangement=trip.drive_arrangement,
        pax_travelling=trip.pax_travelling or guest.pax,
        elders_count=guest.elders_count,
        children_count=guest.children_count,
        luggage_details=trip.luggage_details,
        special_requirements=trip.special_requirements,
    )


@router.post("/travel")
async def submit_portal_travel(
    body: GuestTravelSubmissionBody, guest: CurrentGuest, db: DbSession
) -> dict:
    """Save the guest's arrival details (self-reported, pending coordinator confirmation)."""
    try:
        travel_date = datetime.strptime(body.arrival_date.strip(), "%Y-%m-%d").date()
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Arrival date must be in YYYY-MM-DD format",
        ) from exc
    if not body.origin_city.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Please enter your origin city"
        )

    trip = await _arrival_trip(db, guest)
    if trip is None:
        trip = GuestTrip(event_id=guest.event_id, guest_id=guest.id, direction=TripDirection.ARRIVAL)
        db.add(trip)

    trip.travel_date = travel_date
    trip.scheduled_time_text = body.arrival_time
    trip.mode = body.mode
    trip.origin_city = body.origin_city.strip()
    trip.carrier = body.carrier
    trip.service_number = body.service_number
    trip.terminal = body.terminal
    trip.pnr = body.pnr
    trip.drive_arrangement = body.drive_arrangement
    trip.pax_travelling = min(max(body.pax_travelling, 1), guest.pax)
    trip.luggage_details = body.luggage_details
    trip.special_requirements = body.special_requirements
    trip.self_reported = True
    trip.is_confirmed = False
    await db.flush()

    now = datetime.now(UTC)
    guest.primary_arrival_trip_id = trip.id
    guest.travel_self_reported_at = now
    guest.elders_count = min(max(body.elders_count, 0), guest.pax)
    guest.children_count = min(max(body.children_count, 0), guest.pax)
    await db.commit()
    return {"success": True, "saved_at": now.isoformat()}


@router.get("/rsvp", response_model=GuestRsvpStateOut)
async def get_portal_rsvp(guest: CurrentGuest, db: DbSession) -> GuestRsvpStateOut:
    """The guest's saved ceremony answers (empty until they first respond)."""
    rows = (
        await db.execute(
            select(GuestFunctionRsvp).where(
                GuestFunctionRsvp.guest_id == guest.id,
                GuestFunctionRsvp.event_id == guest.event_id,
            )
        )
    ).scalars().all()
    return GuestRsvpStateOut(
        function_rsvps=[
            FunctionRsvpItem(
                function_id=str(r.function_id),
                status=r.status,
                confirmed_pax=r.confirmed_pax,
                note=r.note,
            )
            for r in rows
        ],
        dietary_preference=guest.dietary_preference,
        responded_at=guest.rsvp_responded_at,
    )


@router.post("/rsvp")
async def submit_portal_rsvp(
    body: GuestRsvpSubmissionBody, guest: CurrentGuest, db: DbSession
) -> dict:
    """Save ceremony RSVPs and roll them up onto the guest."""
    functions = {
        str(fn.id): fn
        for fn in (
            await db.execute(
                select(EventFunction).where(
                    EventFunction.event_id == guest.event_id,
                    EventFunction.is_guest_visible.is_(True),
                )
            )
        ).scalars()
    }
    unknown = [item.function_id for item in body.function_rsvps if item.function_id not in functions]
    if unknown or not body.function_rsvps:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="RSVP must list ceremonies of this wedding",
        )

    existing = {
        str(r.function_id): r
        for r in (
            await db.execute(
                select(GuestFunctionRsvp).where(GuestFunctionRsvp.guest_id == guest.id)
            )
        ).scalars()
    }

    now = datetime.now(UTC)
    for item in body.function_rsvps:
        row = existing.get(item.function_id)
        if row is None:
            row = GuestFunctionRsvp(
                event_id=guest.event_id,
                guest_id=guest.id,
                function_id=functions[item.function_id].id,
            )
            db.add(row)
        row.status = item.status
        row.confirmed_pax = (
            min(max(item.confirmed_pax or guest.pax, 1), guest.pax)
            if item.status == RsvpStatus.ATTENDING
            else 0
        )
        row.note = item.note
        row.responded_at = now
        row.source = "portal"

    attending = [i for i in body.function_rsvps if i.status == RsvpStatus.ATTENDING]
    if attending:
        guest.overall_rsvp_status = RsvpStatus.ATTENDING
        guest.rsvp_confirmed_pax = max(
            min(max(i.confirmed_pax or guest.pax, 1), guest.pax) for i in attending
        )
    elif all(i.status == RsvpStatus.NOT_ATTENDING for i in body.function_rsvps):
        guest.overall_rsvp_status = RsvpStatus.NOT_ATTENDING
        guest.rsvp_confirmed_pax = 0
    guest.rsvp_responded_at = now
    guest.rsvp_source = "portal"
    if body.dietary_preference:
        guest.dietary_preference = body.dietary_preference
    if body.personal_wishes and body.personal_wishes.strip():
        note = f"Portal note: {body.personal_wishes.strip()}"
        if note not in (guest.preferences or ""):
            guest.preferences = f"{guest.preferences}\n{note}" if guest.preferences else note

    await db.commit()
    return {"success": True, "confirmed_at": now.isoformat()}


@router.get("/room", response_model=GuestRoomViewOut)
async def get_portal_room(guest: CurrentGuest, db: DbSession) -> GuestRoomViewOut:
    """Get this guest's room allocation (or a polite empty state)."""
    alloc_stmt = (
        select(RoomAllocation)
        .options(
            selectinload(RoomAllocation.event_venue).selectinload(EventVenue.venue),
            selectinload(RoomAllocation.room),
        )
        .where(RoomAllocation.guest_id == guest.id, RoomAllocation.event_id == guest.event_id)
    )
    alloc = (await db.execute(alloc_stmt)).scalars().first()
    event = await _guest_event(db, guest)
    if not alloc:
        return GuestRoomViewOut(is_assigned=False, hospitality_phone=event.hospitality_contact_phone)

    return GuestRoomViewOut(
        is_assigned=True,
        hotel_name=alloc.event_venue.venue.name if alloc.event_venue and alloc.event_venue.venue else None,
        room_number=alloc.room_label,
        room_type=alloc.room.room_type if alloc.room else None,
        floor=alloc.room.floor if alloc.room else None,
        check_in_date=alloc.check_in_date.strftime("%b %d, %Y") if alloc.check_in_date else None,
        check_out_date=alloc.check_out_date.strftime("%b %d, %Y") if alloc.check_out_date else None,
        hospitality_phone=event.hospitality_contact_phone,
    )


@router.get("/pickup", response_model=GuestPickupViewOut)
async def get_portal_pickup(guest: CurrentGuest, db: DbSession) -> GuestPickupViewOut:
    """The car, driver and placard the travel desk assigned to this guest."""
    trip = await _arrival_trip(db, guest)
    if trip is None:
        return GuestPickupViewOut(is_assigned=False)
    needs_vehicle = trip.drive_arrangement in (DriveArrangement.COMPANY_PICKUP, DriveArrangement.CHAUFFEUR)
    pickup = (
        await db.execute(
            select(Pickup)
            .options(selectinload(Pickup.vehicle), selectinload(Pickup.driver))
            .where(Pickup.trip_id == trip.id, Pickup.event_id == guest.event_id)
            .order_by(Pickup.created_at)
        )
    ).scalars().first()
    base = {
        "needs_vehicle": needs_vehicle,
        "arrival_date": trip.travel_date.isoformat() if trip.travel_date else None,
        "arrival_time": trip.scheduled_time_text,
    }
    if not needs_vehicle or pickup is None or not pickup.driver_name_snapshot:
        return GuestPickupViewOut(is_assigned=False, **base)
    return GuestPickupViewOut(
        is_assigned=True,
        driver_name=pickup.driver_name_snapshot,
        driver_phone=pickup.driver_phone_snapshot,
        driver_languages=(pickup.driver.languages or []) if pickup.driver else [],
        vehicle_number=pickup.vehicle_registration_snapshot,
        vehicle_model=pickup.vehicle.make_model if pickup.vehicle else None,
        pickup_point=pickup.pickup_point,
        placard_text=pickup.placard_text or guest.full_name,
        **base,
    )


@router.get("/documents")
async def list_portal_documents(guest: CurrentGuest, db: DbSession) -> list[dict]:
    """List this guest's own uploaded ID proofs and tickets."""
    files = (
        await db.execute(
            select(FileAsset)
            .where(
                FileAsset.guest_id == guest.id,
                FileAsset.event_id == guest.event_id,
                FileAsset.purpose.in_(_GUEST_DOCUMENT_PURPOSES),
                FileAsset.purged_at.is_(None),
            )
            .order_by(FileAsset.created_at.desc())
        )
    ).scalars()
    return [
        {
            "id": str(f.id),
            "guest_id": str(guest.id),
            "file_name": f.original_filename,
            "file_type": f.content_type,
            "file_size_kb": round((f.byte_size or 0) / 1024),
            "purpose": f.purpose.value,
            "created_at": f.created_at.isoformat() if f.created_at else None,
        }
        for f in files
    ]


@router.post("/documents")
async def upload_portal_document(guest: CurrentGuest) -> dict:
    """ID-proof upload is not enabled yet.

    It needs durable, encrypted object storage, server-side type/size checks and
    a retention policy before it may accept Aadhaar or passport scans. Until
    then say so plainly instead of pretending the file was stored.
    """
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Online ID upload is not available yet. Please share your ID with the hospitality desk.",
    )
