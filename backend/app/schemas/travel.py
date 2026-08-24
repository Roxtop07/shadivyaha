"""Travel and Pickup schemas."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from pydantic import BaseModel
from app.models.enums import PickupStatus, TransportMode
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
    sop_checklist: list[PickupSopItemOut] = []

class ToggleSopRequest(BaseModel):
    is_checked: bool
    staff_name: str | None = "Coordinator"

class UpdatePickupStatusRequest(BaseModel):
    status: PickupStatus
