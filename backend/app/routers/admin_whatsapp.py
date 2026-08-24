"""Admin WhatsApp Automation & Manual Dispatch Router."""

from __future__ import annotations

import uuid
from typing import Any
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import select
from app.deps import DbSession
from app.models.enums import NotificationPurpose
from app.models.guest import Guest
from app.services.notifications.automation import (
    trigger_bulk_rsvp_reminders,
    trigger_room_allocation_alert,
    trigger_pickup_driver_alert,
    send_automated_whatsapp_message,
    process_inbound_guest_whatsapp,
    build_whatsapp_direct_link,
)

router = APIRouter(prefix="/api/v1/admin/events/{event_id}/whatsapp", tags=["admin_whatsapp"])


class SendDirectWhatsAppRequest(BaseModel):
    guest_id: str
    message: str
    purpose: NotificationPurpose = NotificationPurpose.CUSTOM


class SimulateGuestReplyRequest(BaseModel):
    from_phone: str
    text: str


@router.post("/trigger-rsvp-reminders")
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


@router.post("/trigger-room-alert/{guest_id}")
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


@router.post("/trigger-pickup-alert/{guest_id}")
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


@router.post("/send-to-guest")
async def api_send_direct_to_guest(
    event_id: uuid.UUID,
    body: SendDirectWhatsAppRequest,
    db: DbSession,
) -> dict[str, Any]:
    """Dispatch a custom WhatsApp message to a specific guest."""
    g_uuid = uuid.UUID(body.guest_id)
    guest = (await db.execute(select(Guest).where(Guest.id == g_uuid))).scalar_one_or_none()
    if not guest:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Guest not found")

    return await send_automated_whatsapp_message(
        db,
        event_id=event_id,
        guest=guest,
        purpose=body.purpose,
        body=body.message,
    )


@router.post("/simulate-guest-reply")
async def api_simulate_guest_reply(
    event_id: uuid.UUID,
    body: SimulateGuestReplyRequest,
    db: DbSession,
) -> dict[str, Any]:
    """Simulate a live WhatsApp message from a guest (e.g. 'YES, 4 of us are coming!') and watch auto-RSVP execute."""
    return await process_inbound_guest_whatsapp(db, body.from_phone, body.text)
