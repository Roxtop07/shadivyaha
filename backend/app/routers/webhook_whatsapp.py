"""WhatsApp Webhook Handler for Meta Cloud API & Third-party providers."""

from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Header, HTTPException, Query, Request, Response, status
from app.config import settings
from app.deps import DbSession
from app.logging_config import get_logger
from app.services.notifications.automation import process_inbound_guest_whatsapp
from app.services.notifications.registry import get_provider

logger = get_logger(__name__)

router = APIRouter(prefix="/api/v1/whatsapp/webhook", tags=["whatsapp_webhook"])


@router.get("")
async def verify_meta_webhook(
    mode: str | None = Query(None, alias="hub.mode"),
    token: str | None = Query(None, alias="hub.verify_token"),
    challenge: str | None = Query(None, alias="hub.challenge"),
):
    """Meta WhatsApp Cloud API Webhook Verification Challenge."""
    if mode == "subscribe" and token == settings.whatsapp_webhook_verify_token:
        logger.info("whatsapp.webhook.verified")
        return Response(content=challenge, media_type="text/plain")

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Verification token mismatch")


@router.post("")
async def receive_meta_webhook(
    request: Request,
    db: DbSession,
) -> dict[str, Any]:
    """Receive live delivery receipts and guest replies from Meta WhatsApp Cloud API."""
    payload = await request.json()
    provider = get_provider()

    # Parse inbound messages (replies from guests)
    inbound_messages = provider.parse_inbound_webhook(payload, dict(request.headers))
    for in_msg in inbound_messages:
        if in_msg.text or in_msg.button_payload:
            content = in_msg.button_payload or in_msg.text or ""
            await process_inbound_guest_whatsapp(db, in_msg.from_phone, content)

    # Parse status callbacks (delivered, read)
    status_updates = provider.parse_status_webhook(payload, dict(request.headers))
    for update in status_updates:
        logger.info(
            "whatsapp.delivery_status",
            msg_id=update.provider_message_id,
            status=update.status.value,
        )

    return {"status": "success", "processed_inbound": len(inbound_messages), "processed_status": len(status_updates)}
