"""Guest and trip schemas."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import Any
from pydantic import BaseModel, Field
from app.models.enums import DriveArrangement, RsvpStatus, TransportMode, TripDirection
from app.schemas.common import ORMModel

class GuestMemberOut(ORMModel):
    id: uuid.UUID
    guest_id: uuid.UUID
    full_name: str
    age_years: int | None = None
    is_child: bool = False
    is_elder: bool = False
    id_proof_type: str | None = None
    dietary_preference: str | None = None
    notes: str | None = None

class GuestFunctionRsvpOut(ORMModel):
    id: uuid.UUID
    guest_id: uuid.UUID
    function_id: uuid.UUID
    status: RsvpStatus
    confirmed_pax: int | None = None
    responded_at: datetime | None = None
    source: str | None = None
    note: str | None = None

class GuestTripOut(ORMModel):
    id: uuid.UUID
    guest_id: uuid.UUID
    direction: TripDirection
    travel_date: date | None = None
    scheduled_at: datetime | None = None
    scheduled_time_text: str | None = None
    mode: TransportMode
    origin_city: str | None = None
    destination_city: str | None = None
    arrival_point: str | None = None
    carrier: str | None = None
    service_number: str | None = None
    terminal: str | None = None
    pnr: str | None = None
    drive_arrangement: DriveArrangement
    pax_travelling: int | None = None
    luggage_details: str | None = None
    special_requirements: str | None = None
    self_reported: bool = False
    is_confirmed: bool = False

class GuestOut(ORMModel):
    id: uuid.UUID
    event_id: uuid.UUID
    group_id: uuid.UUID | None = None
    full_name: str
    pax: int
    phone: str
    alternate_phone: str | None = None
    email: str | None = None
    elders_count: int = 0
    children_count: int = 0
    infants_count: int = 0
    luggage_details: str | None = None
    preferences: str | None = None
    side: str | None = None
    relationship_to_couple: str | None = None
    is_vip: bool = False
    vip_notes: str | None = None
    dietary_preference: str | None = None
    city: str | None = None
    country: str = "IN"
    overall_rsvp_status: RsvpStatus = RsvpStatus.PENDING
    rsvp_confirmed_pax: int | None = None
    rsvp_responded_at: datetime | None = None
    portal_enabled: bool = True
    primary_arrival_trip_id: uuid.UUID | None = None
    primary_arrival_trip: GuestTripOut | None = None
    rsvps: list[GuestFunctionRsvpOut] = []
    members: list[GuestMemberOut] = []
    assigned_room_number: str | None = None
    assigned_hotel_name: str | None = None

class GuestUpdate(BaseModel):
    full_name: str | None = None
    pax: int | None = None
    phone: str | None = None
    elders_count: int | None = None
    children_count: int | None = None
    side: str | None = None
    is_vip: bool | None = None
    vip_notes: str | None = None
    dietary_preference: str | None = None
    preferences: str | None = None
    overall_rsvp_status: RsvpStatus | None = None
    city: str | None = None
class GuestCreate(BaseModel):
    full_name: str
    phone: str
    pax: int = 1
    side: str = "Groom Side"
    is_vip: bool = False
    city: str = "New Delhi"
    elders_count: int = 0
    children_count: int = 0
    dietary_preference: str | None = None
    preferences: str | None = None
    luggage_details: str | None = None
    arrival_date: str | None = None
    arrival_time: str | None = None
    mode: str | None = "flight"
    drive_arrangement: str | None = "company_pickup"
    carrier: str | None = None
    service_number: str | None = None

class ImportGuestsRequest(BaseModel):
    rows: list[dict[str, Any]]
