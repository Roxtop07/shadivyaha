"""Gupshup adapter (https://www.gupshup.io) — India.

Notes that shaped this adapter:

* Auth is an ``apikey`` header, not a bearer token.
* The v1 WhatsApp API is form-encoded (``application/x-www-form-urlencoded``),
  not JSON — a genuine difference from the other two providers and the reason
  this adapter exists rather than being a URL swap.
* ``channel=whatsapp``, ``source`` is the registered business number,
  ``destination`` is digits without ``+``, and ``src.name`` is the app name.
* Template sends post a stringified JSON ``message`` payload; free-form text
  uses ``{"type": "text", "text": …}``.
* Webhooks arrive as ``{"app":…, "type": "message-event"|"message", "payload": {…}}``.
"""

from __future__ import annotations

import json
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
    "enqueued": MessageStatus.QUEUED,
    "sent": MessageStatus.SENT,
    "delivered": MessageStatus.DELIVERED,
    "read": MessageStatus.READ,
    "failed": MessageStatus.FAILED,
}


class GupshupProvider(NotificationProvider):
    name = "gupshup"

    def __init__(self, client: httpx.AsyncClient | None = None) -> None:
        self._client = client
        self._base_url = settings.gupshup_base_url.rstrip("/")

    @property
    def client(self) -> httpx.AsyncClient:
        if self._client is None:
            self._client = httpx.AsyncClient(
                base_url=self._base_url,
                timeout=httpx.Timeout(15.0, connect=5.0),
                headers={
                    "apikey": settings.gupshup_api_key,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
            )
        return self._client

    async def send(self, message: OutboundMessage) -> SendResult:
        missing = [
            name
            for name, value in (
                ("GUPSHUP_API_KEY", settings.gupshup_api_key),
                ("GUPSHUP_SOURCE_NUMBER", settings.gupshup_source_number),
                ("GUPSHUP_APP_NAME", settings.gupshup_app_name),
            )
            if not value
        ]
        if missing:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="config.missing",
                error_message=f"Not configured: {', '.join(missing)}",
            )

        if message.template_name:
            body_payload: dict[str, Any] = {
                "type": "template",
                "template": {
                    "name": message.template_name,
                    "language": {"code": message.language},
                    "components": [
                        {
                            "type": "body",
                            "parameters": [
                                {"type": "text", "text": v} for v in message.variables
                            ],
                        }
                    ],
                },
            }
        else:
            body_payload = {"type": "text", "text": message.body}

        form = {
            "channel": "whatsapp",
            "source": settings.gupshup_source_number.lstrip("+"),
            "destination": message.to_phone.lstrip("+"),
            "src.name": settings.gupshup_app_name,
            "message": json.dumps(body_payload),
        }

        try:
            response = await self.client.post("/msg", data=form)
        except httpx.HTTPError as exc:
            logger.warning("notifications.gupshup.transport_error", error=str(exc))
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                error_code="transport_error",
                error_message=str(exc),
            )

        body = _safe_json(response)
        if response.status_code >= 400 or str(body.get("status", "")).lower() not in {
            "submitted",
            "success",
        }:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                raw_status=str(body.get("status") or response.status_code),
                error_code=str(body.get("code") or response.status_code),
                error_message=str(body.get("message") or response.text)[:500],
                raw_response=body,
            )

        return SendResult(
            provider=self.name,
            status=MessageStatus.SENT,
            provider_message_id=str(body.get("messageId") or "") or None,
            raw_status=str(body.get("status") or "submitted"),
            raw_response=body,
        )

    def parse_status_webhook(self, payload: dict[str, Any]) -> list[DeliveryStatusUpdate]:
        if str(payload.get("type") or "") != "message-event":
            return []
        data = payload.get("payload") or {}
        provider_id = data.get("gsId") or data.get("id")
        raw_status = str(data.get("type") or "").lower()
        status = _STATUS_MAP.get(raw_status)
        if not provider_id or status is None:
            return []
        inner = data.get("payload") or {}
        return [
            DeliveryStatusUpdate(
                provider_message_id=str(provider_id),
                status=status,
                raw_status=raw_status,
                occurred_at=_parse_ts(payload.get("timestamp")),
                error_code=str(inner.get("code") or "") or None,
                error_message=str(inner.get("reason") or "") or None,
            )
        ]

    def parse_inbound_webhook(self, payload: dict[str, Any]) -> list[InboundMessage]:
        if str(payload.get("type") or "") != "message":
            return []
        data = payload.get("payload") or {}
        inner = data.get("payload") or {}
        sender = data.get("sender") or {}
        phone = sender.get("phone") or data.get("source")
        if not phone:
            return []
        return [
            InboundMessage(
                from_phone=_as_e164(str(phone)),
                text=inner.get("text") or inner.get("title"),
                button_payload=inner.get("postbackText") or inner.get("payload"),
                provider_message_id=str(data.get("id") or "") or None,
                received_at=_parse_ts(payload.get("timestamp")) or datetime.now(UTC),
                context_message_id=str((data.get("context") or {}).get("gsId") or "") or None,
                raw=payload,
            )
        ]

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


def _parse_ts(value: Any) -> datetime | None:
    if not value:
        return None
    text = str(value)
    if text.isdigit():
        ts = int(text)
        # Gupshup sends milliseconds.
        return datetime.fromtimestamp(ts / 1000 if ts > 10_000_000_000 else ts, tz=UTC)
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)


def _as_e164(phone: str) -> str:
    return phone if phone.startswith("+") else f"+{phone}"
