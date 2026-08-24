"""Notification subsystem.

Import ``dispatch`` for sending, ``registry.get_provider`` only if you are
writing a webhook handler that must pick a specific adapter.
"""

from app.services.notifications import dispatch, render
from app.services.notifications.base import (
    DeliveryStatusUpdate,
    InboundMessage,
    NotificationProvider,
    OutboundMessage,
    ProviderError,
    SendResult,
)
from app.services.notifications.registry import (
    available_providers,
    get_provider,
    reset_provider_cache,
    shutdown_provider,
)

__all__ = [
    "DeliveryStatusUpdate",
    "InboundMessage",
    "NotificationProvider",
    "OutboundMessage",
    "ProviderError",
    "SendResult",
    "available_providers",
    "dispatch",
    "get_provider",
    "render",
    "reset_provider_cache",
    "shutdown_provider",
]
