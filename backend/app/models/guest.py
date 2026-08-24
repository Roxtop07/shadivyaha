"""Guests: groups/families, guest entries, named members, per-function RSVP,
custom field values and the OTP records backing the portal login.

Mapping to the client's "Travel List" spreadsheet
-------------------------------------------------
The spreadsheet is one row per travelling party. Those columns split across two
tables, on purpose:

======================  ==========================================
Spreadsheet column      Stored as
======================  ==========================================
Guest Name              ``guest.full_name``
Pax                     ``guest.pax``
Contact No.             ``guest.phone``
Elders/Child in group   ``guest.elders_count`` / ``guest.children_count``
Luggage details         ``guest.luggage_details``
Preferences             ``guest.preferences``
Date of Arrival         ``guest_trip.travel_date``
Arrival Time            ``guest_trip.scheduled_at``
Mode of Transport       ``guest_trip.mode``
Travelling From         ``guest_trip.origin_city``
Self-drive/Chauffeur    ``guest_trip.drive_arrangement``
======================  ==========================================

Travel columns live on ``guest_trip`` because a guest arrives *and* departs, and
frequently has more than one leg (flight to Delhi, train to Jaipur). Keeping
them on ``guest`` would force one row per leg and break RSVP counting. The
importer and exporter both speak the flat spreadsheet shape — see
``app/services/excel.py`` — and ``guest.primary_arrival_trip_id`` points at the
canonical arrival leg so ops screens need no subquery.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    Boolean,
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
    SoftDeleteMixin,
    TimestampMixin,
    UUIDMixin,
    enum_type,
)
from app.models.enums import RsvpStatus

if TYPE_CHECKING:
    from app.models.event import Event, EventCustomField, EventFunction
    from app.models.files import FileAsset
    from app.models.notification import NotificationMessage
    from app.models.travel import GuestTrip
    from app.models.venue import RoomAllocation


class GuestGroup(Base, UUIDMixin, EventScopedMixin, TimestampMixin, SoftDeleteMixin):
    """A family or party that travels, stays and is invited together.

    One group can hold several ``guest`` rows — useful when the Sharma family
    arrives on three different flights but must be roomed on the same floor and
    receive one WhatsApp thread.
    """

    __tablename__ = "guest_group"

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    #: "bride" / "groom" / "common" — free text, families use their own words.
    side: Mapped[str | None] = mapped_column(String(40))
    relationship_to_couple: Mapped[str | None] = mapped_column(String(120))
    primary_guest_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="SET NULL", use_alter=True)
    )
    is_vip: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)

    event: Mapped[Event] = relationship(back_populates="guest_groups")
    guests: Mapped[list[Guest]] = relationship(
        back_populates="group", foreign_keys="Guest.group_id"
    )
    primary_guest: Mapped[Guest | None] = relationship(
        foreign_keys=[primary_guest_id], post_update=True
    )

    @property
    def total_pax(self) -> int:
        return sum(g.pax for g in self.guests if not g.is_deleted)


class Guest(Base, UUIDMixin, EventScopedMixin, TimestampMixin, SoftDeleteMixin):
    """One entry on the guest list. ``pax`` may represent several people.

    Authentication: no password. The guest receives an OTP on ``phone`` and gets
    a ``guest``-audience token bound to this row's id and event id. That token
    can reach exactly four things — their own travel details, their own RSVP,
    their own room allocation, and the guest-visible schedule.
    """

    __tablename__ = "guest"
    __table_args__ = (
        # A phone number identifies a login, so it must be unique per wedding.
        UniqueConstraint("event_id", "phone", name="uq_guest_event_phone"),
        Index("ix_guest_event_rsvp", "event_id", "overall_rsvp_status"),
        Index("ix_guest_event_vip", "event_id", "is_vip"),
        Index("ix_guest_event_name", "event_id", "full_name"),
    )

    group_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest_group.id", ondelete="SET NULL"), index=True
    )

    # -- travel-list columns ------------------------------------------------
    full_name: Mapped[str] = mapped_column(String(200), nullable=False)
    #: Headcount this row represents ("Pax" on the spreadsheet).
    pax: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    phone: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    alternate_phone: Mapped[str | None] = mapped_column(String(24))
    email: Mapped[str | None] = mapped_column(String(255))
    #: "Elders/Child in group" — split into counts so ops can plan wheelchairs,
    #: baby cots and slower vehicles without parsing free text.
    elders_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    children_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    infants_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    luggage_details: Mapped[str | None] = mapped_column(Text)
    preferences: Mapped[str | None] = mapped_column(Text)

    # -- hospitality ---------------------------------------------------------
    salutation: Mapped[str | None] = mapped_column(String(20))
    side: Mapped[str | None] = mapped_column(String(40), index=True)
    relationship_to_couple: Mapped[str | None] = mapped_column(String(120))
    is_vip: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    vip_notes: Mapped[str | None] = mapped_column(Text)
    dietary_preference: Mapped[str | None] = mapped_column(String(120))
    accessibility_needs: Mapped[str | None] = mapped_column(Text)
    medical_notes: Mapped[str | None] = mapped_column(Text)
    city: Mapped[str | None] = mapped_column(String(120))
    country: Mapped[str] = mapped_column(String(2), default="IN", nullable=False)
    preferred_language: Mapped[str | None] = mapped_column(String(8))
    #: Set when accommodation is being arranged by the company for this guest.
    needs_accommodation: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    needs_pickup: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # -- RSVP roll-up (derived from guest_function_rsvp; kept for fast filters)
    overall_rsvp_status: Mapped[RsvpStatus] = mapped_column(
        enum_type(RsvpStatus, "rsvp_status"), nullable=False, default=RsvpStatus.PENDING
    )
    rsvp_confirmed_pax: Mapped[int | None] = mapped_column(Integer)
    rsvp_responded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    #: How the answer arrived — "whatsapp", "portal", "admin", "phone".
    rsvp_source: Mapped[str | None] = mapped_column(String(24))

    # -- portal ---------------------------------------------------------------
    portal_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    portal_invited_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    portal_last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    #: Guest confirmed their own travel details in the portal — stops ops from
    #: overwriting them with stale spreadsheet values on re-import.
    travel_self_reported_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    #: Canonical arrival leg, so the ops board can join without a subquery.
    primary_arrival_trip_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest_trip.id", ondelete="SET NULL", use_alter=True)
    )

    # -- provenance -----------------------------------------------------------
    #: Row number / sheet the guest came from, for import error reporting.
    import_batch_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), index=True)
    import_source_row: Mapped[int | None] = mapped_column(Integer)
    tags: Mapped[list[str] | None] = mapped_column(JSONVariant)
    internal_notes: Mapped[str | None] = mapped_column(Text)

    event: Mapped[Event] = relationship(back_populates="guests")
    group: Mapped[GuestGroup | None] = relationship(
        back_populates="guests", foreign_keys=[group_id]
    )
    members: Mapped[list[GuestMember]] = relationship(
        back_populates="guest", cascade="all, delete-orphan"
    )
    trips: Mapped[list[GuestTrip]] = relationship(
        back_populates="guest",
        cascade="all, delete-orphan",
        foreign_keys="GuestTrip.guest_id",
    )
    primary_arrival_trip: Mapped[GuestTrip | None] = relationship(
        foreign_keys=[primary_arrival_trip_id], post_update=True
    )
    rsvps: Mapped[list[GuestFunctionRsvp]] = relationship(
        back_populates="guest", cascade="all, delete-orphan"
    )
    custom_values: Mapped[list[GuestCustomValue]] = relationship(
        back_populates="guest", cascade="all, delete-orphan"
    )
    room_allocations: Mapped[list[RoomAllocation]] = relationship(
        back_populates="guest", cascade="all, delete-orphan"
    )
    documents: Mapped[list[FileAsset]] = relationship(
        back_populates="guest", cascade="all, delete-orphan"
    )
    messages: Mapped[list[NotificationMessage]] = relationship(back_populates="guest")


class GuestMember(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Optional named individual inside a ``pax`` entry.

    Most clients hand over "Sharma family — 4 pax" and never name the four.
    When names *are* needed (air tickets, ID collection, name cards) they go
    here without changing how the guest list is counted.
    """

    __tablename__ = "guest_member"

    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    full_name: Mapped[str] = mapped_column(String(200), nullable=False)
    age_years: Mapped[int | None] = mapped_column(Integer)
    is_child: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_elder: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    id_proof_type: Mapped[str | None] = mapped_column(String(60))
    dietary_preference: Mapped[str | None] = mapped_column(String(120))
    notes: Mapped[str | None] = mapped_column(Text)

    guest: Mapped[Guest] = relationship(back_populates="members")


class GuestFunctionRsvp(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """One guest's answer for one ceremony.

    Function-wise because guests routinely attend haldi but skip sangeet.
    ``confirmed_pax`` can differ per function — the family of six that comes to
    the reception may send two to the mehndi.
    """

    __tablename__ = "guest_function_rsvp"
    __table_args__ = (
        UniqueConstraint("guest_id", "function_id", name="uq_guest_function_rsvp"),
        Index("ix_guest_function_rsvp_fn_status", "function_id", "status"),
    )

    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    function_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("event_function.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status: Mapped[RsvpStatus] = mapped_column(
        enum_type(RsvpStatus, "rsvp_status_fn"), nullable=False, default=RsvpStatus.PENDING
    )
    confirmed_pax: Mapped[int | None] = mapped_column(Integer)
    responded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    #: "whatsapp" | "portal" | "admin" | "phone"
    source: Mapped[str | None] = mapped_column(String(24))
    #: Raw inbound text the answer was parsed from, kept for dispute resolution.
    raw_response: Mapped[str | None] = mapped_column(Text)
    note: Mapped[str | None] = mapped_column(Text)
    #: Actual attendance, ticked at the door on event day (Phase 3 check-in).
    checked_in_pax: Mapped[int | None] = mapped_column(Integer)
    checked_in_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    guest: Mapped[Guest] = relationship(back_populates="rsvps")
    function: Mapped[EventFunction] = relationship()


class GuestCustomValue(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Value for an ``event_custom_field`` on one guest."""

    __tablename__ = "guest_custom_value"
    __table_args__ = (UniqueConstraint("guest_id", "field_id", name="uq_guest_custom_value"),)

    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    field_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("event_custom_field.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    #: Typed payload: {"text": ...} / {"number": ...} / {"choices": [...]}.
    value: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    guest: Mapped[Guest] = relationship(back_populates="custom_values")
    field: Mapped[EventCustomField] = relationship()


class GuestOtp(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Hashed one-time code for guest portal login.

    The code itself is never stored — only a salted hash, so a database leak
    cannot be replayed into 300 guest accounts. Attempts are capped and the
    record is consumed on success.
    """

    __tablename__ = "guest_otp"
    __table_args__ = (Index("ix_guest_otp_phone_active", "event_id", "phone", "consumed_at"),)

    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    phone: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    code_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    attempts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    max_attempts: Mapped[int] = mapped_column(Integer, default=5, nullable=False)
    consumed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    #: Channel the code was delivered over, and the provider message id.
    delivery_channel: Mapped[str] = mapped_column(String(16), default="whatsapp", nullable=False)
    delivery_message_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True))
    requested_ip: Mapped[str | None] = mapped_column(String(64))

    guest: Mapped[Guest] = relationship()

    @property
    def is_usable(self) -> bool:
        from datetime import UTC

        return (
            self.consumed_at is None
            and self.attempts < self.max_attempts
            and self.expires_at > datetime.now(UTC)
        )
