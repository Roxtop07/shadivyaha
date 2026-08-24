"""Notification templates, the outbound/inbound message log, and reminder cadence.

Provider-agnostic by construction: no column here names Twilio, Gupshup or
Interakt except ``provider`` (a string) and ``provider_message_id``. Swapping
provider is a config change plus one adapter class — see
``app/services/notifications/``.
"""

from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import (
    Base,
    EventScopedMixin,
    JSONVariant,
    TimestampMixin,
    UUIDMixin,
    enum_type,
)
from app.models.enums import (
    MessageDirection,
    MessageStatus,
    NotificationChannel,
    NotificationPurpose,
)

if TYPE_CHECKING:
    from app.models.event import Event, EventFunction
    from app.models.guest import Guest
    from app.models.org import StaffUser


class NotificationTemplate(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A message body, per purpose, per function, per language.

    Language is a plain column, not an enum, and the lookup falls back
    event-language → organisation-language → ``en``. Adding Marathi is a row.

    ``provider_template_name`` holds the name the WhatsApp Business template was
    approved under at the provider; ``body`` is what the mock provider and the
    audit log render, and what SMS/email fall back to.
    """

    __tablename__ = "notification_template"
    __table_args__ = (
        UniqueConstraint(
            "event_id",
            "purpose",
            "function_id",
            "language",
            "channel",
            name="uq_notification_template_key",
        ),
    )

    purpose: Mapped[NotificationPurpose] = mapped_column(
        enum_type(NotificationPurpose, "notification_purpose"), nullable=False, index=True
    )
    channel: Mapped[NotificationChannel] = mapped_column(
        enum_type(NotificationChannel, "notification_channel"),
        nullable=False,
        default=NotificationChannel.WHATSAPP,
    )
    #: NULL means "applies to the whole wedding" rather than one ceremony.
    function_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_function.id", ondelete="CASCADE"), index=True
    )
    language: Mapped[str] = mapped_column(String(8), default="en", nullable=False)

    name: Mapped[str] = mapped_column(String(160), nullable=False)
    #: Body with ``{{placeholders}}`` — see ``app/services/notifications/render.py``
    #: for the variables available per purpose.
    body: Mapped[str] = mapped_column(Text, nullable=False)
    #: Ordered placeholder names, mirroring WhatsApp's positional template vars.
    variables: Mapped[list[str] | None] = mapped_column(JSONVariant)
    provider_template_name: Mapped[str | None] = mapped_column(String(160))
    #: Interactive reply buttons, e.g. ["Attending", "Not attending"].
    quick_replies: Mapped[list[str] | None] = mapped_column(JSONVariant)
    footer: Mapped[str | None] = mapped_column(String(200))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    event: Mapped[Event] = relationship(back_populates="notification_templates")
    function: Mapped[EventFunction | None] = relationship()


class NotificationMessage(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """One message, outbound or inbound, with its delivery lifecycle.

    This is the notification log the admin dashboard renders: what went out, to
    whom, when, and whether it was delivered and read.
    """

    __tablename__ = "notification_message"
    __table_args__ = (
        Index("ix_notification_message_event_created", "event_id", "created_at"),
        Index("ix_notification_message_guest", "event_id", "guest_id"),
        Index("ix_notification_message_provider_id", "provider", "provider_message_id"),
        Index("ix_notification_message_status", "event_id", "status"),
    )

    guest_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), index=True
    )
    #: Denormalised so an inbound message from an unknown number is still logged.
    to_phone: Mapped[str | None] = mapped_column(String(24), index=True)
    from_phone: Mapped[str | None] = mapped_column(String(24))

    direction: Mapped[MessageDirection] = mapped_column(
        enum_type(MessageDirection, "message_direction"),
        nullable=False,
        default=MessageDirection.OUTBOUND,
    )
    channel: Mapped[NotificationChannel] = mapped_column(
        enum_type(NotificationChannel, "message_channel"),
        nullable=False,
        default=NotificationChannel.WHATSAPP,
    )
    purpose: Mapped[NotificationPurpose] = mapped_column(
        enum_type(NotificationPurpose, "message_purpose"),
        nullable=False,
        default=NotificationPurpose.CUSTOM,
    )
    status: Mapped[MessageStatus] = mapped_column(
        enum_type(MessageStatus, "message_status"), nullable=False, default=MessageStatus.QUEUED
    )

    template_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("notification_template.id", ondelete="SET NULL")
    )
    function_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_function.id", ondelete="SET NULL")
    )
    language: Mapped[str | None] = mapped_column(String(8))
    #: Rendered text actually sent (or received).
    body: Mapped[str | None] = mapped_column(Text)
    payload: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    provider: Mapped[str] = mapped_column(String(24), nullable=False, default="mock")
    provider_message_id: Mapped[str | None] = mapped_column(String(160), index=True)
    provider_status_raw: Mapped[str | None] = mapped_column(String(80))
    error_code: Mapped[str | None] = mapped_column(String(60))
    error_message: Mapped[str | None] = mapped_column(Text)

    queued_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    delivered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    failed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    received_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    retry_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    #: For reminders: which cadence step produced this message.
    reminder_schedule_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("reminder_schedule.id", ondelete="SET NULL")
    )
    triggered_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    #: Set on inbound messages once parsed into an RSVP.
    parsed_intent: Mapped[str | None] = mapped_column(String(40))
    parse_confidence: Mapped[float | None] = mapped_column()
    in_reply_to_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("notification_message.id", ondelete="SET NULL")
    )

    event: Mapped[Event] = relationship()
    guest: Mapped[Guest | None] = relationship(back_populates="messages")
    template: Mapped[NotificationTemplate | None] = relationship()
    triggered_by: Mapped[StaffUser | None] = relationship()


class ReminderSchedule(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Configurable reminder cadence for non-responders, e.g. T-14 / T-7 / T-2.

    One row per step. The job in ``app/services/reminders.py`` walks due rows,
    finds guests still ``pending``, and sends the reminder template. Cadence is
    data, so a wedding with a two-week runway can use T-7/T-3/T-1 instead.
    """

    __tablename__ = "reminder_schedule"
    __table_args__ = (
        UniqueConstraint(
            "event_id", "purpose", "days_before", name="uq_reminder_schedule_step"
        ),
    )

    purpose: Mapped[NotificationPurpose] = mapped_column(
        enum_type(NotificationPurpose, "reminder_purpose"),
        nullable=False,
        default=NotificationPurpose.RSVP_REMINDER,
    )
    #: Days before the event's RSVP anchor date that this step fires.
    days_before: Mapped[int] = mapped_column(Integer, nullable=False)
    #: Resolved absolute date, recomputed if the anchor date moves.
    scheduled_date: Mapped[date | None] = mapped_column(Date, index=True)
    #: Local send window, so guests aren't messaged at 03:00.
    send_after_hour: Mapped[int] = mapped_column(Integer, default=10, nullable=False)
    send_before_hour: Mapped[int] = mapped_column(Integer, default=20, nullable=False)
    channel: Mapped[NotificationChannel] = mapped_column(
        enum_type(NotificationChannel, "reminder_channel"),
        nullable=False,
        default=NotificationChannel.WHATSAPP,
    )
    #: NULL = remind about the whole wedding, else one ceremony.
    function_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_function.id", ondelete="CASCADE")
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_run_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    last_run_recipient_count: Mapped[int | None] = mapped_column(Integer)
    notes: Mapped[str | None] = mapped_column(Text)

    event: Mapped[Event] = relationship(back_populates="reminder_schedules")
    function: Mapped[EventFunction | None] = relationship()
