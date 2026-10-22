"""Travel coordination: trips (legs), drivers, vehicles, pickups, and the
per-pickup SOP checklist.

The SOP checklist
-----------------
The client's "Travel Terms" document is a fixed sequence of things the pickup
executive must do:

  1. Reach an hour early
  2. Cross-check with guest phone number
  3. Buy platform ticket, carry placard
  4. Connect with driver, open door, put on car sticker
  5. Confirm vehicle cleanliness
  6. Check traffic, drive slow
  7. Inform hospitality team on arrival

Those steps are **rows**, not free text: ``pickup_checklist_item`` is
instantiated per pickup from a ``checklist_template`` of kind ``pickup_sop``, so
each tick records *when* it happened and *which staff member* did it. Editing
the SOP is a template edit, not a migration.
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
    OrgScopedMixin,
    TimestampMixin,
    UUIDMixin,
    enum_type,
)
from app.models.enums import DriveArrangement, PickupStatus, TransportMode, TripDirection

if TYPE_CHECKING:
    from app.models.checklist import ChecklistTemplate, ChecklistTemplateItem
    from app.models.event import Event
    from app.models.guest import Guest
    from app.models.org import Organization, StaffUser
    from app.models.vendor import Vendor


class GuestTrip(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """One travel leg for one guest entry — arrival, departure or intercity.

    Carries the travel-list columns: date of arrival, arrival time, mode of
    transport, travelling from, self-drive/chauffeur.
    """

    __tablename__ = "guest_trip"
    __table_args__ = (
        Index("ix_guest_trip_event_date", "event_id", "travel_date"),
        Index("ix_guest_trip_event_dir_date", "event_id", "direction", "travel_date"),
    )

    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    direction: Mapped[TripDirection] = mapped_column(
        enum_type(TripDirection, "trip_direction"), nullable=False, default=TripDirection.ARRIVAL
    )

    # -- "Date of Arrival" / "Arrival Time" ---------------------------------
    travel_date: Mapped[date | None] = mapped_column(Date, index=True)
    #: Full timestamp when known; ``travel_date`` stays authoritative for the
    #: board so a trip with an unknown time still shows up on the right day.
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    #: Free text for the messy real-world cases: "late night", "approx 2 pm".
    scheduled_time_text: Mapped[str | None] = mapped_column(String(60))
    actual_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    # -- "Mode of Transport" / "Travelling From" ----------------------------
    mode: Mapped[TransportMode] = mapped_column(
        enum_type(TransportMode, "transport_mode"), nullable=False, default=TransportMode.OTHER
    )
    mode_detail: Mapped[str | None] = mapped_column(String(120))
    origin_city: Mapped[str | None] = mapped_column(String(120), index=True)
    destination_city: Mapped[str | None] = mapped_column(String(120))
    #: Airport / station / terminal the pickup happens at.
    arrival_point: Mapped[str | None] = mapped_column(String(200))
    carrier: Mapped[str | None] = mapped_column(String(120))
    #: Flight number, train number/name, bus service.
    service_number: Mapped[str | None] = mapped_column(String(60))
    terminal: Mapped[str | None] = mapped_column(String(60))
    pnr: Mapped[str | None] = mapped_column(String(60))

    # -- "Self-drive / Chauffeur" -------------------------------------------
    drive_arrangement: Mapped[DriveArrangement] = mapped_column(
        enum_type(DriveArrangement, "drive_arrangement"),
        nullable=False,
        default=DriveArrangement.COMPANY_PICKUP,
    )
    pax_travelling: Mapped[int | None] = mapped_column(Integer)
    luggage_count: Mapped[int | None] = mapped_column(Integer)
    luggage_details: Mapped[str | None] = mapped_column(Text)
    special_requirements: Mapped[str | None] = mapped_column(Text)
    notes: Mapped[str | None] = mapped_column(Text)

    #: True once the guest (not an admin) supplied or confirmed this leg.
    self_reported: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_confirmed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    event: Mapped[Event] = relationship(back_populates="trips")
    guest: Mapped[Guest] = relationship(back_populates="trips", foreign_keys=[guest_id])
    pickups: Mapped[list[Pickup]] = relationship(
        back_populates="trip", cascade="all, delete-orphan"
    )


class Driver(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """A driver available to the company — in-house or supplied by a vendor."""

    __tablename__ = "driver"

    full_name: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    alternate_phone: Mapped[str | None] = mapped_column(String(24))
    licence_number: Mapped[str | None] = mapped_column(String(60))
    languages: Mapped[list[str] | None] = mapped_column(JSONVariant)
    #: Set when the driver comes from a transport vendor rather than in-house.
    vendor_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor.id", ondelete="SET NULL"), index=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)

    organization: Mapped[Organization] = relationship()
    vendor: Mapped[Vendor | None] = relationship()
    vehicles: Mapped[list[Vehicle]] = relationship(back_populates="default_driver")


class Vehicle(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """A vehicle in the transport pool."""

    __tablename__ = "vehicle"
    __table_args__ = (
        UniqueConstraint(
            "organization_id", "registration_number", name="uq_vehicle_org_registration"
        ),
    )

    registration_number: Mapped[str] = mapped_column(String(24), nullable=False, index=True)
    make_model: Mapped[str | None] = mapped_column(String(120))
    vehicle_class: Mapped[str | None] = mapped_column(String(60))
    seat_capacity: Mapped[int] = mapped_column(Integer, default=4, nullable=False)
    luggage_capacity: Mapped[int | None] = mapped_column(Integer)
    has_ac: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    wheelchair_accessible: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Roof luggage carrier fitted (extra bags for big families).
    has_luggage_carrier: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    default_driver_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("driver.id", ondelete="SET NULL"), index=True
    )
    vendor_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor.id", ondelete="SET NULL"), index=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    organization: Mapped[Organization] = relationship()
    default_driver: Mapped[Driver | None] = relationship(back_populates="vehicles")


class Pickup(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A ground-transport assignment executed against one trip.

    The board reads: who's arriving today/tomorrow, is a pickup assigned, which
    driver, is the car sticker printed, was cleanliness confirmed. The three
    boolean projections at the bottom are written through from the SOP
    checklist in the same transaction as the tick — the checklist item is the
    source of truth (it also holds *who* and *when*); these columns exist so the
    ops board can filter thousands of pickups without a join.
    """

    __tablename__ = "pickup"
    __table_args__ = (
        Index("ix_pickup_event_status", "event_id", "status"),
        Index("ix_pickup_event_scheduled", "event_id", "scheduled_for"),
    )

    trip_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("guest_trip.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )

    status: Mapped[PickupStatus] = mapped_column(
        enum_type(PickupStatus, "pickup_status"), nullable=False, default=PickupStatus.UNASSIGNED
    )
    #: When the executive must be at the pickup point (usually trip time − 1h).
    scheduled_for: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    pickup_point: Mapped[str | None] = mapped_column(String(200))
    drop_point: Mapped[str | None] = mapped_column(String(200))
    #: Hotel the guest is dropped at, when already allocated.
    drop_venue_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("venue.id", ondelete="SET NULL")
    )

    driver_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("driver.id", ondelete="SET NULL"), index=True
    )
    vehicle_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vehicle.id", ondelete="SET NULL"), index=True
    )
    #: Snapshot at assignment time — drivers get swapped on the day and the
    #: record of who actually collected the guest must survive that.
    driver_name_snapshot: Mapped[str | None] = mapped_column(String(160))
    driver_phone_snapshot: Mapped[str | None] = mapped_column(String(24))
    vehicle_registration_snapshot: Mapped[str | None] = mapped_column(String(24))

    #: Staff member on the ground (the "pickup executive").
    assigned_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL"), index=True
    )
    assigned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    placard_text: Mapped[str | None] = mapped_column(String(200))

    # -- SOP projections (see class docstring) -------------------------------
    car_sticker_printed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    vehicle_cleanliness_confirmed: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    guest_phone_cross_checked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    guest_met_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    dropped_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    hospitality_informed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    checklist_completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    notes: Mapped[str | None] = mapped_column(Text)
    #: Set on delay/no-show so the hospitality desk sees the exception first.
    exception_note: Mapped[str | None] = mapped_column(Text)

    event: Mapped[Event] = relationship()
    trip: Mapped[GuestTrip] = relationship(back_populates="pickups")
    guest: Mapped[Guest] = relationship()
    driver: Mapped[Driver | None] = relationship()
    vehicle: Mapped[Vehicle | None] = relationship()
    assigned_staff: Mapped[StaffUser | None] = relationship()
    checklist_items: Mapped[list[PickupChecklistItem]] = relationship(
        back_populates="pickup",
        cascade="all, delete-orphan",
        order_by="PickupChecklistItem.position",
    )

    @property
    def checklist_progress(self) -> tuple[int, int]:
        required = [i for i in self.checklist_items if i.is_required]
        return (sum(1 for i in required if i.completed_at is not None), len(required))


class PickupChecklistItem(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """One SOP step on one pickup, tickable from a phone.

    Records the completing staff member and the timestamp, which is the whole
    point — "sticker was on the car" is worth nothing without "confirmed by
    Ramesh at 09:12".
    """

    __tablename__ = "pickup_checklist_item"
    __table_args__ = (
        UniqueConstraint("pickup_id", "code", name="uq_pickup_checklist_item_code"),
        Index("ix_pickup_checklist_item_pending", "pickup_id", "completed_at"),
    )

    pickup_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("pickup.id", ondelete="CASCADE"), nullable=False, index=True
    )
    #: Stable machine code, e.g. "reach_one_hour_early". Survives label edits.
    code: Mapped[str] = mapped_column(String(80), nullable=False)
    label: Mapped[str] = mapped_column(String(300), nullable=False)
    helper_text: Mapped[str | None] = mapped_column(Text)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_required: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    #: Steps that must happen before the guest is met vs. after.
    stage: Mapped[str] = mapped_column(String(24), default="pre_arrival", nullable=False)

    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    #: Optional evidence — photo of the sticker on the car, platform ticket.
    attachment_file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )
    note: Mapped[str | None] = mapped_column(Text)
    #: Which template item this came from, so SOP versions stay traceable.
    template_item_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("checklist_template_item.id", ondelete="SET NULL")
    )

    pickup: Mapped[Pickup] = relationship(back_populates="checklist_items")
    completed_by: Mapped[StaffUser | None] = relationship()
    template_item: Mapped[ChecklistTemplateItem | None] = relationship()

    @property
    def is_complete(self) -> bool:
        return self.completed_at is not None
