"""Venues and hotels: property catalogue, room inventory, per-event contracting,
and room allocation.

Phase 1 uses ``room_allocation`` (guests must be able to see their room).
Phase 2 turns on the ~60-point negotiation checklist, which is stored generically
in ``checklist_instance`` keyed to an ``event_venue`` — the venue-event pair.
"""

from __future__ import annotations

import uuid
from datetime import date, datetime, time
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    Time,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import (
    Base,
    EventScopedMixin,
    JSONVariant,
    OrgScopedMixin,
    TimestampMixin,
    UUIDMixin,
    enum_type,
)
from app.models.enums import RoomAllocationStatus

if TYPE_CHECKING:
    from app.models.checklist import ChecklistInstance
    from app.models.event import Event
    from app.models.guest import Guest
    from app.models.org import Organization, StaffUser
    from app.models.payment import Payment


class Venue(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """A property the company works with — hotel, resort, palace, farmhouse, lawn.

    Company-level catalogue, reused across weddings. Everything negotiated for a
    *particular* wedding lives on ``event_venue`` and its checklist instance.
    """

    __tablename__ = "venue"
    __table_args__ = (UniqueConstraint("organization_id", "slug", name="uq_venue_org_slug"),)

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    venue_type: Mapped[str | None] = mapped_column(String(60))
    city: Mapped[str | None] = mapped_column(String(120), index=True)
    state: Mapped[str | None] = mapped_column(String(120))
    country: Mapped[str] = mapped_column(String(2), default="IN", nullable=False)
    address: Mapped[str | None] = mapped_column(Text)
    latitude: Mapped[float | None] = mapped_column(Numeric(9, 6))
    longitude: Mapped[float | None] = mapped_column(Numeric(9, 6))
    google_maps_url: Mapped[str | None] = mapped_column(String(500))

    contact_name: Mapped[str | None] = mapped_column(String(160))
    contact_designation: Mapped[str | None] = mapped_column(String(120))
    contact_phone: Mapped[str | None] = mapped_column(String(24))
    contact_email: Mapped[str | None] = mapped_column(String(255))

    # -- capacity headlines (details go in the negotiation checklist) --------
    total_rooms: Mapped[int | None] = mapped_column(Integer)
    banquet_capacity: Mapped[int | None] = mapped_column(Integer)
    lawn_capacity: Mapped[int | None] = mapped_column(Integer)
    parking_capacity: Mapped[int | None] = mapped_column(Integer)
    distance_from_airport_km: Mapped[float | None] = mapped_column(Numeric(6, 2))
    distance_from_station_km: Mapped[float | None] = mapped_column(Numeric(6, 2))

    star_rating: Mapped[int | None] = mapped_column(Integer)
    is_preferred: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    amenities: Mapped[list[str] | None] = mapped_column(JSONVariant)
    notes: Mapped[str | None] = mapped_column(Text)

    organization: Mapped[Organization] = relationship()
    rooms: Mapped[list[VenueRoom]] = relationship(
        back_populates="venue", cascade="all, delete-orphan"
    )
    event_links: Mapped[list[EventVenue]] = relationship(
        back_populates="venue", cascade="all, delete-orphan"
    )


class VenueRoom(Base, UUIDMixin, TimestampMixin):
    """A physical room (or room type instance) at a venue."""

    __tablename__ = "venue_room"
    __table_args__ = (UniqueConstraint("venue_id", "room_number", name="uq_venue_room_number"),)

    venue_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("venue.id", ondelete="CASCADE"), nullable=False, index=True
    )
    room_number: Mapped[str] = mapped_column(String(24), nullable=False)
    room_type: Mapped[str | None] = mapped_column(String(80))
    floor: Mapped[str | None] = mapped_column(String(24))
    building: Mapped[str | None] = mapped_column(String(80))
    max_occupancy: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    bed_configuration: Mapped[str | None] = mapped_column(String(80))
    has_extra_bed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_accessible: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_smoking: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)

    venue: Mapped[Venue] = relationship(back_populates="rooms")
    allocations: Mapped[list[RoomAllocation]] = relationship(back_populates="room")


class EventVenue(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A venue contracted for one wedding, with that wedding's terms.

    The negotiation checklist instance hangs off this row: same hotel, different
    wedding, different negotiated terms — and both records survive.
    """

    __tablename__ = "event_venue"
    __table_args__ = (UniqueConstraint("event_id", "venue_id", name="uq_event_venue"),)

    venue_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("venue.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    #: "primary" | "accommodation" | "ceremony" | "backup"
    role: Mapped[str] = mapped_column(String(40), default="primary", nullable=False)
    check_in_date: Mapped[date | None] = mapped_column(Date)
    check_out_date: Mapped[date | None] = mapped_column(Date)
    standard_check_in_time: Mapped[time | None] = mapped_column(Time)
    standard_check_out_time: Mapped[time | None] = mapped_column(Time)

    rooms_blocked: Mapped[int | None] = mapped_column(Integer)
    rooms_confirmed: Mapped[int | None] = mapped_column(Integer)
    #: Phase 2 financials. Guest tokens can never reach a serializer with these.
    negotiated_room_rate: Mapped[float | None] = mapped_column(Numeric(12, 2))
    per_plate_rate: Mapped[float | None] = mapped_column(Numeric(12, 2))
    outside_catering_allowed: Mapped[bool | None] = mapped_column(Boolean)
    outside_catering_royalty: Mapped[float | None] = mapped_column(Numeric(12, 2))
    total_contract_value: Mapped[float | None] = mapped_column(Numeric(14, 2))
    currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)
    cancellation_policy: Mapped[str | None] = mapped_column(Text)
    billing_instructions: Mapped[str | None] = mapped_column(Text)
    complimentary_inclusions: Mapped[str | None] = mapped_column(Text)

    contract_file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )
    negotiated_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    notes: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    event: Mapped[Event] = relationship(back_populates="venues")
    venue: Mapped[Venue] = relationship(back_populates="event_links")
    negotiated_by: Mapped[StaffUser | None] = relationship()
    checklist_instances: Mapped[list[ChecklistInstance]] = relationship(
        back_populates="event_venue", cascade="all, delete-orphan"
    )
    payments: Mapped[list[Payment]] = relationship(back_populates="event_venue")


class RoomAllocation(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Which guest is in which room, for this wedding.

    Phase 1 feature: the guest portal shows this once ``status`` reaches
    ``assigned``. Held-but-unassigned rows are invisible to guests.
    """

    __tablename__ = "room_allocation"
    __table_args__ = (
        Index("ix_room_allocation_event_status", "event_id", "status"),
        Index("ix_room_allocation_guest", "event_id", "guest_id"),
    )

    event_venue_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("event_venue.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    room_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("venue_room.id", ondelete="SET NULL"), index=True
    )
    #: Free-text room label for venues whose inventory isn't loaded yet.
    room_label: Mapped[str | None] = mapped_column(String(60))
    guest_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), index=True
    )
    guest_group_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest_group.id", ondelete="SET NULL"), index=True
    )

    status: Mapped[RoomAllocationStatus] = mapped_column(
        enum_type(RoomAllocationStatus, "room_allocation_status"),
        nullable=False,
        default=RoomAllocationStatus.HELD,
    )
    check_in_date: Mapped[date | None] = mapped_column(Date, index=True)
    check_out_date: Mapped[date | None] = mapped_column(Date)
    occupancy: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    extra_bed_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    checked_in_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    checked_out_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    assigned_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    #: Set when the guest has been told their room (portal or WhatsApp).
    notified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    special_requests: Mapped[str | None] = mapped_column(Text)
    notes: Mapped[str | None] = mapped_column(Text)

    event: Mapped[Event] = relationship(back_populates="room_allocations")
    event_venue: Mapped[EventVenue] = relationship()
    room: Mapped[VenueRoom | None] = relationship(back_populates="allocations")
    guest: Mapped[Guest | None] = relationship(back_populates="room_allocations")
    assigned_by: Mapped[StaffUser | None] = relationship()

    @property
    def is_guest_visible(self) -> bool:
        return self.status in {
            RoomAllocationStatus.ASSIGNED,
            RoomAllocationStatus.CHECKED_IN,
            RoomAllocationStatus.CHECKED_OUT,
        }
