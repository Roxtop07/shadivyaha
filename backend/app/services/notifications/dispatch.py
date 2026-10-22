"""Dispatch: the DB-aware layer between business logic and the provider.

Every outbound message becomes a ``notification_message`` row *before* it hits
the wire, so a provider timeout leaves evidence rather than a silent gap. Status
callbacks and inbound replies are matched back onto that row.

This module is the only thing that calls ``get_provider()``. Routers and jobs
call the functions here.
"""

from __future__ import annotations

from app.config import settings

import uuid
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.logging_config import get_logger
from app.models.enums import (
    AuditAction,
    MessageDirection,
    MessageStatus,
    NotificationChannel,
    NotificationPurpose,
)
from app.models.event import Event, EventFunction
from app.models.guest import Guest
from app.models.notification import NotificationMessage
from app.security import AuthPrincipal
from app.services import audit
from app.services.notifications.base import (
    DeliveryStatusUpdate,
    InboundMessage,
    OutboundMessage,
)
from app.services.notifications.registry import get_provider
from app.services.notifications.render import render

logger = get_logger(__name__)


@dataclass(slots=True)
class SendOutcome:
    message: NotificationMessage
    ok: bool
    error: str | None = None


async def send_to_guest(
    db: AsyncSession,
    *,
    event: Event,
    guest: Guest,
    purpose: NotificationPurpose,
    function: EventFunction | None = None,
    extra: dict[str, str] | None = None,
    channel: NotificationChannel = NotificationChannel.WHATSAPP,
    principal: AuthPrincipal | None = None,
    reminder_schedule_id: uuid.UUID | None = None,
    fallback_body: str | None = None,
) -> SendOutcome:
    """Render, log, send, and record the result for one guest."""
    rendered = await render(
        db,
        event=event,
        purpose=purpose,
        guest=guest,
        function=function,
        extra=extra,
        channel=channel,
        fallback_body=fallback_body,
    )

    row = NotificationMessage(
        event_id=event.id,
        guest_id=guest.id,
        to_phone=guest.phone,
        direction=MessageDirection.OUTBOUND,
        channel=channel,
        purpose=purpose,
        status=MessageStatus.QUEUED,
        template_id=rendered.template_id,
        function_id=function.id if function else None,
        language=rendered.language,
        body=rendered.body,
        provider=get_provider().name,
        queued_at=datetime.now(UTC),
        reminder_schedule_id=reminder_schedule_id,
        triggered_by_staff_id=(
            principal.subject_id if principal and principal.is_staff else None
        ),
    )
    db.add(row)
    await db.flush()

    outcome = await _deliver(db, row, rendered_variables=rendered.variables,
                             template_name=rendered.provider_template_name,
                             quick_replies=rendered.quick_replies,
                             footer=rendered.footer)

    await audit.record(
        db,
        action=AuditAction.NOTIFICATION_SEND,
        entity_type="notification_message",
        entity_id=row.id,
        event_id=event.id,
        principal=principal,
        actor_kind=principal.audit_actor_kind if principal else "system",
        summary=f"{purpose.value} → {guest.full_name} ({row.status.value})",
        context={"purpose": purpose.value, "provider": row.provider, "status": row.status.value},
    )
    return outcome


async def send_otp(
    db: AsyncSession,
    *,
    event: Event,
    guest_id: uuid.UUID,
    phone: str,
    code: str | None,
    purpose: NotificationPurpose = NotificationPurpose.OTP,
) -> SendOutcome | None:
    """Send a login code.

    ``code`` is ``None`` when dev echo is off *and* no provider is configured to
    receive it; in that case nothing is sent and the caller still gets the
    uniform "if this number is on the list" response.

    The code is written to ``body`` for the mock provider only — for real
    providers the code travels as a template variable, and the stored body keeps
    it out of the log by design.
    """
    guest = (await db.execute(select(Guest).where(Guest.id == guest_id))).scalar_one_or_none()
    if guest is None:
        return None

    provider = get_provider()
    is_mock = provider.name == "mock"

    rendered = await render(
        db,
        event=event,
        purpose=purpose,
        guest=guest,
        extra={"otp_code": code or "", "otp_ttl_minutes": "10"},
    )

    row = NotificationMessage(
        event_id=event.id,
        guest_id=guest.id,
        to_phone=phone,
        direction=MessageDirection.OUTBOUND,
        channel=NotificationChannel.WHATSAPP,
        purpose=purpose,
        status=MessageStatus.QUEUED,
        template_id=rendered.template_id,
        language=rendered.language,
        # Never persist the code for real providers.
        body=rendered.body if is_mock else "[login code sent]",
        provider=provider.name,
        queued_at=datetime.now(UTC),
    )
    db.add(row)
    await db.flush()

    return await _deliver(
        db,
        row,
        rendered_variables=[code or ""],
        template_name=settings.whatsapp_otp_template or rendered.provider_template_name,
        quick_replies=[],
        footer=rendered.footer,
        body_override=rendered.body,
    )


async def _deliver(
    db: AsyncSession,
    row: NotificationMessage,
    *,
    rendered_variables: list[str],
    template_name: str | None,
    quick_replies: list[str],
    footer: str | None,
    body_override: str | None = None,
) -> SendOutcome:
    """Hand one logged message to the provider and fold the result back in."""
    provider = get_provider()
    outbound = OutboundMessage(
        to_phone=row.to_phone or "",
        body=body_override or row.body or "",
        purpose=row.purpose,
        channel=row.channel,
        language=row.language or "en",
        template_name=template_name,
        variables=rendered_variables,
        quick_replies=quick_replies,
        footer=footer,
        client_reference=row.id,
    )

    try:
        result = await provider.send(outbound)
    except Exception as exc:  # provider bug or unexpected transport failure
        logger.exception("notifications.send_failed", message_id=str(row.id))
        row.status = MessageStatus.FAILED
        row.failed_at = datetime.now(UTC)
        row.error_code = "unhandled_exception"
        row.error_message = str(exc)[:500]
        await db.flush()
        return SendOutcome(message=row, ok=False, error=str(exc))

    row.provider = result.provider
    row.provider_message_id = result.provider_message_id
    row.provider_status_raw = result.raw_status
    row.status = result.status
    row.payload = {**(row.payload or {}), "send_response": result.raw_response}

    now = datetime.now(UTC)
    if result.status is MessageStatus.FAILED:
        row.failed_at = now
        row.error_code = result.error_code
        row.error_message = result.error_message
    else:
        row.sent_at = now

    await db.flush()
    return SendOutcome(
        message=row, ok=result.ok, error=result.error_message if not result.ok else None
    )


# ---------------------------------------------------------------------------
# Inbound / status callbacks
# ---------------------------------------------------------------------------


async def apply_status_update(
    db: AsyncSession, update: DeliveryStatusUpdate
) -> NotificationMessage | None:
    """Fold a delivery receipt onto its message row.

    Statuses are monotonic: a late ``sent`` callback never downgrades a row that
    is already ``read``, which happens routinely when providers retry webhooks
    out of order.
    """
    row = await _find_message(db, update)
    if row is None:
        logger.info(
            "notifications.status_unmatched", provider_message_id=update.provider_message_id
        )
        return None

    rank = {
        MessageStatus.QUEUED: 0,
        MessageStatus.SENT: 1,
        MessageStatus.DELIVERED: 2,
        MessageStatus.READ: 3,
        MessageStatus.FAILED: 4,
        MessageStatus.RECEIVED: 4,
    }
    occurred = update.occurred_at or datetime.now(UTC)

    if rank.get(update.status, 0) >= rank.get(row.status, 0):
        row.status = update.status
    row.provider_status_raw = update.raw_status or row.provider_status_raw

    match update.status:
        case MessageStatus.SENT:
            row.sent_at = row.sent_at or occurred
        case MessageStatus.DELIVERED:
            row.delivered_at = row.delivered_at or occurred
        case MessageStatus.READ:
            row.read_at = row.read_at or occurred
            row.delivered_at = row.delivered_at or occurred
        case MessageStatus.FAILED:
            row.failed_at = row.failed_at or occurred
            row.error_code = update.error_code or row.error_code
            row.error_message = update.error_message or row.error_message

    await db.flush()
    await audit.record(
        db,
        action=AuditAction.NOTIFICATION_STATUS,
        entity_type="notification_message",
        entity_id=row.id,
        event_id=row.event_id,
        actor_kind="provider_webhook",
        actor_label=row.provider,
        summary=f"Delivery status {update.status.value}",
        context={"raw_status": update.raw_status},
    )
    return row


async def record_inbound(
    db: AsyncSession, inbound: InboundMessage, *, provider_name: str
) -> NotificationMessage | None:
    """Persist a guest's incoming message and link it to a guest where possible.

    Matching is by phone across events the number appears in. When one number is
    a guest at two concurrent weddings, the most recent outbound conversation
    wins — recorded in ``payload`` so an ambiguous match is auditable rather
    than invisible.
    """
    phone = inbound.from_phone
    guest_rows = (
        await db.execute(
            select(Guest)
            .where(Guest.phone == phone, Guest.deleted_at.is_(None))
            .order_by(Guest.created_at.desc())
        )
    ).scalars().all()

    guest: Guest | None = None
    ambiguous = len(guest_rows) > 1
    if len(guest_rows) == 1:
        guest = guest_rows[0]
    elif ambiguous:
        recent = (
            await db.execute(
                select(NotificationMessage)
                .where(
                    NotificationMessage.to_phone == phone,
                    NotificationMessage.direction == MessageDirection.OUTBOUND,
                )
                .order_by(NotificationMessage.created_at.desc())
                .limit(1)
            )
        ).scalar_one_or_none()
        if recent is not None and recent.guest_id:
            guest = next((g for g in guest_rows if g.id == recent.guest_id), None)
        guest = guest or guest_rows[0]

    if guest is None:
        logger.info("notifications.inbound_unknown_number", provider=provider_name)
        return None

    row = NotificationMessage(
        event_id=guest.event_id,
        guest_id=guest.id,
        from_phone=phone,
        to_phone=None,
        direction=MessageDirection.INBOUND,
        channel=NotificationChannel.WHATSAPP,
        purpose=NotificationPurpose.CUSTOM,
        status=MessageStatus.RECEIVED,
        body=inbound.content or inbound.text,
        provider=provider_name,
        provider_message_id=inbound.provider_message_id,
        received_at=inbound.received_at or datetime.now(UTC),
        payload={"raw": _jsonable(inbound.raw), "ambiguous_phone_match": ambiguous},
    )

    if inbound.context_message_id:
        parent = (
            await db.execute(
                select(NotificationMessage).where(
                    NotificationMessage.provider_message_id == inbound.context_message_id
                )
            )
        ).scalar_one_or_none()
        if parent is not None:
            row.in_reply_to_id = parent.id
            row.function_id = parent.function_id
            row.purpose = parent.purpose

    db.add(row)
    await db.flush()
    return row


async def _find_message(
    db: AsyncSession, update: DeliveryStatusUpdate
) -> NotificationMessage | None:
    if update.provider_message_id:
        row = (
            await db.execute(
                select(NotificationMessage).where(
                    NotificationMessage.provider_message_id == update.provider_message_id
                )
            )
        ).scalar_one_or_none()
        if row is not None:
            return row
    if update.client_reference:
        return (
            await db.execute(
                select(NotificationMessage).where(
                    NotificationMessage.id == update.client_reference
                )
            )
        ).scalar_one_or_none()
    return None


def _jsonable(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(k): _jsonable(v) for k, v in value.items()}
    if isinstance(value, list | tuple):
        return [_jsonable(v) for v in value]
    if isinstance(value, int | float | str | bool) or value is None:
        return value
    return str(value)
