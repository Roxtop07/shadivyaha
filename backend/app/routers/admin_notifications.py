"""Admin notification audit log endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload
from app.deps import DbSession, get_event_for_principal, require_staff
from app.models.enums import MessageStatus
from app.models.enums import NotificationPurpose
from app.models.notification import NotificationMessage
from app.schemas.notification import CreateNotificationRequest, NotificationMessageOut

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}/notifications",
    tags=["admin_notifications"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)

OTP_HIDDEN = "WhatsApp login code sent (the code is hidden for security)."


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
        # A login code is a password: staff must never be able to read one.
        body = OTP_HIDDEN if m.purpose == NotificationPurpose.OTP else m.body
        if search:
            q = search.lower()
            guest_name = m.guest.full_name.lower() if m.guest else ""
            phone = m.to_phone or ""
            if q not in guest_name and q not in phone and q not in (body or "").lower():
                continue

        out = NotificationMessageOut.model_validate(m)
        out.body = body
        out.guest_name = m.guest.full_name if m.guest else "Guest"
        out.read_at = m.read_at
        result.append(out)

    return result


@router.post("/{notification_id}/read")
async def mark_notification_read(
    event_id: uuid.UUID,
    notification_id: uuid.UUID,
    db: DbSession,
) -> dict:
    """Mark a notification message as read."""
    stmt = select(NotificationMessage).where(
        NotificationMessage.id == notification_id,
        NotificationMessage.event_id == event_id,
    )
    msg = (await db.execute(stmt)).scalar_one_or_none()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification message not found",
        )

    now = datetime.now(timezone.utc)
    msg.read_at = now
    msg.status = MessageStatus.READ
    await db.commit()
    return {"success": True, "id": str(msg.id), "read_at": now.isoformat()}


@router.post("/mark-all-read")
async def mark_all_notifications_read(
    event_id: uuid.UUID,
    db: DbSession,
) -> dict:
    """Mark all unread notifications for this wedding event as read."""
    now = datetime.now(timezone.utc)
    stmt = (
        update(NotificationMessage)
        .where(
            NotificationMessage.event_id == event_id,
            NotificationMessage.read_at.is_(None),
        )
        .values(read_at=now, status=MessageStatus.READ)
    )
    result = await db.execute(stmt)
    await db.commit()
    return {"success": True, "updated_count": result.rowcount, "read_at": now.isoformat()}


@router.post("", response_model=NotificationMessageOut, status_code=status.HTTP_201_CREATED)
async def create_notification(
    event_id: uuid.UUID,
    body: CreateNotificationRequest,
    db: DbSession,
) -> NotificationMessageOut:
    """Create and record an outbound/audit notification message in PostgreSQL."""
    now = datetime.now(timezone.utc)
    msg = NotificationMessage(
        event_id=event_id,
        guest_id=body.guest_id,
        to_phone=body.to_phone,
        channel=body.channel,
        purpose=body.purpose,
        status=MessageStatus.SENT,
        body=body.body,
        sent_at=now,
        delivered_at=now,
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)

    out = NotificationMessageOut.model_validate(msg)
    out.guest_name = "Guest"
    out.template_name = "wedding_notification_v2"
    return out

