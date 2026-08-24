"""Interakt adapter (https://www.interakt.shop) — India.

Interakt is a WhatsApp Business Solution Provider reselling Meta's Cloud API.
Notes that shaped this adapter:

* Auth is ``Authorization: Basic <api key>`` — the key is already base64 as
  issued in their dashboard, so it is sent verbatim rather than re-encoded.
* Sends are template-first: ``POST /message/`` with ``template.name`` plus
  positional ``bodyValues``. Free-form text only works inside the 24-hour
  customer-service window, which an RSVP blast is not, so ``template_name`` is
  effectively required in production.
* Phone numbers are split into ``countryCode`` + ``phoneNumber``.
* Webhooks post one event per body with a ``type`` discriminator.

Credentials live in config; nothing here is hardcoded.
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
    "sent": MessageStatus.SENT,
    "delivered": MessageStatus.DELIVERED,
    "read": MessageStatus.READ,
    "failed": MessageStatus.FAILED,
}


class InteraktProvider(NotificationProvider):
    name = "interakt"

    def __init__(self, client: httpx.AsyncClient | None = None) -> None:
        self._client = client
        self._base_url = settings.interakt_base_url.rstrip("/")

    @property
    def client(self) -> httpx.AsyncClient:
        if self._client is None:
            self._client = httpx.AsyncClient(
                base_url=self._base_url,
                timeout=httpx.Timeout(15.0, connect=5.0),
                headers={
                    "Authorization": f"Basic {settings.interakt_api_key}",
                    "Content-Type": "application/json",
                },
            )
        return self._client

    async def send(self, message: OutboundMessage) -> SendResult:
        if not settings.interakt_api_key:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="config.missing_api_key",
                error_message="INTERAKT_API_KEY is not configured",
            )

        country_code, national = _split_phone(message.to_phone)
        payload: dict[str, Any] = {
            "countryCode": country_code,
            "phoneNumber": national,
            "callbackData": str(message.client_reference or ""),
            "type": "Template" if message.template_name else "Text",
        }
        if message.template_name:
            payload["template"] = {
                "name": message.template_name,
                "languageCode": message.language,
                "bodyValues": message.variables,
            }
        else:
            payload["data"] = {"message": message.body}

        try:
            response = await self.client.post("/message/", json=payload)
        except httpx.HTTPError as exc:
            logger.warning("notifications.interakt.transport_error", error=str(exc))
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="transport_error",
                error_message=str(exc),
            )

        body = _safe_json(response)
        if response.status_code >= 400 or body.get("result") is False:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                raw_status=str(response.status_code),
                error_code=str(body.get("code") or response.status_code),
                error_message=str(body.get("message") or response.text)[:500],
                raw_response=body,
            )

        return SendResult(
            provider=self.name,
            status=MessageStatus.SENT,
            provider_message_id=str(body.get("id") or body.get("messageId") or "") or None,
            raw_status="sent",
            raw_response=body,
        )

    def parse_status_webhook(self, payload: dict[str, Any]) -> list[DeliveryStatusUpdate]:
        event_type = str(payload.get("type") or "")
        if event_type not in {"message_api_sent", "message_status_update"}:
            return []
        data = payload.get("data") or {}
        message = data.get("message") or data
        provider_id = message.get("id") or message.get("message_id")
        raw_status = str(message.get("message_status") or message.get("status") or "").lower()
        status = _STATUS_MAP.get(raw_status)
        if not provider_id or status is None:
            return []
        return [
            DeliveryStatusUpdate(
                provider_message_id=str(provider_id),
                status=status,
                raw_status=raw_status,
                occurred_at=_parse_ts(message.get("received_at_utc") or payload.get("timestamp")),
                error_code=str(message.get("error_code") or "") or None,
                error_message=str(message.get("error_message") or "") or None,
                client_reference=_uuid_or_none(message.get("callback_data")),
            )
        ]

    def parse_inbound_webhook(self, payload: dict[str, Any]) -> list[InboundMessage]:
        if str(payload.get("type") or "") != "message_received":
            return []
        data = payload.get("data") or {}
        customer = data.get("customer") or {}
        message = data.get("message") or {}
        phone = (
            f"+{customer.get('country_code', '').lstrip('+')}"
            f"{customer.get('phone_number', '')}"
        )
        if phone == "+":
            return []
        return [
            InboundMessage(
                from_phone=phone,
                text=message.get("message"),
                button_payload=(message.get("button") or {}).get("payload")
                if isinstance(message.get("button"), dict)
                else None,
                provider_message_id=str(message.get("id") or "") or None,
                received_at=_parse_ts(message.get("received_at_utc")) or datetime.now(UTC),
                context_message_id=str(message.get("context_id") or "") or None,
                raw=payload,
            )
        ]

    async def close(self) -> None:
        if self._client is not None:
            await self._client.aclose()
            self._client = None


def _split_phone(e164: str) -> tuple[str, str]:
    """Split ``+919876543210`` into ``("91", "9876543210")``.

    India is the overwhelming majority case, so it is matched first; otherwise a
    conservative 1-3 digit split is applied.
    """
    digits = e164.lstrip("+")
    for cc_len in (2, 1, 3):
        if len(digits) > cc_len + 6:
            if cc_len == 2 and digits.startswith("91"):
                return "91", digits[2:]
    if digits.startswith("1") and len(digits) == 11:
        return "1", digits[1:]
    return digits[:2], digits[2:]


def _safe_json(response: httpx.Response) -> dict[str, Any]:
    try:
        data = response.json()
    except ValueError:
        return {"raw": response.text[:1000]}
    return data if isinstance(data, dict) else {"raw": data}


def _parse_ts(value: Any) -> datetime | None:
    if not value:
        return None
    text = str(value)
    if text.isdigit():
        return datetime.fromtimestamp(int(text), tz=UTC)
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)


def _uuid_or_none(value: Any):
    import uuid as _uuid

    if not value:
        return None
    try:
        return _uuid.UUID(str(value))
    except ValueError:
        return None
