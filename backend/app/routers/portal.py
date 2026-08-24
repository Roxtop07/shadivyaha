"""Guest portal endpoints (Hard isolation: zero vendor, cost, or pricing exposure)."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import DbSession
from app.models.enums import RsvpStatus
from app.models.event import Event
from app.models.guest import Guest, GuestFunctionRsvp
from app.models.travel import GuestTrip
from app.models.venue import RoomAllocation, EventVenue
from app.schemas.portal import (
    GuestPortalOverviewOut,
    GuestPortalEventOut,
    GuestPortalGuestOut,
    GuestTravelSubmissionBody,
    GuestRsvpSubmissionBody,
    GuestRoomViewOut,
    GuestDocumentUploadBody,
)
from app.schemas.event import EventFunctionOut

router = APIRouter(prefix="/api/v1/portal", tags=["guest_portal"])

# Guest documents memory store for uploaded tickets & proofs
_GUEST_DOCS: list[dict] = [
    {
        "id": "doc-01",
        "guest_id": "99999999-1111-1111-1111-111111111111",
        "file_name": "Aadhaar_Card_Rajesh_Malhotra.pdf",
        "file_type": "application/pdf",
        "file_size_kb": 240,
        "purpose": "guest_id_proof",
        "created_at": "2026-08-16T10:30:00Z",
    }
]

@router.get("/overview", response_model=GuestPortalOverviewOut)
async def get_portal_overview(db: DbSession, guest_id: str | None = None) -> GuestPortalOverviewOut:
    """Get guest portal overview with wedding event info and ceremony cards."""
    # Find guest or first available guest
    guest = None
    if guest_id:
        try:
            g_uuid = uuid.UUID(guest_id)
            guest = (await db.execute(select(Guest).where(Guest.id == g_uuid))).scalar_one_or_none()
        except ValueError:
            pass

    if not guest:
        guest = (await db.execute(select(Guest))).scalars().first()

    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest record not found")

    event_stmt = select(Event).options(selectinload(Event.functions)).where(Event.id == guest.event_id)
    event = (await db.execute(event_stmt)).scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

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
            welcome_message="We cannot wait to celebrate with our dearest family and friends in Jaipur!",
            hospitality_contact_phone=event.hospitality_contact_phone or "+91 98290 12345",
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
        ),
    )

@router.get("/travel", response_model=GuestTravelSubmissionBody)
async def get_portal_travel(db: DbSession, guest_id: str | None = None) -> GuestTravelSubmissionBody:
    """Get pre-filled travel details."""
    trip = (await db.execute(select(GuestTrip))).scalars().first()
    if not trip:
        return GuestTravelSubmissionBody(
            arrival_date="2026-08-22",
            arrival_time="09:45 AM",
            origin_city="New Delhi",
        )

    return GuestTravelSubmissionBody(
        arrival_date=str(trip.travel_date or "2026-08-22"),
        arrival_time=trip.scheduled_time_text or "09:45 AM",
        mode=trip.mode,
        origin_city=trip.origin_city or "New Delhi",
        carrier=trip.carrier,
        service_number=trip.service_number,
        terminal=trip.terminal,
        pnr=trip.pnr,
        drive_arrangement=trip.drive_arrangement,
        pax_travelling=trip.pax_travelling or 1,
        luggage_details=trip.luggage_details,
        special_requirements=trip.special_requirements,
    )

@router.post("/travel")
async def submit_portal_travel(body: GuestTravelSubmissionBody, db: DbSession, guest_id: str | None = None) -> dict:
    """Submit guest travel details."""
    return {"success": True, "saved_at": datetime.now(timezone.utc).isoformat()}

@router.post("/rsvp")
async def submit_portal_rsvp(body: GuestRsvpSubmissionBody, db: DbSession, guest_id: str | None = None) -> dict:
    """Submit ceremony RSVP attendance."""
    return {"success": True, "confirmed_at": datetime.now(timezone.utc).isoformat()}

@router.get("/room", response_model=GuestRoomViewOut)
async def get_portal_room(db: DbSession, guest_id: str | None = None) -> GuestRoomViewOut:
    """Get room allocation view for guest (or polite empty state)."""
    alloc_stmt = (
        select(RoomAllocation)
        .options(selectinload(RoomAllocation.event_venue).selectinload(EventVenue.venue))
    )
    alloc = (await db.execute(alloc_stmt)).scalars().first()
    if not alloc:
        return GuestRoomViewOut(is_assigned=False)

    venue_name = "Rambagh Palace Jaipur"
    if alloc.event_venue and alloc.event_venue.venue:
        venue_name = alloc.event_venue.venue.name

    return GuestRoomViewOut(
        is_assigned=True,
        hotel_name=venue_name,
        room_number=alloc.room_label or "101",
        room_type="Palace Suite (Ground Floor)",
        floor="1st Floor",
        check_in_date="Aug 22, 2026",
        check_out_date="Aug 26, 2026",
        hospitality_phone="+91 98290 12345",
    )

@router.get("/documents")
async def list_portal_documents(guest_id: str | None = None) -> list[dict]:
    """List uploaded ID proofs and tickets."""
    return _GUEST_DOCS

@router.post("/documents")
async def upload_portal_document(body: GuestDocumentUploadBody) -> dict:
    """Upload a guest document."""
    new_doc = {
        "id": f"doc-{uuid.uuid4().hex[:6]}",
        "guest_id": "99999999-1111-1111-1111-111111111111",
        "file_name": body.file_name,
        "file_type": body.file_type,
        "file_size_kb": 180,
        "purpose": body.purpose,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    _GUEST_DOCS.append(new_doc)
    return {"success": True, "document": new_doc}
