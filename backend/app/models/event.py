"""Client, Event (a wedding), its functions/ceremonies, and per-event config."""

from __future__ import annotations

import uuid
from datetime import date, datetime, time
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    Time,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, JSONVariant, OrgScopedMixin, TimestampMixin, UUIDMixin, enum_type
from app.models.enums import CustomFieldType, EventStatus

if TYPE_CHECKING:
    from app.models.checklist import ChecklistInstance
    from app.models.guest import Guest, GuestGroup
    from app.models.media import EventCamera, MediaAsset
    from app.models.notification import NotificationTemplate, ReminderSchedule
    from app.models.org import EventStaffAssignment, Organization
    from app.models.payment import Payment
    from app.models.travel import GuestTrip
    from app.models.vendor import VendorBooking
    from app.models.venue import EventVenue, RoomAllocation, Venue


class Client(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """The paying customer — a couple or a family. Logs into a read-only dashboard.

    Clients see booking and payment *summaries* for their own weddings and
    nothing about any other client. They never see negotiation notes.
    """

    __tablename__ = "client"
    __table_args__ = (UniqueConstraint("organization_id", "email", name="uq_client_org_email"),)

    display_name: Mapped[str] = mapped_column(String(200), nullable=False)
    primary_contact_name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    alternate_phone: Mapped[str | None] = mapped_column(String(24))
    password_hash: Mapped[str | None] = mapped_column(String(255))
    address: Mapped[str | None] = mapped_column(String(500))
    preferred_language: Mapped[str] = mapped_column(String(8), default="en", nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    organization: Mapped[Organization] = relationship(back_populates="clients")
    events: Mapped[list[Event]] = relationship(back_populates="client")


class Event(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """One wedding project.

    This is the tenancy pivot for the entire platform: guests, trips, pickups,
    room allocations, vendor bookings, payments, checklists, media — all carry
    ``event_id`` and are filtered by it before any other predicate.
    """

    __tablename__ = "event"
    __table_args__ = (UniqueConstraint("organization_id", "code", name="uq_event_org_code"),)

    client_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("client.id", ondelete="RESTRICT"), nullable=False, index=True
    )

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    #: Short human handle used on printed material and in WhatsApp templates.
    code: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    bride_name: Mapped[str | None] = mapped_column(String(120))
    groom_name: Mapped[str | None] = mapped_column(String(120))
    hashtag: Mapped[str | None] = mapped_column(String(80))

    status: Mapped[EventStatus] = mapped_column(
        enum_type(EventStatus, "event_status"), nullable=False, default=EventStatus.PLANNING
    )
    start_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    #: The date RSVP reminder cadence counts back from — usually the main ceremony.
    rsvp_anchor_date: Mapped[date | None] = mapped_column(Date)
    primary_city: Mapped[str | None] = mapped_column(String(120))
    timezone: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)
    default_language: Mapped[str] = mapped_column(String(8), default="en", nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)

    expected_guest_count: Mapped[int | None] = mapped_column(Integer)
    #: Hospitality desk number printed on guest-facing messages.
    hospitality_contact_phone: Mapped[str | None] = mapped_column(String(24))
    notes: Mapped[str | None] = mapped_column(Text)
    settings: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    organization: Mapped[Organization] = relationship(back_populates="events")
    client: Mapped[Client] = relationship(back_populates="events")

    functions: Mapped[list[EventFunction]] = relationship(
        back_populates="event", cascade="all, delete-orphan", order_by="EventFunction.starts_at"
    )
    custom_fields: Mapped[list[EventCustomField]] = relationship(
        back_populates="event", cascade="all, delete-orphan", order_by="EventCustomField.position"
    )
    guest_groups: Mapped[list[GuestGroup]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    guests: Mapped[list[Guest]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    trips: Mapped[list[GuestTrip]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    staff_assignments: Mapped[list[EventStaffAssignment]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    venues: Mapped[list[EventVenue]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    room_allocations: Mapped[list[RoomAllocation]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    notification_templates: Mapped[list[NotificationTemplate]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    reminder_schedules: Mapped[list[ReminderSchedule]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    vendor_bookings: Mapped[list[VendorBooking]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    payments: Mapped[list[Payment]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    checklist_instances: Mapped[list[ChecklistInstance]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    media_assets: Mapped[list[MediaAsset]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )
    cameras: Mapped[list[EventCamera]] = relationship(
        back_populates="event", cascade="all, delete-orphan"
    )


class EventFunction(Base, UUIDMixin, TimestampMixin):
    """A ceremony within the wedding — sangeet, haldi, pheras, reception, mehndi…

    Deliberately a *table*, not an enum: every family names and orders their
    functions differently, and RSVP is tracked per function, so the set has to
    be editable per event without a migration.
    """

    __tablename__ = "event_function"
    __table_args__ = (
        UniqueConstraint("event_id", "slug", name="uq_event_function_event_slug"),
    )

    event_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(60), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    sequence: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    function_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    call_time: Mapped[time | None] = mapped_column(Time)

    venue_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("venue.id", ondelete="SET NULL"), index=True
    )
    venue_note: Mapped[str | None] = mapped_column(String(300))
    dress_code: Mapped[str | None] = mapped_column(String(200))
    theme: Mapped[str | None] = mapped_column(String(200))

    #: Whether guests are asked to RSVP for this function specifically.
    rsvp_required: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    #: Hidden functions (e.g. family-only rituals) are excluded from guest portal.
    is_guest_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    expected_pax: Mapped[int | None] = mapped_column(Integer)

    event: Mapped[Event] = relationship(back_populates="functions")
    venue: Mapped[Venue | None] = relationship()


class EventCustomField(Base, UUIDMixin, TimestampMixin):
    """Per-event extra guest attributes.

    The travel-list columns in ``guest``/``guest_trip`` cover what every client
    sends. Anything a particular family adds ("gotra", "table number",
    "sangeet performance item") is declared here and stored in
    ``guest_custom_value`` — no migration, and the Excel importer picks up
    unknown columns as custom fields automatically.
    """

    __tablename__ = "event_custom_field"
    __table_args__ = (UniqueConstraint("event_id", "key", name="uq_event_custom_field_event_key"),)

    event_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event.id", ondelete="CASCADE"), nullable=False, index=True
    )
    key: Mapped[str] = mapped_column(String(80), nullable=False)
    label: Mapped[str] = mapped_column(String(160), nullable=False)
    field_type: Mapped[CustomFieldType] = mapped_column(
        enum_type(CustomFieldType, "custom_field_type"), nullable=False, default=CustomFieldType.TEXT
    )
    #: Choices for single/multi choice fields.
    options: Mapped[list[str] | None] = mapped_column(JSONVariant)
    is_required: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Whether the guest may see/edit it in their portal.
    guest_visible: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    guest_editable: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    #: Original spreadsheet header this field was discovered from, if imported.
    source_column: Mapped[str | None] = mapped_column(String(160))

    event: Mapped[Event] = relationship(back_populates="custom_fields")
