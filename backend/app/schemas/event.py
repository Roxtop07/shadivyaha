"""Event and EventFunction schemas."""

from __future__ import annotations

import uuid
from datetime import date, datetime, time
from typing import Any
from pydantic import BaseModel, field_validator
from app.models.enums import EventStatus
from app.schemas.common import ORMModel

class EventFunctionOut(ORMModel):
    id: uuid.UUID
    event_id: uuid.UUID
    name: str
    slug: str
    description: str | None = None
    sequence: int
    function_date: date
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    call_time: time | None = None
    venue_note: str | None = None
    dress_code: str | None = None
    theme: str | None = None
    rsvp_required: bool
    is_guest_visible: bool
    expected_pax: int | None = None
class EventCreate(BaseModel):
    name: str
    code: str
    bride_name: str | None = None
    groom_name: str | None = None
    hashtag: str | None = None
    status: EventStatus = EventStatus.PLANNING
    start_date: date
    end_date: date
    primary_city: str | None = None
    expected_guest_count: int | None = None
    hospitality_contact_phone: str | None = None

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: Any) -> Any:
        if isinstance(v, str):
            return v.lower()
        return v


class EventUpdate(BaseModel):
    name: str | None = None
    code: str | None = None
    bride_name: str | None = None
    groom_name: str | None = None
    hashtag: str | None = None
    status: EventStatus | None = None
    start_date: date | None = None
    end_date: date | None = None
    primary_city: str | None = None
    expected_guest_count: int | None = None
    hospitality_contact_phone: str | None = None

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: Any) -> Any:
        if isinstance(v, str):
            return v.lower()
        return v


class EventOut(ORMModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    client_id: uuid.UUID
    name: str
    code: str
    bride_name: str | None = None
    groom_name: str | None = None
    hashtag: str | None = None
    status: EventStatus
    start_date: date
    end_date: date
    primary_city: str | None = None
    timezone: str = "Asia/Kolkata"
    default_language: str = "en"
    currency: str = "INR"
    expected_guest_count: int | None = None
    hospitality_contact_phone: str | None = None
    functions: list[EventFunctionOut] = []
