"""Admin notification audit log endpoints."""

from __future__ import annotations

import uuid
from fastapi import APIRouter, Query
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import DbSession
from app.models.notification import NotificationMessage
from app.schemas.notification import NotificationMessageOut

router = APIRouter(prefix="/api/v1/admin/events/{event_id}/notifications", tags=["admin_notifications"])

@router.get("", response_model=list[NotificationMessageOut])
async def list_notifications(
    event_id: uuid.UUID,
    db: DbSession,
    search: str | None = None,
) -> list[NotificationMessageOut]:
    """List WhatsApp delivery audit log."""
    stmt = (
        select(NotificationMessage)
        .options(selectinload(NotificationMessage.guest))
        .where(NotificationMessage.event_id == event_id)
        .order_by(NotificationMessage.created_at.desc())
    )
    messages = (await db.execute(stmt)).scalars().all()

    result: list[NotificationMessageOut] = []
    for m in messages:
        if search:
            q = search.lower()
            guest_name = m.guest.full_name.lower() if m.guest else ""
            phone = m.to_phone or ""
            if q not in guest_name and q not in phone and q not in (m.body or "").lower():
                continue

        out = NotificationMessageOut.model_validate(m)
        out.guest_name = m.guest.full_name if m.guest else "Guest"
        out.template_name = "wedding_notification_v2"
        result.append(out)

    return result
