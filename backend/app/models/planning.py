"""Wedding planning records: tasks, meeting minutes and procurement items."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, Text, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, EventScopedMixin, JSONVariant, TimestampMixin, UUIDMixin, enum_type
from app.models.enums import ProcurementStatus, TaskPriority, TaskStatus

if TYPE_CHECKING:
    from app.models.event import EventFunction
    from app.models.org import StaffUser
    from app.models.vendor import VendorBooking


class WeddingDepartment(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A team working on one wedding (Decor, Catering, Photo...), with a head and members."""

    __tablename__ = "wedding_department"
    __table_args__ = (UniqueConstraint("event_id", "name", name="uq_wedding_department_name"),)

    name: Mapped[str] = mapped_column(String(80), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    head_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL"), index=True
    )

    head: Mapped[StaffUser | None] = relationship(foreign_keys=[head_staff_id])
    members: Mapped[list[DepartmentMember]] = relationship(
        back_populates="department", cascade="all, delete-orphan"
    )


class DepartmentMember(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "department_member"
    __table_args__ = (UniqueConstraint("department_id", "staff_user_id", name="uq_department_member"),)

    department_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("wedding_department.id", ondelete="CASCADE"), nullable=False, index=True
    )
    staff_user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="CASCADE"), nullable=False, index=True
    )

    department: Mapped[WeddingDepartment] = relationship(back_populates="members")
    staff: Mapped[StaffUser] = relationship()


class Task(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A piece of wedding work with an owner and a deadline."""

    __tablename__ = "task"

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    #: Hospitality, Travel, Decor, Catering, Photo & Video, Entertainment, Vendors, ...
    department: Mapped[str | None] = mapped_column(String(60), index=True)
    #: The wedding department that owns the task; its members see it.
    department_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("wedding_department.id", ondelete="SET NULL"), index=True
    )
    status: Mapped[TaskStatus] = mapped_column(
        enum_type(TaskStatus, "task_status"), nullable=False, default=TaskStatus.TODO
    )
    priority: Mapped[TaskPriority] = mapped_column(
        enum_type(TaskPriority, "task_priority"), nullable=False, default=TaskPriority.NORMAL
    )
    due_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    #: The ceremony this work is for, so it shows under it on the timeline.
    function_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_function.id", ondelete="SET NULL"), index=True
    )
    assignee_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL"), index=True
    )
    #: For someone without a login (a vendor's site lead, a family member).
    assignee_name: Mapped[str | None] = mapped_column(String(160))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )

    function: Mapped[EventFunction | None] = relationship()
    assignee: Mapped[StaffUser | None] = relationship(foreign_keys=[assignee_staff_id])


class MeetingMinute(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """What was decided at a planning meeting, exportable for the family."""

    __tablename__ = "meeting_minute"

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    held_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    attendees: Mapped[list[str] | None] = mapped_column(JSONVariant)
    agenda: Mapped[str | None] = mapped_column(Text)
    decisions: Mapped[str] = mapped_column(Text, nullable=False)
    action_items: Mapped[str | None] = mapped_column(Text)
    recorded_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )

    recorded_by: Mapped[StaffUser | None] = relationship()


class ProcurementItem(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Something bought through a booked vendor: item, quantity, cost, status."""

    __tablename__ = "procurement_item"

    booking_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_booking.id", ondelete="CASCADE"), nullable=False, index=True
    )
    item_name: Mapped[str] = mapped_column(String(200), nullable=False)
    quantity: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False, default=1)
    unit: Mapped[str | None] = mapped_column(String(40))
    unit_cost: Mapped[float | None] = mapped_column(Numeric(14, 2))
    status: Mapped[ProcurementStatus] = mapped_column(
        enum_type(ProcurementStatus, "procurement_status"), nullable=False, default=ProcurementStatus.REQUESTED
    )
    needed_by: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str | None] = mapped_column(Text)

    booking: Mapped[VendorBooking] = relationship()
