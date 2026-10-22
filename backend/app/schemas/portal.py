"""Guest portal schemas (Strictly isolated from vendor/pricing/cost fields)."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from pydantic import BaseModel
from app.models.enums import DriveArrangement, RsvpStatus, TransportMode
from app.schemas.event import EventFunctionOut

class GuestPortalEventOut(BaseModel):
    id: uuid.UUID
    name: str
    code: str
    bride_name: str | None = None
    groom_name: str | None = None
    hashtag: str | None = None
    start_date: date
    end_date: date
    primary_city: str | None = None
    welcome_message: str | None = None
    hospitality_contact_phone: str | None = None

class GuestPortalGuestOut(BaseModel):
    id: uuid.UUID
    full_name: str
    phone: str
    pax: int
    elders_count: int
    children_count: int
    side: str | None = None
    overall_rsvp_status: RsvpStatus = RsvpStatus.PENDING
    rsvp_confirmed_pax: int | None = None

class GuestPortalOverviewOut(BaseModel):
    event: GuestPortalEventOut
    functions: list[EventFunctionOut]
    guest: GuestPortalGuestOut

class GuestTravelSubmissionBody(BaseModel):
    arrival_date: str
    arrival_time: str | None = None
    mode: TransportMode = TransportMode.FLIGHT
    origin_city: str
    carrier: str | None = None
    service_number: str | None = None
    terminal: str | None = None
    pnr: str | None = None
    drive_arrangement: DriveArrangement = DriveArrangement.COMPANY_PICKUP
    pax_travelling: int = 1
    elders_count: int = 0
    children_count: int = 0
    luggage_details: str | None = None
    special_requirements: str | None = None

class FunctionRsvpItem(BaseModel):
    function_id: str
    status: RsvpStatus
    confirmed_pax: int | None = None
    note: str | None = None

class GuestRsvpSubmissionBody(BaseModel):
    function_rsvps: list[FunctionRsvpItem]
    dietary_preference: str | None = None
    personal_wishes: str | None = None

class GuestRsvpStateOut(BaseModel):
    """What the guest already answered, so the form reopens with their choices."""

    function_rsvps: list[FunctionRsvpItem]
    dietary_preference: str | None = None
    responded_at: datetime | None = None

class GuestRoomViewOut(BaseModel):
    is_assigned: bool
    hotel_name: str | None = None
    room_number: str | None = None
    room_type: str | None = None
    floor: str | None = None
    check_in_date: str | None = None
    check_out_date: str | None = None
    hospitality_phone: str | None = None

class GuestPickupViewOut(BaseModel):
    """The car ShadiVyaha is sending, once the travel desk has assigned it."""

    is_assigned: bool
    #: False when the guest is arranging their own transport.
    needs_vehicle: bool = True
    driver_name: str | None = None
    driver_phone: str | None = None
    driver_languages: list[str] = []
    vehicle_number: str | None = None
    vehicle_model: str | None = None
    pickup_point: str | None = None
    placard_text: str | None = None
    arrival_date: str | None = None
    arrival_time: str | None = None


class GuestDocumentUploadBody(BaseModel):
    file_name: str
    file_type: str
    purpose: str
