"""Mock provider — the default in development and the one the tests run against.

It does not talk to the network. It records every message in an in-process
outbox, mints plausible provider ids, and can *simulate* the callbacks a real
provider would make, so the whole RSVP round trip (send → delivered → read →
guest replies "yes" → RSVP row updated) is exercisable without a WhatsApp
account or Meta business verification.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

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


@dataclass(slots=True)
class SentRecord:
    provider_message_id: str
    message: OutboundMessage
    sent_at: datetime = field(default_factory=lambda: datetime.now(UTC))


class MockWhatsAppProvider(NotificationProvider):
    """In-memory provider with a readable outbox.

    ``outbox`` is a class attribute so tests and the dev ``/api/v1/admin/…/outbox``
    view can inspect what "went out" across requests within one process.
    """

    name = "mock"
    outbox: list[SentRecord] = []

    #: Numbers that always fail, so failure handling is testable.
    fail_for_phones: set[str] = set()

    async def send(self, message: OutboundMessage) -> SendResult:
        if message.to_phone in self.fail_for_phones:
            return SendResult(
                provider=self.name,
                status=MessageStatus.FAILED,
                raw_status="mock_rejected",
                error_code="mock.rejected",
                error_message="Mock provider configured to fail for this number",
            )

        provider_message_id = f"mock-{uuid.uuid4().hex[:20]}"
        self.outbox.append(SentRecord(provider_message_id=provider_message_id, message=message))
        logger.info(
            "notifications.mock.sent",
            to=message.to_phone,
            purpose=message.purpose.value,
            provider_message_id=provider_message_id,
            body_preview=(message.body or "")[:120],
        )
        return SendResult(
            provider=self.name,
            status=MessageStatus.SENT,
            provider_message_id=provider_message_id,
            raw_status="sent",
            raw_response={"mock": True, "id": provider_message_id},
        )

    def parse_status_webhook(self, payload: dict[str, Any]) -> list[DeliveryStatusUpdate]:
        """Accepts the shape this provider's ``simulate_status`` produces."""
        updates: list[DeliveryStatusUpdate] = []
        for item in payload.get("statuses", []):
            raw = str(item.get("status", "")).lower()
            status = _STATUS_MAP.get(raw)
            if status is None or not item.get("id"):
                continue
            updates.append(
                DeliveryStatusUpdate(
                    provider_message_id=str(item["id"]),
                    status=status,
                    raw_status=raw,
                    occurred_at=_parse_ts(item.get("timestamp")),
                    error_code=item.get("error_code"),
                    error_message=item.get("error_message"),
                )
            )
        return updates

    def parse_inbound_webhook(self, payload: dict[str, Any]) -> list[InboundMessage]:
        inbound: list[InboundMessage] = []
        for item in payload.get("messages", []):
            phone = item.get("from") or item.get("from_phone")
            if not phone:
                continue
            inbound.append(
                InboundMessage(
                    from_phone=_as_e164(str(phone)),
                    text=item.get("text"),
                    button_payload=item.get("button_payload"),
                    provider_message_id=item.get("id"),
                    received_at=_parse_ts(item.get("timestamp")) or datetime.now(UTC),
                    context_message_id=item.get("context_id"),
                    raw=item,
                )
            )
        return inbound

    async def fetch_status(self, provider_message_id: str) -> DeliveryStatusUpdate | None:
        known = any(r.provider_message_id == provider_message_id for r in self.outbox)
        if not known:
            return None
        return DeliveryStatusUpdate(
            provider_message_id=provider_message_id,
            status=MessageStatus.DELIVERED,
            raw_status="delivered",
            occurred_at=datetime.now(UTC),
        )

    # -- test/dev helpers ---------------------------------------------------

    @classmethod
    def reset(cls) -> None:
        cls.outbox = []
        cls.fail_for_phones = set()

    @classmethod
    def last_for(cls, phone: str) -> SentRecord | None:
        for record in reversed(cls.outbox):
            if record.message.to_phone == phone:
                return record
        return None

    @classmethod
    def simulate_status(cls, provider_message_id: str, status: str) -> dict[str, Any]:
        """Build the webhook body this provider would post for a status change."""
        return {
            "statuses": [
                {
                    "id": provider_message_id,
                    "status": status,
                    "timestamp": datetime.now(UTC).isoformat(),
                }
            ]
        }

    @classmethod
    def simulate_inbound(
        cls, from_phone: str, text: str, *, button_payload: str | None = None
    ) -> dict[str, Any]:
        """Build the webhook body for a guest replying."""
        return {
            "messages": [
                {
                    "id": f"mock-in-{uuid.uuid4().hex[:16]}",
                    "from": from_phone,
                    "text": text,
                    "button_payload": button_payload,
                    "timestamp": datetime.now(UTC).isoformat(),
                }
            ]
        }


_STATUS_MAP: dict[str, MessageStatus] = {
    "queued": MessageStatus.QUEUED,
    "sent": MessageStatus.SENT,
    "delivered": MessageStatus.DELIVERED,
    "read": MessageStatus.READ,
    "failed": MessageStatus.FAILED,
    "undelivered": MessageStatus.FAILED,
}


def _parse_ts(value: Any) -> datetime | None:
    if not value:
        return None
    if isinstance(value, datetime):
        return value
    text = str(value)
    if text.isdigit():
        return datetime.fromtimestamp(int(text), tz=UTC)
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)


def _as_e164(phone: str) -> str:
    return phone if phone.startswith("+") else f"+{phone}"
