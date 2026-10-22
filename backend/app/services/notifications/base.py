"""The provider-swap boundary.

Business logic (``dispatch.py``, ``reminders.py``, the routers) only ever sees
the dataclasses and the ``NotificationProvider`` interface in this module.
Nothing above this line knows whether the message went out through Interakt,
Gupshup, Twilio or the mock — which is what makes changing WhatsApp vendor a
config edit plus one adapter class.

A provider must implement four things:

* ``send`` — put one message on the wire, return what the API said.
* ``parse_status_webhook`` — turn a delivery-receipt callback into status updates.
* ``parse_inbound_webhook`` — turn a guest's reply into inbound messages.
* ``fetch_status`` — poll one message, for deployments that can't receive webhooks.
"""

from __future__ import annotations

import uuid
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any

from app.models.enums import MessageStatus, NotificationChannel, NotificationPurpose


@dataclass(slots=True)
class OutboundMessage:
    """One message to send.

    ``template_name`` + ``variables`` exist because WhatsApp Business requires
    pre-approved templates for business-initiated messages; ``body`` is the
    rendered text used by providers that accept free-form sends, by SMS/email
    fallback, and by the notification log the admin dashboard shows.
    """

    to_phone: str
    body: str
    purpose: NotificationPurpose = NotificationPurpose.CUSTOM
    channel: NotificationChannel = NotificationChannel.WHATSAPP
    language: str = "en"
    template_name: str | None = None
    variables: list[str] = field(default_factory=list)
    quick_replies: list[str] = field(default_factory=list)
    #: Tap-to-reply buttons as (id, title) for a free-form message inside the
    #: 24-hour reply window. The id comes back on the guest's tap. Providers
    #: without interactive messages send ``body`` alone, which must still read
    #: on its own ("reply YES or NO").
    reply_buttons: list[tuple[str, str]] = field(default_factory=list)
    footer: str | None = None
    #: Our message row id, forwarded to the provider as a correlation id where
    #: the API supports it so webhooks can be matched even before we store the
    #: provider's own id.
    client_reference: uuid.UUID | None = None
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass(slots=True)
class SendResult:
    provider: str
    status: MessageStatus
    provider_message_id: str | None = None
    raw_status: str | None = None
    error_code: str | None = None
    error_message: str | None = None
    raw_response: dict[str, Any] = field(default_factory=dict)

    @property
    def ok(self) -> bool:
        return self.status is not MessageStatus.FAILED


@dataclass(slots=True)
class DeliveryStatusUpdate:
    provider_message_id: str
    status: MessageStatus
    raw_status: str | None = None
    occurred_at: datetime | None = None
    error_code: str | None = None
    error_message: str | None = None
    client_reference: uuid.UUID | None = None


@dataclass(slots=True)
class InboundMessage:
    """A guest's incoming WhatsApp message, normalised across providers."""

    from_phone: str
    text: str | None = None
    #: Payload of a tapped quick-reply button, when the provider distinguishes it.
    button_payload: str | None = None
    provider_message_id: str | None = None
    received_at: datetime | None = None
    #: Provider id of the message this replies to, when supplied.
    context_message_id: str | None = None
    raw: dict[str, Any] = field(default_factory=dict)

    @property
    def content(self) -> str:
        return (self.button_payload or self.text or "").strip()


class ProviderError(Exception):
    """Transport or API-level failure. Callers log and mark the message failed."""

    def __init__(self, message: str, *, code: str | None = None, retryable: bool = True) -> None:
        super().__init__(message)
        self.code = code
        self.retryable = retryable


class NotificationProvider(ABC):
    """Interface every WhatsApp/SMS vendor adapter implements."""

    #: Short stable identifier stored on ``notification_message.provider``.
    name: str = "abstract"

    @abstractmethod
    async def send(self, message: OutboundMessage) -> SendResult:
        """Send one message. Must not raise for provider-side rejections —
        return a failed ``SendResult`` so the log records what happened."""

    @abstractmethod
    def parse_status_webhook(self, payload: dict[str, Any]) -> list[DeliveryStatusUpdate]:
        """Extract delivery/read receipts from a provider callback body."""

    @abstractmethod
    def parse_inbound_webhook(self, payload: dict[str, Any]) -> list[InboundMessage]:
        """Extract guest replies from a provider callback body."""

    async def fetch_status(self, provider_message_id: str) -> DeliveryStatusUpdate | None:
        """Poll one message's status. Optional — return ``None`` if unsupported."""
        return None

    async def mark_read(self, provider_message_id: str, *, typing: bool = False) -> None:
        """Show the guest blue ticks (and a typing indicator). Optional, best effort."""
        return None

    async def close(self) -> None:
        """Release any HTTP client. Called on application shutdown."""
        return None
