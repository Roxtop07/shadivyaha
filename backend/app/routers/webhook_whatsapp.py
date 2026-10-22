"""WhatsApp Webhook Handler for Meta Cloud API & Third-party providers.

Inbound replies change RSVPs, so every POST must prove it came from the
provider before it is parsed:

* Meta Cloud API signs the raw body with the app secret
  (``X-Hub-Signature-256: sha256=<hex hmac>``).
* Interakt / Gupshup / Twilio (and mock) are configured with the webhook URL
  ``…/api/v1/whatsapp/webhook?token=<NOTIFICATION_WEBHOOK_TOKEN>``.
"""

from __future__ import annotations

import hashlib
import hmac
import json
from typing import Any
from fastapi import APIRouter, HTTPException, Query, Request, Response, status
from app.config import settings
from app.deps import DbSession
from app.logging_config import get_logger
from app.security import constant_time_equals
from app.services.notifications.automation import process_inbound_guest_whatsapp
from app.services.notifications.dispatch import apply_status_update
from app.services.notifications.registry import get_provider

logger = get_logger(__name__)

router = APIRouter(prefix="/api/v1/whatsapp/webhook", tags=["whatsapp_webhook"])

_META_PROVIDERS = {"cloud_api", "meta"}


def verify_webhook_request(raw_body: bytes, signature: str | None, token: str | None) -> bool:
    """True if the request provably came from the configured provider."""
    if settings.whatsapp_provider in _META_PROVIDERS and settings.whatsapp_app_secret:
        expected = "sha256=" + hmac.new(
            settings.whatsapp_app_secret.encode("utf-8"), raw_body, hashlib.sha256
        ).hexdigest()
        return constant_time_equals(signature or "", expected)
    return constant_time_equals(token or "", settings.notification_webhook_token)


@router.get("")
async def verify_meta_webhook(
    mode: str | None = Query(None, alias="hub.mode"),
    token: str | None = Query(None, alias="hub.verify_token"),
    challenge: str | None = Query(None, alias="hub.challenge"),
):
    """Meta WhatsApp Cloud API Webhook Verification Challenge."""
    if mode == "subscribe" and constant_time_equals(
        token or "", settings.whatsapp_webhook_verify_token
    ):
        logger.info("whatsapp.webhook.verified")
        return Response(content=challenge, media_type="text/plain")

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Verification token mismatch")


@router.post("")
async def receive_meta_webhook(
    request: Request,
    db: DbSession,
    token: str | None = Query(None),
) -> dict[str, Any]:
    """Receive live delivery receipts and guest replies from Meta WhatsApp Cloud API."""
    raw_body = await request.body()
    if not verify_webhook_request(raw_body, request.headers.get("x-hub-signature-256"), token):
        logger.warning("whatsapp.webhook.bad_signature")
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid signature")

    try:
        payload = json.loads(raw_body)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid JSON") from exc
    provider = get_provider()

    # Guest replies. A retried webhook carries the same message id: handle it once.
    inbound_messages = provider.parse_inbound_webhook(payload)
    for in_msg in inbound_messages:
        if in_msg.text or in_msg.button_payload:
            content = in_msg.button_payload or in_msg.text or ""
            await process_inbound_guest_whatsapp(
                db,
                in_msg.from_phone,
                content,
                provider_message_id=in_msg.provider_message_id,
                context_message_id=in_msg.context_message_id,
            )

    # Delivery receipts: sent -> delivered -> read, or failed with Meta's reason.
    status_updates = provider.parse_status_webhook(payload)
    for update in status_updates:
        row = await apply_status_update(db, update)
        logger.info(
            "whatsapp.delivery_status",
            msg_id=update.provider_message_id,
            status=update.status.value,
            matched=row is not None,
        )
    if status_updates:
        await db.commit()

    return {"status": "success", "processed_inbound": len(inbound_messages), "processed_status": len(status_updates)}
