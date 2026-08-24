"""Vendor catalogue and per-event bookings (Phase 2 schema, live now).

Taxonomy
--------
``vendor_category`` → ``vendor_subcategory`` → ``vendor``.

Both levels are **tables, not enums**. The company's current catalogue has six
categories and roughly a hundred subcategories (from "LED Wall Vendor" to
"Dwarf Clowns" to "Shoe Cobbler"), and it grows every season. Adding
"Drone Photography" must be an INSERT, never a migration. The seed script in
``app/services/seed_data.py`` loads the current taxonomy.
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
    Numeric,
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
from app.models.enums import BookingStatus

if TYPE_CHECKING:
    from app.models.checklist import ChecklistInstance
    from app.models.event import Event, EventFunction
    from app.models.files import FileAsset
    from app.models.org import Organization, StaffUser
    from app.models.payment import Payment


class VendorCategory(Base, UUIDMixin, TimestampMixin):
    """Top-level grouping, e.g. "Artists & Musicians", "Live Stations".

    ``organization_id`` is nullable: NULL rows are the platform-wide seed
    taxonomy shared by every company, non-NULL rows are one company's private
    additions.
    """

    __tablename__ = "vendor_category"
    __table_args__ = (UniqueConstraint("organization_id", "slug", name="uq_vendor_category_slug"),)

    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    subcategories: Mapped[list[VendorSubcategory]] = relationship(
        back_populates="category", cascade="all, delete-orphan", order_by="VendorSubcategory.name"
    )


class VendorSubcategory(Base, UUIDMixin, TimestampMixin):
    """Specific service line, e.g. "Sufi Band", "Valet", "Lac Bangles"."""

    __tablename__ = "vendor_subcategory"
    __table_args__ = (
        UniqueConstraint("category_id", "slug", name="uq_vendor_subcategory_slug"),
    )

    category_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("vendor_category.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    slug: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    #: Typical unit the service is quoted in: "per_event", "per_day",
    #: "per_hour", "per_plate", "per_person", "per_counter".
    default_pricing_unit: Mapped[str | None] = mapped_column(String(40))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    category: Mapped[VendorCategory] = relationship(back_populates="subcategories")
    vendors: Mapped[list[Vendor]] = relationship(back_populates="subcategory")


class Vendor(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """A supplier in the company's book. Reused across weddings."""

    __tablename__ = "vendor"
    __table_args__ = (
        UniqueConstraint("organization_id", "slug", name="uq_vendor_org_slug"),
        Index("ix_vendor_org_subcategory", "organization_id", "subcategory_id"),
    )

    subcategory_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_subcategory.id", ondelete="SET NULL"), index=True
    )
    business_name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    contact_name: Mapped[str | None] = mapped_column(String(160))
    phone: Mapped[str | None] = mapped_column(String(24), index=True)
    alternate_phone: Mapped[str | None] = mapped_column(String(24))
    email: Mapped[str | None] = mapped_column(String(255))
    whatsapp: Mapped[str | None] = mapped_column(String(24))
    website: Mapped[str | None] = mapped_column(String(300))
    city: Mapped[str | None] = mapped_column(String(120), index=True)
    address: Mapped[str | None] = mapped_column(Text)
    service_cities: Mapped[list[str] | None] = mapped_column(JSONVariant)

    gstin: Mapped[str | None] = mapped_column(String(20))
    pan: Mapped[str | None] = mapped_column(String(12))
    bank_account_name: Mapped[str | None] = mapped_column(String(160))
    bank_account_number: Mapped[str | None] = mapped_column(String(40))
    bank_ifsc: Mapped[str | None] = mapped_column(String(16))
    upi_id: Mapped[str | None] = mapped_column(String(80))

    #: Indicative rate card; the negotiated number lives on the booking.
    typical_rate_min: Mapped[float | None] = mapped_column(Numeric(14, 2))
    typical_rate_max: Mapped[float | None] = mapped_column(Numeric(14, 2))
    pricing_unit: Mapped[str | None] = mapped_column(String(40))
    currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)

    rating: Mapped[float | None] = mapped_column(Numeric(3, 2))
    is_preferred: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_blacklisted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    blacklist_reason: Mapped[str | None] = mapped_column(Text)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    tags: Mapped[list[str] | None] = mapped_column(JSONVariant)
    internal_notes: Mapped[str | None] = mapped_column(Text)

    organization: Mapped[Organization] = relationship()
    subcategory: Mapped[VendorSubcategory | None] = relationship(back_populates="vendors")
    bookings: Mapped[list[VendorBooking]] = relationship(back_populates="vendor")


class VendorBooking(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A vendor engaged for one wedding, optionally for specific functions.

    Financial columns here are **admin-and-client only**. No guest-audience token
    can reach any route that serializes this model; see ``app/routers/vendors.py``
    and the RBAC tests.
    """

    __tablename__ = "vendor_booking"
    __table_args__ = (
        Index("ix_vendor_booking_event_status", "event_id", "status"),
        Index("ix_vendor_booking_event_vendor", "event_id", "vendor_id"),
    )

    vendor_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    reference_code: Mapped[str | None] = mapped_column(String(40), index=True)
    status: Mapped[BookingStatus] = mapped_column(
        enum_type(BookingStatus, "booking_status"), nullable=False, default=BookingStatus.ENQUIRY
    )
    scope_of_work: Mapped[str | None] = mapped_column(Text)
    #: Deliverables list the client sees, e.g. ["2 photographers", "drone"].
    deliverables: Mapped[list[str] | None] = mapped_column(JSONVariant)

    quoted_amount: Mapped[float | None] = mapped_column(Numeric(14, 2))
    negotiated_amount: Mapped[float | None] = mapped_column(Numeric(14, 2))
    final_amount: Mapped[float | None] = mapped_column(Numeric(14, 2))
    tax_amount: Mapped[float | None] = mapped_column(Numeric(14, 2))
    currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)
    advance_amount: Mapped[float | None] = mapped_column(Numeric(14, 2))
    advance_paid_amount: Mapped[float] = mapped_column(
        Numeric(14, 2), default=0, nullable=False
    )
    total_paid_amount: Mapped[float] = mapped_column(Numeric(14, 2), default=0, nullable=False)

    service_start: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    service_end: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    load_in_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    load_out_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    contract_file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )
    contract_signed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    managed_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL"), index=True
    )

    #: Internal negotiation notes — deliberately excluded from the client
    #: serializer. The client sees summaries, not the haggling.
    negotiation_notes: Mapped[str | None] = mapped_column(Text)
    #: Client-safe summary line shown on the client dashboard.
    client_summary: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    event: Mapped[Event] = relationship(back_populates="vendor_bookings")
    vendor: Mapped[Vendor] = relationship(back_populates="bookings")
    managed_by: Mapped[StaffUser | None] = relationship()
    contract_file: Mapped[FileAsset | None] = relationship()
    functions: Mapped[list[VendorBookingFunction]] = relationship(
        back_populates="booking", cascade="all, delete-orphan"
    )
    payments: Mapped[list[Payment]] = relationship(back_populates="vendor_booking")
    checklist_instances: Mapped[list[ChecklistInstance]] = relationship(
        back_populates="vendor_booking", cascade="all, delete-orphan"
    )

    @property
    def balance_due(self) -> float | None:
        amount = self.final_amount or self.negotiated_amount or self.quoted_amount
        if amount is None:
            return None
        return float(amount) - float(self.total_paid_amount or 0)


class VendorBookingFunction(Base, UUIDMixin, TimestampMixin):
    """Links a booking to the specific ceremonies the vendor serves."""

    __tablename__ = "vendor_booking_function"
    __table_args__ = (
        UniqueConstraint("booking_id", "function_id", name="uq_vendor_booking_function"),
    )

    booking_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("vendor_booking.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    function_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("event_function.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    call_time: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    headcount: Mapped[int | None] = mapped_column(Integer)
    notes: Mapped[str | None] = mapped_column(Text)

    booking: Mapped[VendorBooking] = relationship(back_populates="functions")
    function: Mapped[EventFunction] = relationship()


class VendorPaymentMilestone(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Agreed payment schedule for a booking: advance, pre-event, on delivery."""

    __tablename__ = "vendor_payment_milestone"

    booking_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("vendor_booking.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    label: Mapped[str] = mapped_column(String(120), nullable=False)
    sequence: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(14, 2), nullable=False)
    percentage: Mapped[float | None] = mapped_column(Numeric(5, 2))
    due_date: Mapped[date | None] = mapped_column(Date, index=True)
    is_settled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    notes: Mapped[str | None] = mapped_column(Text)

    booking: Mapped[VendorBooking] = relationship()
