"""Notification schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from pydantic import BaseModel
from app.models.enums import MessageStatus, NotificationChannel, NotificationPurpose
from app.schemas.common import ORMModel

class NotificationMessageOut(ORMModel):
    id: uuid.UUID
    guest_id: uuid.UUID | None = None
    guest_name: str | None = None
    to_phone: str | None = None
    channel: NotificationChannel
    purpose: NotificationPurpose
    status: MessageStatus
    template_name: str | None = None
    body: str | None = None
    created_at: datetime
    sent_at: datetime | None = None
    delivered_at: datetime | None = None

class SendReminderRequest(BaseModel):
    purpose: NotificationPurpose = NotificationPurpose.RSVP_REMINDER
