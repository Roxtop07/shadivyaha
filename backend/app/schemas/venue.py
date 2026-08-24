"""Venue and Room Allocation schemas."""

from __future__ import annotations

import uuid
from datetime import date
from pydantic import BaseModel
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
    total_rooms: int | None = None
    rooms: list[VenueRoomOut] = []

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
