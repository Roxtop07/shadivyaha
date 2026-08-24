"""Organization (the wedding planning company) and its internal staff."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import Boolean, DateTime, ForeignKey, String, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, JSONVariant, OrgScopedMixin, TimestampMixin, UUIDMixin, enum_type
from app.models.enums import StaffRole

if TYPE_CHECKING:
    from app.models.event import Client, Event


class Organization(Base, UUIDMixin, TimestampMixin):
    """A wedding planning company. Top of the tenancy tree.

    The platform is built so a single deployment can host several planning
    companies; every catalogue row and every wedding hangs off one of these.
    """

    __tablename__ = "organization"

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(80), nullable=False, unique=True, index=True)
    legal_name: Mapped[str | None] = mapped_column(String(200))
    gstin: Mapped[str | None] = mapped_column(String(20))
    contact_email: Mapped[str | None] = mapped_column(String(255))
    contact_phone: Mapped[str | None] = mapped_column(String(24))
    address: Mapped[str | None] = mapped_column(String(500))
    default_language: Mapped[str] = mapped_column(String(8), default="en", nullable=False)
    default_currency: Mapped[str] = mapped_column(String(3), default="INR", nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)
    settings: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    staff: Mapped[list[StaffUser]] = relationship(
        back_populates="organization", cascade="all, delete-orphan"
    )
    events: Mapped[list[Event]] = relationship(
        back_populates="organization", cascade="all, delete-orphan"
    )
    clients: Mapped[list[Client]] = relationship(
        back_populates="organization", cascade="all, delete-orphan"
    )


class StaffUser(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """Internal team member: Owner, Coordinator, Hospitality Staff, Vendor Manager.

    Staff authenticate with email + password and receive a ``staff`` audience
    token whose scopes are derived from ``role`` via ``ROLE_SCOPES``.
    """

    __tablename__ = "staff_user"
    __table_args__ = (UniqueConstraint("organization_id", "email", name="uq_staff_user_org_email"),)

    full_name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str | None] = mapped_column(String(24), index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[StaffRole] = mapped_column(
        enum_type(StaffRole, "staff_role"), nullable=False, default=StaffRole.COORDINATOR
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    failed_login_count: Mapped[int] = mapped_column(default=0, nullable=False)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    organization: Mapped[Organization] = relationship(back_populates="staff")
    event_assignments: Mapped[list[EventStaffAssignment]] = relationship(
        back_populates="staff_user", cascade="all, delete-orphan"
    )


class EventStaffAssignment(Base, UUIDMixin, TimestampMixin):
    """Which staff members are working which wedding, and in what capacity.

    Coordinators typically run several weddings concurrently; hospitality staff
    are usually assigned to one. Assignment drives the ops board's "my pickups"
    filter and scopes non-owner staff to their own weddings.
    """

    __tablename__ = "event_staff_assignment"
    __table_args__ = (
        UniqueConstraint("event_id", "staff_user_id", name="uq_event_staff_assignment"),
    )

    event_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("event.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    staff_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("staff_user.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    role_on_event: Mapped[StaffRole] = mapped_column(
        enum_type(StaffRole, "staff_role_on_event"), nullable=False
    )
    is_lead: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    notes: Mapped[str | None] = mapped_column(String(500))

    staff_user: Mapped[StaffUser] = relationship(back_populates="event_assignments")
    event: Mapped[Event] = relationship(back_populates="staff_assignments")
