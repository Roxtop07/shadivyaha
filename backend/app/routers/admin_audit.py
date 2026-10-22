"""Admin audit log query endpoint."""

from __future__ import annotations

import uuid
from typing import Any
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy import select
from app.deps import DbSession, require_staff, get_event_for_principal
from app.models.audit import AuditLog

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}/audit",
    tags=["admin_audit"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)

class AuditItemOut(BaseModel):
    id: str
    action: str
    entity_type: str
    entity_id: str | None = None
    summary: str | None = None
    actor_kind: str
    actor_label: str | None = None
    ip_address: str | None = None
    changes: dict[str, Any] | None = None
    created_at: str

@router.get("", response_model=list[AuditItemOut])
async def list_event_audit(
    event_id: uuid.UUID,
    db: DbSession,
    limit: int = Query(default=100, le=200),
    action: str | None = None,
) -> list[AuditItemOut]:
    """List tamper-evident audit logs for this wedding event."""
    stmt = (
        select(AuditLog)
        .where(
            (AuditLog.event_id == event_id) | (AuditLog.event_id.is_(None))
        )
        .order_by(AuditLog.created_at.desc())
        .limit(limit)
    )
    if action:
        stmt = stmt.where(AuditLog.action == action)

    logs = (await db.execute(stmt)).scalars().all()
    out = []
    for l in logs:
        action_str = l.action.value if hasattr(l.action, "value") else str(l.action)
        out.append(
            AuditItemOut(
                id=str(l.id),
                action=action_str,
                entity_type=l.entity_type,
                entity_id=str(l.entity_id) if l.entity_id else None,
                summary=l.summary,
                actor_kind=l.actor_kind,
                actor_label=l.actor_label or "Operations Staff",
                ip_address=l.ip_address,
                changes=l.changes,
                created_at=l.created_at.isoformat() if l.created_at else "",
            )
        )
    return out
