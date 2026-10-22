"""Meta WhatsApp Cloud API adapter (Official Graph API).

Sends messages via ``POST https://graph.facebook.com/v20.0/{phone_number_id}/messages``
using Bearer token auth. Handles template messages, session text messages, status
webhooks, and inbound guest replies.
"""

from __future__ import annotations

import re
from datetime import UTC, datetime
from typing import Any

import httpx

from app.config import settings
from app.logging_config import get_logger
from app.models.enums import NotificationPurpose, MessageStatus
from app.services.notifications.base import (
    DeliveryStatusUpdate,
    InboundMessage,
    NotificationProvider,
    OutboundMessage,
    SendResult,
)

logger = get_logger(__name__)

_STATUS_MAP: dict[str, MessageStatus] = {
    "sent": MessageStatus.SENT,
    "delivered": MessageStatus.DELIVERED,
    "read": MessageStatus.READ,
    "failed": MessageStatus.FAILED,
}


class MetaCloudApiProvider(NotificationProvider):
    """Adapter for official Meta WhatsApp Cloud API."""

    name = "cloud_api"

    def __init__(self) -> None:
        self._token = settings.whatsapp_cloud_api_token
        self._phone_number_id = settings.whatsapp_cloud_phone_number_id
        self._base_url = settings.whatsapp_cloud_base_url.rstrip("/")
        self._client = httpx.AsyncClient(timeout=15.0)

    async def close(self) -> None:
        await self._client.aclose()

    def _normalize_phone(self, phone: str) -> str:
        """Strip non-digits so '+91 98100 12345' becomes '919810012345'."""
        digits = re.sub(r"\D", "", phone)
        # If 10-digit Indian number without country code, prepend 91
        if len(digits) == 10:
            digits = "91" + digits
        return digits

    async def send(self, message: OutboundMessage) -> SendResult:
        """Send message via Meta Graph API."""
        to_digits = self._normalize_phone(message.to_phone)
        
        # Not configured: nothing can be sent. Say so instead of pretending.
        if not self._token or not self._phone_number_id:
            logger.warning("whatsapp.cloud_api.not_configured")
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                raw_status="not_configured",
                error_code="not_configured",
                error_message="WhatsApp Cloud API is not configured (token or phone number id missing).",
            )

        url = f"{self._base_url}/{self._phone_number_id}/messages"
        headers = {
            "Authorization": f"Bearer {self._token}",
            "Content-Type": "application/json",
        }

        # Build payload: template message or text message
        if message.template_name:
            components = []
            if message.variables:
                parameters = [{"type": "text", "text": v} for v in message.variables]
                components.append({"type": "body", "parameters": parameters})
            if message.purpose == NotificationPurpose.OTP and message.variables:
                # Meta authentication templates carry the code again on the
                # copy-code button; without it the send is rejected.
                components.append({
                    "type": "button",
                    "sub_type": "url",
                    "index": "0",
                    "parameters": [{"type": "text", "text": message.variables[0]}],
                })

            payload = {
                "messaging_product": "whatsapp",
                "recipient_type": "individual",
                "to": to_digits,
                "type": "template",
                "template": {
                    "name": message.template_name,
                    "language": {"code": message.language or "en"},
                    "components": components,
                },
            }
        elif message.reply_buttons:
            # WhatsApp allows three reply buttons, titles up to 20 characters.
            payload = {
                "messaging_product": "whatsapp",
                "recipient_type": "individual",
                "to": to_digits,
                "type": "interactive",
                "interactive": {
                    "type": "button",
                    "body": {"text": message.body},
                    "action": {
                        "buttons": [
                            {"type": "reply", "reply": {"id": bid, "title": title[:20]}}
                            for bid, title in message.reply_buttons[:3]
                        ]
                    },
                },
            }
        else:
            payload = {
                "messaging_product": "whatsapp",
                "recipient_type": "individual",
                "to": to_digits,
                "type": "text",
                "text": {
                    "preview_url": True,
                    "body": message.body,
                },
            }

        try:
            resp = await self._client.post(url, json=payload, headers=headers)
            body = resp.json() if resp.content else {}

            if resp.status_code in (200, 201):
                messages = body.get("messages", [])
                provider_msg_id = messages[0].get("id") if messages else None
                return SendResult(
                    provider=self.name,
                    status=MessageStatus.SENT,
                    provider_message_id=provider_msg_id,
                    raw_status="accepted",
                    raw_response=body,
                )

            # Error from Meta API
            error_data = body.get("error", {})
            error_code = str(error_data.get("code", resp.status_code))
            error_msg = error_data.get("message", resp.text)
            logger.error("whatsapp.cloud_api.send_failed", status=resp.status_code, error=error_msg)
            
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code=error_code,
                error_message=error_msg,
                raw_response=body,
            )

        except Exception as exc:
            logger.exception("whatsapp.cloud_api.request_error", exc=str(exc))
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="network_error",
                error_message=str(exc),
            )

    def parse_status_webhook(
        self, payload: dict[str, Any], headers: dict[str, str] | None = None
    ) -> list[DeliveryStatusUpdate]:
        """Parse Meta Cloud API status webhook callback."""
        updates: list[DeliveryStatusUpdate] = []
        try:
            entries = payload.get("entry", [])
            for entry in entries:
                changes = entry.get("changes", [])
                for change in changes:
                    value = change.get("value", {})
                    statuses = value.get("statuses", [])
                    for st in statuses:
                        msg_id = st.get("id")
                        raw_status = st.get("status", "").lower()
                        status = _STATUS_MAP.get(raw_status, MessageStatus.SENT)
                        
                        error_code = None
                        error_msg = None
                        if status == MessageStatus.FAILED and "errors" in st:
                            err = st["errors"][0]
                            error_code = str(err.get("code"))
                            error_msg = err.get("title") or err.get("message")

                        updates.append(
                            DeliveryStatusUpdate(
                                provider_message_id=msg_id,
                                status=status,
                                raw_status=raw_status,
                                occurred_at=datetime.now(UTC),
                                error_code=error_code,
                                error_message=error_msg,
                            )
                        )
        except Exception:
            logger.exception("whatsapp.cloud_api.parse_status_failed")

        return updates

    def parse_inbound_webhook(
        self, payload: dict[str, Any], headers: dict[str, str] | None = None
    ) -> list[InboundMessage]:
        """Parse inbound messages received from guests on WhatsApp."""
        inbound: list[InboundMessage] = []
        try:
            entries = payload.get("entry", [])
            for entry in entries:
                changes = entry.get("changes", [])
                for change in changes:
                    value = change.get("value", {})
                    messages = value.get("messages", [])
                    for m in messages:
                        from_phone = m.get("from")
                        msg_type = m.get("type")
                        text_body = None
                        button_payload = None

                        if msg_type == "text":
                            text_body = m.get("text", {}).get("body")
                        elif msg_type == "button":
                            button_payload = m.get("button", {}).get("payload")
                            text_body = m.get("button", {}).get("text")
                        elif msg_type == "interactive":
                            interactive = m.get("interactive", {})
                            if "button_reply" in interactive:
                                button_payload = interactive["button_reply"].get("id")
                                text_body = interactive["button_reply"].get("title")

                        inbound.append(
                            InboundMessage(
                                from_phone="+" + from_phone if from_phone and not from_phone.startswith("+") else from_phone,
                                text=text_body,
                                button_payload=button_payload,
                                provider_message_id=m.get("id"),
                                received_at=datetime.now(UTC),
                                context_message_id=(m.get("context") or {}).get("id"),
                            )
                        )
        except Exception:
            logger.exception("whatsapp.cloud_api.parse_inbound_failed")

        return inbound

    async def fetch_status(self, provider_message_id: str) -> DeliveryStatusUpdate | None:
        """Meta Cloud API is webhook-driven."""
        return None

    async def mark_read(self, provider_message_id: str, *, typing: bool = False) -> None:
        """Blue ticks for the guest; with ``typing``, "typing…" until our reply lands."""
        if not self._token or not self._phone_number_id or not provider_message_id:
            return
        body: dict[str, Any] = {
            "messaging_product": "whatsapp",
            "status": "read",
            "message_id": provider_message_id,
        }
        if typing:
            body["typing_indicator"] = {"type": "text"}
        try:
            resp = await self._client.post(
                f"{self._base_url}/{self._phone_number_id}/messages",
                json=body,
                headers={"Authorization": f"Bearer {self._token}"},
            )
            if resp.status_code >= 400:
                logger.info("whatsapp.cloud_api.mark_read_failed", status=resp.status_code)
        except Exception as exc:
            # Read receipts are a courtesy: never fail the webhook over one.
            logger.info("whatsapp.cloud_api.mark_read_error", exc=str(exc))
