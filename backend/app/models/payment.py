"""Payments and the double-entry-ish ledger (Phase 2 schema, live now).

Visibility rule, enforced in the router layer and covered by tests:
``super_admin``/``vendor_manager``/``coordinator`` see everything; ``client``
sees only summary aggregates for their own weddings; ``guest`` tokens can reach
none of it, at any URL.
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
    Numeric,
    String,
    Text,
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
from app.models.enums import PaymentDirection, PaymentMethod, PaymentStatus

if TYPE_CHECKING:
    from app.models.event import Event
    from app.models.files import FileAsset
    from app.models.org import StaffUser
    from app.models.vendor import VendorBooking
    from app.models.venue import EventVenue


class Payment(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A single scheduled or settled money movement for a wedding.

    A payment attaches to exactly one of: a vendor booking, an event venue, or
    the event itself (the company's own fee). That's a soft rule enforced in the
    service layer rather than a CHECK constraint, because reconciliation
    sometimes needs an orphan row before it is classified.
    """

    __tablename__ = "payment"
    __table_args__ = (
        Index("ix_payment_event_status", "event_id", "status"),
        Index("ix_payment_event_due", "event_id", "due_date"),
    )

    vendor_booking_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_booking.id", ondelete="CASCADE"), index=True
    )
    event_venue_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_venue.id", ondelete="CASCADE"), index=True
    )
    milestone_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_payment_milestone.id", ondelete="SET NULL")
    )

    direction: Mapped[PaymentDirection] = mapped_column(
        enum_type(PaymentDirection, "payment_direction"),
        nullable=False,
        default=PaymentDirection.OUTGOING,
    )
    status: Mapped[PaymentStatus] = mapped_column(
        enum_type(PaymentStatus, "payment_status"), nullable=False, default=PaymentStatus.SCHEDULED
    )
    label: Mapped[str] = mapped_column(String(200), nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(14, 2), nullable=False)
    paid_amount: Mapped[float] = mapped_column(Numeric(14, 2), default=0, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)
    tax_amount: Mapped[float | None] = mapped_column(Numeric(14, 2))

    due_date: Mapped[date | None] = mapped_column(Date, index=True)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    method: Mapped[PaymentMethod | None] = mapped_column(enum_type(PaymentMethod, "payment_method"))
    transaction_reference: Mapped[str | None] = mapped_column(String(120))
    receipt_file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )
    invoice_file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )
    invoice_number: Mapped[str | None] = mapped_column(String(80))

    recorded_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    approved_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    #: Whether this line appears on the client dashboard at all.
    client_visible: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    internal_notes: Mapped[str | None] = mapped_column(Text)
    notes: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    event: Mapped[Event] = relationship(back_populates="payments")
    vendor_booking: Mapped[VendorBooking | None] = relationship(back_populates="payments")
    event_venue: Mapped[EventVenue | None] = relationship(back_populates="payments")
    recorded_by: Mapped[StaffUser | None] = relationship(foreign_keys=[recorded_by_staff_id])
    ledger_entries: Mapped[list[LedgerEntry]] = relationship(
        back_populates="payment", cascade="all, delete-orphan"
    )
    receipt_file: Mapped[FileAsset | None] = relationship(foreign_keys=[receipt_file_id])

    @property
    def balance(self) -> float:
        return float(self.amount) - float(self.paid_amount or 0)


class LedgerEntry(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Append-only movement log per wedding.

    Rows are never updated or deleted — a correction is a new opposite entry.
    That property is what makes the client-facing "what's paid / what's pending"
    number defensible months later.
    """

    __tablename__ = "ledger_entry"
    __table_args__ = (Index("ix_ledger_entry_event_occurred", "event_id", "occurred_at"),)

    payment_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("payment.id", ondelete="CASCADE"), index=True
    )
    #: "vendor_advance" | "vendor_balance" | "venue_payment" | "client_receipt"
    #: | "refund" | "adjustment"
    entry_type: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    direction: Mapped[PaymentDirection] = mapped_column(
        enum_type(PaymentDirection, "ledger_direction"), nullable=False
    )
    amount: Mapped[float] = mapped_column(Numeric(14, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    counterparty: Mapped[str | None] = mapped_column(String(200))
    recorded_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    #: Set when this entry reverses another one.
    reverses_entry_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("ledger_entry.id", ondelete="SET NULL")
    )
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    payment: Mapped[Payment | None] = relationship(back_populates="ledger_entries")
