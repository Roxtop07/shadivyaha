"""Travel and Pickup schemas."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from pydantic import BaseModel, Field
from app.models.enums import DriveArrangement, PickupStatus, TransportMode
from app.schemas.common import ORMModel

class PickupSopItemOut(BaseModel):
    code: str
    question: str
    helper_text: str | None = None
    is_checked: bool = False
    checked_at: datetime | None = None
    checked_by_staff_id: uuid.UUID | None = None
    checked_by_staff_name: str | None = None

class PickupOut(BaseModel):
    id: str
    trip_id: str
    guest_id: str
    guest_name: str
    guest_phone: str
    pax: int
    travel_date: str
    scheduled_at: str
    scheduled_time_text: str | None = None
    mode: TransportMode
    service_number: str | None = None
    origin_city: str
    arrival_point: str | None = None
    terminal: str | None = None
    status: PickupStatus
    driver_name: str | None = None
    driver_phone: str | None = None
    vehicle_number: str | None = None
    vehicle_type: str | None = None
    assigned_coordinator_id: str | None = None
    assigned_coordinator_name: str | None = None
    is_vip: bool = False
    special_requirements: str | None = None
    drive_arrangement: DriveArrangement | None = None
    pickup_point: str | None = None
    #: Couple / family name shown on the driver's welcome placard.
    placard_text: str = ""
    vehicle_id: str | None = None
    driver_id: str | None = None
    vehicle_model: str | None = None
    vehicle_capacity: int | None = None
    driver_languages: list[str] = []
    sop_checklist: list[PickupSopItemOut] = []

class ToggleSopRequest(BaseModel):
    """Who ticked the step comes from the signed-in staff token, not the request."""

    is_checked: bool

class AssignChauffeurRequest(BaseModel):
    """Pick a car and driver from the vehicle master, or type them in.

    With ``vehicle_id`` the car's details (and its regular driver, unless
    ``driver_id`` or a typed driver is given) are copied onto the pickup.
    """

    vehicle_id: uuid.UUID | None = None
    driver_id: uuid.UUID | None = None
    driver_name: str | None = Field(default=None, min_length=2, max_length=160)
    driver_phone: str | None = Field(default=None, min_length=6, max_length=24)
    vehicle_number: str | None = Field(default=None, max_length=24)
    pickup_point: str | None = Field(default=None, max_length=200)
    #: Name on the welcome placard; defaults to the couple / family name.
    placard_text: str | None = Field(default=None, max_length=200)

class UpdatePickupStatusRequest(BaseModel):
    status: PickupStatus
