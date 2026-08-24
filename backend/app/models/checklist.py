"""Reusable, versioned checklists.

Two very different workflows share this machinery:

* **Pickup SOP** (Phase 1) — a short ordered list of actions ticked on a phone.
  Instantiated per *pickup* into ``pickup_checklist_item`` (see
  ``app/models/travel.py``) because the per-tick shape is "who + when", and the
  ops board reads it thousands of times a day.
* **Hotel negotiation** (Phase 2) — ~60 questions asked of a property while
  negotiating. Instantiated per *venue-event pair* into ``checklist_instance`` +
  ``checklist_response``, where each response carries
  ``question / response / terms_and_conditions / authorized_by / status``.

Templates are **versioned**: editing a live template creates a new version
rather than mutating the one already answered on twelve weddings, so an old
venue record still reads exactly as it was agreed.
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
from app.models.enums import (
    ChecklistItemType,
    ChecklistKind,
    ChecklistResponseStatus,
)

if TYPE_CHECKING:
    from app.models.event import Event
    from app.models.files import FileAsset
    from app.models.org import Organization, StaffUser
    from app.models.vendor import VendorBooking
    from app.models.venue import EventVenue


class ChecklistTemplate(Base, UUIDMixin, OrgScopedMixin, TimestampMixin):
    """A reusable questionnaire / SOP definition, versioned."""

    __tablename__ = "checklist_template"
    __table_args__ = (
        UniqueConstraint("organization_id", "slug", "version", name="uq_checklist_template_version"),
        Index("ix_checklist_template_kind", "organization_id", "kind", "is_active"),
    )

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    kind: Mapped[ChecklistKind] = mapped_column(
        enum_type(ChecklistKind, "checklist_kind"), nullable=False
    )
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    #: Only one version of a slug is active at a time; instantiation picks it.
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    #: Platform-provided templates the company can copy but not delete.
    is_system: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    superseded_by_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("checklist_template.id", ondelete="SET NULL")
    )
    created_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )

    organization: Mapped[Organization] = relationship()
    items: Mapped[list[ChecklistTemplateItem]] = relationship(
        back_populates="template",
        cascade="all, delete-orphan",
        order_by="ChecklistTemplateItem.position",
    )
    instances: Mapped[list[ChecklistInstance]] = relationship(back_populates="template")


class ChecklistTemplateItem(Base, UUIDMixin, TimestampMixin):
    """One question / SOP step in a template."""

    __tablename__ = "checklist_template_item"
    __table_args__ = (
        UniqueConstraint("template_id", "code", name="uq_checklist_template_item_code"),
    )

    template_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("checklist_template.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    #: Stable machine code. Responses key off this, so labels can be reworded
    #: without orphaning historical answers.
    code: Mapped[str] = mapped_column(String(80), nullable=False)
    #: Section heading: "Inventory & Capacity", "Food & Beverage Policy",
    #: "Facilities & Services", "Event Logistics", "Commercial Terms".
    section: Mapped[str | None] = mapped_column(String(120), index=True)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    helper_text: Mapped[str | None] = mapped_column(Text)
    item_type: Mapped[ChecklistItemType] = mapped_column(
        enum_type(ChecklistItemType, "checklist_item_type"),
        nullable=False,
        default=ChecklistItemType.TEXT,
    )
    options: Mapped[list[str] | None] = mapped_column(JSONVariant)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_required: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: For SOP templates: "pre_arrival" | "at_arrival" | "post_arrival".
    stage: Mapped[str | None] = mapped_column(String(24))
    #: Whether an attachment (contract clause, photo) is expected.
    expects_attachment: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Whether the answer needs someone's name against it (venue negotiations).
    expects_authorization: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    template: Mapped[ChecklistTemplate] = relationship(back_populates="items")


class ChecklistInstance(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A template filled in for one target — a venue-event pair, a booking, or
    the event itself.

    ``template_version`` is snapshotted so the record still makes sense after
    the template moves on.
    """

    __tablename__ = "checklist_instance"
    __table_args__ = (
        Index("ix_checklist_instance_event_kind", "event_id", "kind"),
        Index("ix_checklist_instance_venue", "event_venue_id"),
    )

    template_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("checklist_template.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    template_version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    kind: Mapped[ChecklistKind] = mapped_column(
        enum_type(ChecklistKind, "checklist_instance_kind"), nullable=False
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)

    # -- exactly one target ---------------------------------------------------
    event_venue_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_venue.id", ondelete="CASCADE"), index=True
    )
    vendor_booking_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_booking.id", ondelete="CASCADE"), index=True
    )

    #: "draft" | "in_progress" | "completed" | "archived"
    state: Mapped[str] = mapped_column(String(24), default="in_progress", nullable=False)
    owner_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL"), index=True
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    notes: Mapped[str | None] = mapped_column(Text)

    event: Mapped[Event] = relationship(back_populates="checklist_instances")
    template: Mapped[ChecklistTemplate] = relationship(back_populates="instances")
    event_venue: Mapped[EventVenue | None] = relationship(back_populates="checklist_instances")
    vendor_booking: Mapped[VendorBooking | None] = relationship(
        back_populates="checklist_instances"
    )
    responses: Mapped[list[ChecklistResponse]] = relationship(
        back_populates="instance",
        cascade="all, delete-orphan",
        order_by="ChecklistResponse.position",
    )

    @property
    def progress(self) -> tuple[int, int]:
        answered = sum(
            1 for r in self.responses if r.status != ChecklistResponseStatus.PENDING
        )
        return (answered, len(self.responses))


class ChecklistResponse(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """One answered question.

    Shape asked for by the negotiation workflow:
    ``question`` / ``response`` / ``terms_and_conditions`` / ``authorized_by``
    / ``status``. Typed value columns sit alongside the free text so numbers
    (per-plate rate, room count) stay queryable and comparable across venues.
    """

    __tablename__ = "checklist_response"
    __table_args__ = (
        UniqueConstraint("instance_id", "code", name="uq_checklist_response_code"),
        Index("ix_checklist_response_status", "instance_id", "status"),
    )

    instance_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("checklist_instance.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    template_item_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("checklist_template_item.id", ondelete="SET NULL")
    )
    code: Mapped[str] = mapped_column(String(80), nullable=False)
    section: Mapped[str | None] = mapped_column(String(120), index=True)
    #: Snapshot of the question text as asked, so a template reword doesn't
    #: silently change what the venue agreed to.
    question: Mapped[str] = mapped_column(Text, nullable=False)
    item_type: Mapped[ChecklistItemType] = mapped_column(
        enum_type(ChecklistItemType, "checklist_response_item_type"),
        nullable=False,
        default=ChecklistItemType.TEXT,
    )
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    response: Mapped[str | None] = mapped_column(Text)
    value_boolean: Mapped[bool | None] = mapped_column(Boolean)
    value_number: Mapped[float | None] = mapped_column(Numeric(16, 4))
    value_date: Mapped[date | None] = mapped_column(Date)
    value_choices: Mapped[list[str] | None] = mapped_column(JSONVariant)

    terms_and_conditions: Mapped[str | None] = mapped_column(Text)
    #: Who at the venue / vendor authorised this term.
    authorized_by: Mapped[str | None] = mapped_column(String(200))
    authorized_designation: Mapped[str | None] = mapped_column(String(120))
    authorized_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    status: Mapped[ChecklistResponseStatus] = mapped_column(
        enum_type(ChecklistResponseStatus, "checklist_response_status"),
        nullable=False,
        default=ChecklistResponseStatus.PENDING,
    )
    attachment_file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )
    answered_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    answered_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    follow_up_note: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    instance: Mapped[ChecklistInstance] = relationship(back_populates="responses")
    template_item: Mapped[ChecklistTemplateItem | None] = relationship()
    answered_by: Mapped[StaffUser | None] = relationship()
    attachment: Mapped[FileAsset | None] = relationship()
