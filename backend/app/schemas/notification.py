"""Notification schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from pydantic import BaseModel
from app.models.enums import MessageDirection, MessageStatus, NotificationChannel, NotificationPurpose
from app.schemas.common import ORMModel

class NotificationMessageOut(ORMModel):
    id: uuid.UUID
    guest_id: uuid.UUID | None = None
    guest_name: str | None = None
    to_phone: str | None = None
    #: The guest's number on a reply (inbound message).
    from_phone: str | None = None
    #: "outbound" = sent to a guest, "inbound" = the guest's WhatsApp reply.
    direction: MessageDirection
    #: Why WhatsApp refused the message, when status is "failed".
    error_message: str | None = None
    channel: NotificationChannel
    purpose: NotificationPurpose
    status: MessageStatus
    template_name: str | None = None
    body: str | None = None
    created_at: datetime
    sent_at: datetime | None = None
    delivered_at: datetime | None = None

    read_at: datetime | None = None

class CreateNotificationRequest(BaseModel):
    guest_id: uuid.UUID | None = None
    to_phone: str | None = None
    purpose: NotificationPurpose = NotificationPurpose.CUSTOM
    body: str
    channel: NotificationChannel = NotificationChannel.WHATSAPP

class SendReminderRequest(BaseModel):
    purpose: NotificationPurpose = NotificationPurpose.RSVP_REMINDER
