"""Provider registry — the only place a concrete adapter is named.

``WHATSAPP_PROVIDER`` selects the implementation at runtime. Adding a provider
means writing one adapter and adding one line to ``_PROVIDERS``; no business
logic changes.
"""

from __future__ import annotations

from app.config import settings
from app.logging_config import get_logger
from app.services.notifications.base import NotificationProvider
from app.services.notifications.cloud_api import MetaCloudApiProvider
from app.services.notifications.gupshup import GupshupProvider
from app.services.notifications.interakt import InteraktProvider
from app.services.notifications.mock import MockWhatsAppProvider
from app.services.notifications.twilio import TwilioProvider

logger = get_logger(__name__)

_PROVIDERS: dict[str, type[NotificationProvider]] = {
    "mock": MockWhatsAppProvider,
    "cloud_api": MetaCloudApiProvider,
    "meta": MetaCloudApiProvider,
    "interakt": InteraktProvider,
    "gupshup": GupshupProvider,
    "twilio": TwilioProvider,
}

_instance: NotificationProvider | None = None
_instance_name: str | None = None


def get_provider(name: str | None = None) -> NotificationProvider:
    """Return the configured provider, memoised per process.

    Passing ``name`` bypasses config — used by the webhook router, which must
    parse a callback with the adapter that produced it even if the default has
    since been switched.
    """
    global _instance, _instance_name

    resolved = (name or settings.whatsapp_provider).lower()
    provider_cls = _PROVIDERS.get(resolved)
    if provider_cls is None:
        raise ValueError(
            f"Unknown notification provider {resolved!r}. "
            f"Available: {', '.join(sorted(_PROVIDERS))}"
        )

    if name is not None and name.lower() != (_instance_name or ""):
        return provider_cls()

    if _instance is None or _instance_name != resolved:
        _instance = provider_cls()
        _instance_name = resolved
        logger.info("notifications.provider_selected", provider=resolved)

    return _instance


def available_providers() -> list[str]:
    return sorted(_PROVIDERS)


async def shutdown_provider() -> None:
    global _instance, _instance_name
    if _instance is not None:
        await _instance.close()
    _instance = None
    _instance_name = None


def reset_provider_cache() -> None:
    """Test hook: drop the memoised instance so config changes take effect."""
    global _instance, _instance_name
    _instance = None
    _instance_name = None
