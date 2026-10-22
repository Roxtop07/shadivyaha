"""Admin WhatsApp Automation & Manual Dispatch Router."""

from __future__ import annotations

import uuid
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import select
from app.config import settings
from app.deps import (
    DbSession,
    get_event_for_principal,
    require_coordinator,
    require_hospitality,
    require_staff,
)
from app.models.enums import NotificationPurpose
from app.models.guest import Guest
from app.services.notifications.automation import (
    trigger_bulk_rsvp_reminders,
    trigger_room_allocation_alert,
    trigger_pickup_driver_alert,
    send_automated_whatsapp_message,
    build_whatsapp_direct_link,
)

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}/whatsapp",
    tags=["admin_whatsapp"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)


class SendDirectWhatsAppRequest(BaseModel):
    guest_id: str
    message: str
    purpose: NotificationPurpose = NotificationPurpose.CUSTOM


@router.post("/trigger-rsvp-reminders", dependencies=[Depends(require_hospitality)])
async def api_trigger_bulk_rsvp_reminders(
    event_id: uuid.UUID,
    db: DbSession,
    only_pending: bool = True,
) -> dict[str, Any]:
    """Trigger automated WhatsApp RSVP reminders to all pending guests."""
    try:
        return await trigger_bulk_rsvp_reminders(db, event_id, only_pending=only_pending)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/trigger-room-alert/{guest_id}", dependencies=[Depends(require_hospitality)])
async def api_trigger_room_alert(
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
    db: DbSession,
) -> dict[str, Any]:
    """Send automated WhatsApp room key & hotel confirmation to a guest."""
    try:
        return await trigger_room_allocation_alert(db, event_id, guest_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/trigger-pickup-alert/{guest_id}", dependencies=[Depends(require_hospitality)])
async def api_trigger_pickup_alert(
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
    db: DbSession,
) -> dict[str, Any]:
    """Send automated WhatsApp private chauffeur details to an arriving guest."""
    try:
        return await trigger_pickup_driver_alert(db, event_id, guest_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/send-to-guest", dependencies=[Depends(require_coordinator)])
async def api_send_direct_to_guest(
    event_id: uuid.UUID,
    body: SendDirectWhatsAppRequest,
    db: DbSession,
) -> dict[str, Any]:
    """Dispatch a custom WhatsApp message to a specific guest."""
    try:
        g_uuid = uuid.UUID(body.guest_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found") from exc
    guest = (
        await db.execute(select(Guest).where(Guest.id == g_uuid, Guest.event_id == event_id))
    ).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    return await send_automated_whatsapp_message(
        db,
        event_id=event_id,
        guest=guest,
        purpose=body.purpose,
        body=body.message,
    )


@router.get("/status")
async def whatsapp_status() -> dict[str, Any]:
    """Is WhatsApp ready to reach guests? What to enter in Meta's webhook settings?"""
    problems = settings.whatsapp_problems()
    base = settings.public_api_url.rstrip("/")
    return {
        "provider": settings.whatsapp_provider,
        "ready": not problems,
        "problems": problems,
        "webhook_url": f"{base}/api/v1/whatsapp/webhook" if base else None,
        "templates": {
            "rsvp": settings.whatsapp_rsvp_template or None,
            "room": settings.whatsapp_room_template or None,
            "pickup": settings.whatsapp_pickup_template or None,
            "language": settings.whatsapp_template_language,
        },
        "phone_number_id_set": bool(settings.whatsapp_cloud_phone_number_id),
    }
