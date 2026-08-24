"""Append-only audit trail.

Every checklist tick, RSVP change, payment update, login, import, export and
denied access attempt lands here with an actor and a timestamp. Once Phase 2
finance goes live this table is the only thing that can answer "who changed the
advance amount on the caterer, and when" — so it is written by the service layer
on every mutation, never optional, and never updated after insert.

Actor is recorded as a *kind + id + label* triple rather than a single FK,
because the actor may be a staff user, a client, a guest, a provider webhook, or
a scheduled job — and the label survives the actor being deleted.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, ForeignKey, Index, String, Text, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base, JSONVariant, UUIDMixin, enum_type
from app.models.enums import AuditAction


class AuditLog(Base, UUIDMixin):
    __tablename__ = "audit_log"
    __table_args__ = (
        Index("ix_audit_log_event_created", "event_id", "created_at"),
        Index("ix_audit_log_entity", "entity_type", "entity_id"),
        Index("ix_audit_log_actor", "actor_kind", "actor_id"),
        Index("ix_audit_log_action", "action", "created_at"),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )

    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("organization.id", ondelete="SET NULL"), index=True
    )
    #: Nullable because logins and org-level catalogue edits aren't event-scoped.
    event_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event.id", ondelete="SET NULL"), index=True
    )

    action: Mapped[AuditAction] = mapped_column(
        enum_type(AuditAction, "audit_action"), nullable=False
    )
    #: Table name of the affected row, e.g. "pickup_checklist_item".
    entity_type: Mapped[str] = mapped_column(String(80), nullable=False)
    entity_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True))
    #: Human-readable summary rendered in the activity feed.
    summary: Mapped[str | None] = mapped_column(Text)

    #: "staff" | "client" | "guest" | "system" | "provider_webhook"
    actor_kind: Mapped[str] = mapped_column(String(24), nullable=False, default="system")
    actor_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True))
    #: Snapshot of the actor's name/email at the time of the action.
    actor_label: Mapped[str | None] = mapped_column(String(200))

    #: Field-level diff: {"field": {"from": ..., "to": ...}}. Values are
    #: redacted for sensitive fields by ``app/services/audit.py``.
    changes: Mapped[dict[str, Any] | None] = mapped_column(JSONVariant)
    context: Mapped[dict[str, Any] | None] = mapped_column(JSONVariant)

    ip_address: Mapped[str | None] = mapped_column(String(64))
    user_agent: Mapped[str | None] = mapped_column(String(300))
    request_id: Mapped[str | None] = mapped_column(String(64), index=True)
