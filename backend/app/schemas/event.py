"""Event and EventFunction schemas."""

from __future__ import annotations

import uuid
from datetime import date, datetime, time
from typing import Any
from pydantic import BaseModel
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
