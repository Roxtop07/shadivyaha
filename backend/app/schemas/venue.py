"""Venue and Room Allocation schemas."""

from __future__ import annotations

import uuid
from datetime import date, time
from pydantic import BaseModel, Field, field_validator
from app.models.enums import RoomAllocationStatus
from app.schemas.common import ORMModel

class VenueRoomOut(ORMModel):
    id: uuid.UUID
    venue_id: uuid.UUID
    room_number: str
    room_type: str | None = None
    floor: str | None = None
    building: str | None = None
    max_occupancy: int = 2
    is_accessible: bool = False
    is_active: bool = True

class VenueOut(ORMModel):
    id: uuid.UUID
    name: str
    slug: str
    venue_type: str | None = None
    city: str | None = None
    state: str | None = None
    country: str = "IN"
    address: str | None = None
    contact_name: str | None = None
    contact_phone: str | None = None
    contact_designation: str | None = None
    contact_email: str | None = None
    star_rating: int | None = None
    google_maps_url: str | None = None
    distance_from_airport_km: float | None = None
    distance_from_station_km: float | None = None
    amenities: list[str] | None = None
    notes: str | None = None
    total_rooms: int | None = None
    rooms: list[VenueRoomOut] = []
    #: This wedding's booking with the hotel (dates, block, rate).
    stay: "HotelStayOut | None" = None


class HotelStayOut(BaseModel):
    check_in_date: date | None = None
    check_out_date: date | None = None
    check_in_time: time | None = None
    check_out_time: time | None = None
    rooms_blocked: int | None = None
    room_rate: float | None = None
    cancellation_policy: str | None = None
    inclusions: str | None = None

class RoomAllocationOut(ORMModel):
    id: uuid.UUID
    event_id: uuid.UUID
    event_venue_id: uuid.UUID
    venue_name: str | None = None
    room_id: uuid.UUID | None = None
    room_number: str | None = None
    room_type: str | None = None
    floor: str | None = None
    guest_id: uuid.UUID | None = None
    guest_name: str | None = None
    guest_pax: int | None = None
    guest_phone: str | None = None
    is_vip: bool = False
    status: RoomAllocationStatus
    check_in_date: date | None = None
    check_out_date: date | None = None
    occupancy: int = 1
    extra_bed_count: int = 0
    notes: str | None = None

class AssignRoomRequest(BaseModel):
    room_id: str
    guest_id: str
    #: The room already has another guest: move that guest out (they become
    #: unassigned). Without this flag an occupied room is refused with 409.
    replace_existing: bool = False

class VacateRoomRequest(BaseModel):
    room_id: str | None = None
    allocation_id: str | None = None


def _country_code(value: str | None) -> str | None:
    if value is None:
        return None
    code = value.strip().upper()
    if len(code) != 2 or not code.isalpha():
        raise ValueError("country must be a 2-letter ISO code, e.g. IN")
    return code


class CreateHotelRequest(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    venue_type: str | None = "Heritage Hotel"
    city: str | None = None
    state: str | None = None
    #: ISO 3166-1 alpha-2, matching ``Venue.country``.
    country: str = "IN"
    address: str | None = None
    contact_name: str | None = None
    contact_phone: str | None = None
    contact_designation: str | None = Field(default=None, max_length=120)
    contact_email: str | None = Field(default=None, max_length=255)
    star_rating: int | None = Field(default=None, ge=1, le=7)
    google_maps_url: str | None = Field(default=None, max_length=500)
    distance_from_airport_km: float | None = Field(default=None, ge=0, le=10000)
    distance_from_station_km: float | None = Field(default=None, ge=0, le=10000)
    amenities: list[str] | None = Field(default=None, max_length=40)
    notes: str | None = None
    # this wedding's booking
    check_in_date: date | None = None
    check_out_date: date | None = None
    check_in_time: time | None = None
    check_out_time: time | None = None
    rooms_blocked: int | None = Field(default=None, ge=0, le=5000)
    room_rate: float | None = Field(default=None, ge=0)
    cancellation_policy: str | None = None
    inclusions: str | None = None
    total_rooms: int | None = 20

    _check_country = field_validator("country")(_country_code)


class UpdateHotelRequest(BaseModel):
    name: str | None = None
    venue_type: str | None = None
    city: str | None = None
    state: str | None = None
    country: str | None = None
    address: str | None = None
    contact_name: str | None = None
    contact_phone: str | None = None
    contact_designation: str | None = Field(default=None, max_length=120)
    contact_email: str | None = Field(default=None, max_length=255)
    star_rating: int | None = Field(default=None, ge=1, le=7)
    google_maps_url: str | None = Field(default=None, max_length=500)
    distance_from_airport_km: float | None = Field(default=None, ge=0, le=10000)
    distance_from_station_km: float | None = Field(default=None, ge=0, le=10000)
    amenities: list[str] | None = Field(default=None, max_length=40)
    notes: str | None = None
    # this wedding's booking
    check_in_date: date | None = None
    check_out_date: date | None = None
    check_in_time: time | None = None
    check_out_time: time | None = None
    rooms_blocked: int | None = Field(default=None, ge=0, le=5000)
    room_rate: float | None = Field(default=None, ge=0)
    cancellation_policy: str | None = None
    inclusions: str | None = None
    total_rooms: int | None = None

    _check_country = field_validator("country")(_country_code)


class CreateRoomRequest(BaseModel):
    room_number: str
    floor: str | None = "1st Floor"
    room_type: str | None = "Deluxe Room"
    building: str | None = None
    max_occupancy: int = 2
    is_accessible: bool = False


class UpdateRoomRequest(BaseModel):
    room_number: str | None = None
    floor: str | None = None
    room_type: str | None = None
    building: str | None = None
    max_occupancy: int | None = None
    is_accessible: bool | None = None


class BulkCreateRoomsRequest(BaseModel):
    """Add a run of numbered rooms in one place, e.g. 12 rooms from 201 on the 2nd floor."""

    count: int = Field(ge=1, le=200)
    #: First room number; the rest count up from it (201, 202, ...).
    start_number: int = Field(ge=0, le=999_999)
    #: Optional label in front of each number, e.g. "A-" gives A-201.
    prefix: str = Field(default="", max_length=10)
    floor: str | None = None
    building: str | None = None
    room_type: str | None = "Deluxe Room"
    max_occupancy: int = Field(default=2, ge=1, le=20)
    is_accessible: bool = False


VenueOut.model_rebuild()

#: Request fields stored on this wedding's EventVenue row, with their column names.
STAY_FIELDS = {
    "check_in_date": "check_in_date",
    "check_out_date": "check_out_date",
    "check_in_time": "standard_check_in_time",
    "check_out_time": "standard_check_out_time",
    "rooms_blocked": "rooms_blocked",
    "room_rate": "negotiated_room_rate",
    "cancellation_policy": "cancellation_policy",
    "inclusions": "complimentary_inclusions",
}
