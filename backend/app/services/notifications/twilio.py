"""Twilio adapter — global, and the easiest sandbox to test against.

Notes that shaped this adapter:

* Auth is HTTP Basic with ``account_sid`` / ``auth_token``.
* Addresses are prefixed: ``whatsapp:+919876543210``.
* Sends are form-encoded to ``/Accounts/{sid}/Messages.json``.
* Twilio's own status callbacks post form data (not JSON), with
  ``MessageSid`` + ``MessageStatus``; inbound messages post ``From``/``Body``.
  The webhook router hands both JSON and form bodies to the adapter as a dict,
  so the parsing below works for either.
* Per-message cost in India is materially higher than the local BSPs, which is
  why this is the sandbox/fallback rather than the default.
"""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

import httpx

from app.config import settings
from app.logging_config import get_logger
from app.models.enums import MessageStatus
from app.services.notifications.base import (
    DeliveryStatusUpdate,
    InboundMessage,
    NotificationProvider,
    OutboundMessage,
    SendResult,
)

logger = get_logger(__name__)

_STATUS_MAP: dict[str, MessageStatus] = {
    "queued": MessageStatus.QUEUED,
    "accepted": MessageStatus.QUEUED,
    "scheduled": MessageStatus.QUEUED,
    "sending": MessageStatus.SENT,
    "sent": MessageStatus.SENT,
    "delivered": MessageStatus.DELIVERED,
    "read": MessageStatus.READ,
    "failed": MessageStatus.FAILED,
    "undelivered": MessageStatus.FAILED,
    "canceled": MessageStatus.FAILED,
}


class TwilioProvider(NotificationProvider):
    name = "twilio"

    def __init__(self, client: httpx.AsyncClient | None = None) -> None:
        self._client = client
        self._base_url = settings.twilio_base_url.rstrip("/")

    @property
    def client(self) -> httpx.AsyncClient:
        if self._client is None:
            self._client = httpx.AsyncClient(
                base_url=self._base_url,
                timeout=httpx.Timeout(15.0, connect=5.0),
                auth=(settings.twilio_account_sid, settings.twilio_auth_token),
            )
        return self._client

    async def send(self, message: OutboundMessage) -> SendResult:
        if not settings.twilio_account_sid or not settings.twilio_auth_token:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="config.missing",
                error_message="TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN are not configured",
            )

        form: dict[str, str] = {
            "From": settings.twilio_whatsapp_from,
            "To": f"whatsapp:{message.to_phone}",
            "Body": message.body,
        }
        if message.template_name:
            # Twilio content templates: ContentSid + positional variables.
            form["ContentSid"] = message.template_name
            if message.variables:
                import json

                form["ContentVariables"] = json.dumps(
                    {str(i + 1): v for i, v in enumerate(message.variables)}
                )

        try:
            response = await self.client.post(
                f"/Accounts/{settings.twilio_account_sid}/Messages.json", data=form
            )
        except httpx.HTTPError as exc:
            logger.warning("notifications.twilio.transport_error", error=str(exc))
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="transport_error",
                error_message=str(exc),
            )

        body = _safe_json(response)
        if response.status_code >= 400:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                raw_status=str(response.status_code),
                error_code=str(body.get("code") or response.status_code),
                error_message=str(body.get("message") or response.text)[:500],
                raw_response=body,
            )

        raw_status = str(body.get("status") or "queued").lower()
        return SendResult(
            provider=self.name,
            status=_STATUS_MAP.get(raw_status, MessageStatus.SENT),
            provider_message_id=str(body.get("sid") or "") or None,
            raw_status=raw_status,
            raw_response=body,
        )

    def parse_status_webhook(self, payload: dict[str, Any]) -> list[DeliveryStatusUpdate]:
        provider_id = payload.get("MessageSid") or payload.get("SmsSid")
        raw_status = str(payload.get("MessageStatus") or payload.get("SmsStatus") or "").lower()
        status = _STATUS_MAP.get(raw_status)
        if not provider_id or status is None:
            return []
        return [
            DeliveryStatusUpdate(
                provider_message_id=str(provider_id),
                status=status,
                raw_status=raw_status,
                occurred_at=datetime.now(UTC),
                error_code=str(payload.get("ErrorCode") or "") or None,
                error_message=str(payload.get("ErrorMessage") or "") or None,
            )
        ]

    def parse_inbound_webhook(self, payload: dict[str, Any]) -> list[InboundMessage]:
        sender = payload.get("From")
        if not sender:
            return []
        return [
            InboundMessage(
                from_phone=str(sender).replace("whatsapp:", ""),
                text=payload.get("Body"),
                button_payload=payload.get("ButtonPayload") or payload.get("ButtonText"),
                provider_message_id=str(payload.get("MessageSid") or "") or None,
                received_at=datetime.now(UTC),
                context_message_id=str(payload.get("OriginalRepliedMessageSid") or "") or None,
                raw=payload,
            )
        ]

    async def fetch_status(self, provider_message_id: str) -> DeliveryStatusUpdate | None:
        if not settings.twilio_account_sid:
            return None
        try:
            response = await self.client.get(
                f"/Accounts/{settings.twilio_account_sid}/Messages/{provider_message_id}.json"
            )
        except httpx.HTTPError:
            return None
        if response.status_code >= 400:
            return None
        body = _safe_json(response)
        raw_status = str(body.get("status") or "").lower()
        status = _STATUS_MAP.get(raw_status)
        if status is None:
            return None
        return DeliveryStatusUpdate(
            provider_message_id=provider_message_id,
            status=status,
            raw_status=raw_status,
            occurred_at=datetime.now(UTC),
        )

    async def close(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None


def _safe_json(response: httpx.Response) -> dict[str, Any]:
    try:
        data = response.json()
    except ValueError:
        return {"raw": response.text[:1000]}
    return data if isinstance(data, dict) else {"raw": data}
