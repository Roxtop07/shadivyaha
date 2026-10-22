"""Automated WhatsApp notifications and two-way guest reply engine."""

from __future__ import annotations

import re
import urllib.parse
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.logging_config import get_logger
from app.models.enums import (
    MessageDirection,
    MessageStatus,
    NotificationChannel,
    NotificationPurpose,
    RsvpStatus,
)
from app.models.event import Event
from app.models.guest import Guest, GuestFunctionRsvp
from app.models.notification import NotificationMessage
from app.models.travel import GuestTrip, Pickup
from app.models.venue import RoomAllocation, EventVenue
from app.services.notifications.base import OutboundMessage
from app.services.notifications.registry import get_provider

logger = get_logger(__name__)

#: Reply keywords, matched as whole words so "NOW" or "KNOW" never reads as "NO".
_ATTENDING_RE = re.compile(r"\b(YES|HAAN|HAN|CONFIRM(ED)?|COMING|ATTENDING|AA RAHE)\b")
_DECLINED_RE = re.compile(r"\b(NO|NAHI|NAHIN|DECLINE[D]?|CANNOT|CAN'?T|UNABLE|NOT COMING)\b")

#: Ids of the tap-to-reply RSVP buttons. A tap arrives as exactly this id.
RSVP_YES = "RSVP_YES"
RSVP_NO = "RSVP_NO"
RSVP_BUTTONS = [(RSVP_YES, "Yes, attending"), (RSVP_NO, "Can't attend")]
#: Ask an unclear replier at most this often, so questions don't get a button wall.
_PROMPT_GAP = timedelta(hours=24)


def _desk_signoff(event: Event, desk: str = "Hospitality Desk") -> str:
    phone = event.hospitality_contact_phone
    return f"— {desk} ({phone})" if phone else f"— {desk}"


def _couple(event: Event) -> str:
    if event.bride_name and event.groom_name:
        return f"{event.bride_name} & {event.groom_name}"
    return event.name


def rsvp_reminder_body(event: Event, guest: Guest) -> str:
    """The RSVP reminder text, shared by the bulk and single-guest reminders."""
    where = f" in {event.primary_city}" if event.primary_city else ""
    return (
        f"Namaste {guest.full_name} ji! 🙏\n\n"
        f"We are eagerly looking forward to celebrating the wedding of {_couple(event)} with you{where} ({event.start_date.strftime('%b %d')} - {event.end_date.strftime('%b %d, %Y')}).\n\n"
        f"Kindly confirm your ceremony attendance for your party ({guest.pax} Guests) so we can finalize hospitality and airport pickup arrangements:\n\n"
        f"🔗 Guest Portal: {settings.portal_login_url(event.code or event.id)}\n"
        f"(Or reply directly with YES to confirm or NO if unable to attend)\n\n"
        f"{_desk_signoff(event)}"
    )


def _dates(event: Event) -> str:
    return f"{event.start_date.strftime('%b %d')} - {event.end_date.strftime('%b %d, %Y')}"


async def send_rsvp_reminder(db: AsyncSession, event: Event, guest: Guest) -> dict[str, Any]:
    """One RSVP reminder: the approved template when configured, else the text."""
    return await send_automated_whatsapp_message(
        db,
        event_id=event.id,
        guest=guest,
        purpose=NotificationPurpose.RSVP_REMINDER,
        body=rsvp_reminder_body(event, guest),
        template_name=settings.whatsapp_rsvp_template or None,
        variables=[guest.full_name, _couple(event), _dates(event), settings.portal_login_url(event.code or event.id)],
    )


def build_whatsapp_direct_link(phone: str, message: str) -> str:
    """Generate a 1-click WhatsApp Web / App direct chat URL."""
    digits = re.sub(r"\D", "", phone)
    if len(digits) == 10:
        digits = "91" + digits
    encoded = urllib.parse.quote(message)
    return f"https://wa.me/{digits}?text={encoded}"


async def send_automated_whatsapp_message(
    db: AsyncSession,
    *,
    event_id: uuid.UUID,
    guest: Guest,
    purpose: NotificationPurpose,
    body: str,
    template_name: str | None = None,
    variables: list[str] | None = None,
    reply_buttons: list[tuple[str, str]] | None = None,
) -> dict[str, Any]:
    # Templates only apply to Meta Cloud API; other providers send the text.
    """Dispatch an automated WhatsApp message to a guest, log it, and return provider results."""
    provider = get_provider()

    # Pre-create notification log row
    row = NotificationMessage(
        event_id=event_id,
        guest_id=guest.id,
        to_phone=guest.phone,
        direction=MessageDirection.OUTBOUND,
        channel=NotificationChannel.WHATSAPP,
        purpose=purpose,
        status=MessageStatus.QUEUED,
        body=body,
        provider=provider.name,
    )
    db.add(row)
    await db.flush()

    used_template = template_name if settings.whatsapp_provider in {"cloud_api", "meta"} else None
    outbound = OutboundMessage(
        to_phone=guest.phone,
        body=body,
        purpose=purpose,
        template_name=used_template,
        variables=variables or [],
        reply_buttons=reply_buttons or [],
        language=settings.whatsapp_template_language,
        client_reference=row.id,
    )

    result = await provider.send(outbound)
    row.status = result.status
    row.provider_message_id = result.provider_message_id
    row.provider_status_raw = result.raw_status
    row.error_code = result.error_code
    row.error_message = result.error_message

    if result.ok:
        row.sent_at = datetime.now(UTC)
        if result.status == MessageStatus.DELIVERED:
            row.delivered_at = datetime.now(UTC)

    await db.commit()
    await db.refresh(row)

    direct_link = build_whatsapp_direct_link(guest.phone, body)

    return {
        "message_id": str(row.id),
        "status": row.status.value,
        "recipient": guest.full_name,
        "phone": guest.phone,
        "provider": provider.name,
        "error": row.error_message,
        "direct_whatsapp_url": direct_link,
        "body": body,
    }


async def trigger_bulk_rsvp_reminders(
    db: AsyncSession,
    event_id: uuid.UUID,
    only_pending: bool = True,
) -> dict[str, Any]:
    """Find all pending guests and dispatch personalized WhatsApp RSVP reminders."""
    event = (await db.execute(select(Event).where(Event.id == event_id))).scalar_one_or_none()
    if not event:
        raise ValueError("Event not found")

    stmt = select(Guest).where(Guest.event_id == event_id)
    if only_pending:
        stmt = stmt.where(
            (Guest.overall_rsvp_status == RsvpStatus.PENDING)
            | (Guest.rsvp_responded_at == None)
        )
    guests = (await db.execute(stmt)).scalars().all()

    sent_results = []
    for guest in guests:
        res = await send_rsvp_reminder(db, event, guest)
        sent_results.append(res)

    return {
        "event_id": str(event_id),
        "total_targeted": len(guests),
        # Only messages the provider accepted count as sent.
        "dispatched_count": sum(1 for r in sent_results if r["status"] != MessageStatus.FAILED.value),
        "failed_count": sum(1 for r in sent_results if r["status"] == MessageStatus.FAILED.value),
        "messages": sent_results,
    }


async def trigger_room_allocation_alert(
    db: AsyncSession,
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
) -> dict[str, Any]:
    """Send automated WhatsApp notification when a room is allocated to a guest."""
    guest = (
        await db.execute(select(Guest).where(Guest.id == guest_id, Guest.event_id == event_id))
    ).scalar_one_or_none()
    event = (await db.execute(select(Event).where(Event.id == event_id))).scalar_one_or_none()
    alloc_stmt = (
        select(RoomAllocation)
        .options(selectinload(RoomAllocation.event_venue).selectinload(EventVenue.venue))
        .where(RoomAllocation.guest_id == guest_id, RoomAllocation.event_id == event_id)
    )
    alloc = (await db.execute(alloc_stmt)).scalars().first()

    if not guest or not event:
        raise ValueError("Guest or Event not found")
    # Never tell a guest a room is confirmed when none is allocated.
    if not alloc or not alloc.room_label or not (alloc.event_venue and alloc.event_venue.venue):
        raise ValueError("No room has been allocated to this guest yet")

    check_in = alloc.check_in_date or event.start_date
    body = (
        f"Namaste {guest.full_name} ji! 🏨\n\n"
        f"Your accommodation for {_couple(event)}'s wedding is confirmed:\n\n"
        f"📍 Hotel: {alloc.event_venue.venue.name}\n"
        f"🛏️ Room: {alloc.room_label}\n"
        f"📅 Check-in: {check_in.strftime('%b %d, %Y')}\n\n"
        f"Your room keys will be ready at reception. View your itinerary: {settings.portal_login_url(event.code or event.id)}\n\n"
        f"{_desk_signoff(event)}"
    )

    return await send_automated_whatsapp_message(
        db,
        event_id=event_id,
        guest=guest,
        purpose=NotificationPurpose.ROOM_ALLOCATION,
        body=body,
        template_name=settings.whatsapp_room_template or None,
        variables=[guest.full_name, _couple(event), alloc.event_venue.venue.name, alloc.room_label, check_in.strftime("%b %d, %Y")],
    )


async def trigger_pickup_driver_alert(
    db: AsyncSession,
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
) -> dict[str, Any]:
    """Send automated WhatsApp notification with chauffeur and vehicle details."""
    guest = (
        await db.execute(select(Guest).where(Guest.id == guest_id, Guest.event_id == event_id))
    ).scalar_one_or_none()
    event = (await db.execute(select(Event).where(Event.id == event_id))).scalar_one_or_none()
    if not guest or not event:
        raise ValueError("Guest or Event not found")

    pickup = (
        await db.execute(
            select(Pickup)
            .where(Pickup.guest_id == guest_id, Pickup.event_id == event_id)
            .order_by(Pickup.scheduled_for)
        )
    ).scalars().first()
    # Only send details that a coordinator actually assigned.
    if not pickup or not pickup.driver_name_snapshot or not pickup.driver_phone_snapshot:
        raise ValueError("No chauffeur has been assigned to this guest yet")

    trip = (
        await db.execute(select(GuestTrip).where(GuestTrip.id == pickup.trip_id))
    ).scalar_one_or_none()
    lines = [
        f"Namaste {guest.full_name} ji! 🚗\n",
        f"Your chauffeur for {_couple(event)}'s wedding has been assigned"
        + (
            f" for {trip.service_number} arriving at {trip.scheduled_time_text}"
            if trip and trip.service_number and trip.scheduled_time_text
            else ""
        )
        + ":\n",
        f"👤 Chauffeur: {pickup.driver_name_snapshot} ({pickup.driver_phone_snapshot})",
    ]
    if pickup.vehicle_registration_snapshot:
        lines.append(f"🚘 Vehicle: {pickup.vehicle_registration_snapshot}")
    if pickup.pickup_point:
        lines.append(f"📍 Meeting Point: {pickup.pickup_point}")
    lines.append(f"\n{_desk_signoff(event, 'Travel Desk')}")
    body = "\n".join(lines)

    return await send_automated_whatsapp_message(
        db,
        event_id=event_id,
        guest=guest,
        purpose=NotificationPurpose.PICKUP_CONFIRMATION,
        body=body,
        template_name=settings.whatsapp_pickup_template or None,
        variables=[
            guest.full_name,
            _couple(event),
            pickup.driver_name_snapshot,
            pickup.driver_phone_snapshot,
            pickup.vehicle_registration_snapshot or "-",
            pickup.pickup_point or "-",
        ],
    )


async def process_inbound_guest_whatsapp(
    db: AsyncSession,
    from_phone: str,
    text: str,
    *,
    provider_message_id: str | None = None,
    context_message_id: str | None = None,
) -> dict[str, Any]:
    """Parse incoming WhatsApp message from guest, auto-update RSVP/headcount, and log message."""
    if provider_message_id:
        seen = (
            await db.execute(
                select(NotificationMessage.id).where(
                    NotificationMessage.provider_message_id == provider_message_id,
                    NotificationMessage.direction == MessageDirection.INBOUND,
                )
            )
        ).first()
        if seen:
            logger.info("whatsapp.inbound.duplicate")
            return {"status": "duplicate"}
    digits = re.sub(r"\D", "", from_phone)
    if len(digits) < 10:
        logger.info("whatsapp.inbound.invalid_sender")
        return {"status": "unmatched_phone"}

    # Match on the last 10 digits; a short suffix would match strangers.
    stmt = select(Guest).where(
        Guest.phone.like(f"%{digits[-10:]}"), Guest.deleted_at.is_(None)
    )
    matches = (await db.execute(stmt)).scalars().all()

    if len(matches) != 1:
        # Unknown, or the same number is a guest at several weddings: we can't
        # tell which RSVP the reply is about, so leave it for a coordinator.
        logger.info("whatsapp.inbound.unmatched_sender", matches=len(matches))
        return {"status": "unmatched_phone" if not matches else "ambiguous_phone"}
    guest = matches[0]

    event = (await db.execute(select(Event).where(Event.id == guest.event_id))).scalar_one_or_none()
    upper = text.strip().upper()
    
    # 1. Log inbound message
    inbound_row = NotificationMessage(
        event_id=guest.event_id,
        guest_id=guest.id,
        from_phone=from_phone,
        to_phone=(event.hospitality_contact_phone if event else None) or "",
        direction=MessageDirection.INBOUND,
        channel=NotificationChannel.WHATSAPP,
        purpose=NotificationPurpose.CUSTOM,
        status=MessageStatus.RECEIVED,
        body=text,
        provider="webhook",
        provider_message_id=provider_message_id,
        received_at=datetime.now(UTC),
    )
    if context_message_id:
        parent = (
            await db.execute(
                select(NotificationMessage).where(NotificationMessage.provider_message_id == context_message_id)
            )
        ).scalars().first()
        if parent is not None and parent.guest_id == guest.id:
            inbound_row.in_reply_to_id = parent.id
    db.add(inbound_row)

    # 2. Analyze intent. A reply with both yes- and no-words ("yes, no problem")
    #    is ambiguous: log it for a coordinator rather than guess.
    action_taken = "message_logged"
    reply_body = None

    if upper == RSVP_YES:
        is_attending, is_declined = True, False
    elif upper == RSVP_NO:
        is_attending, is_declined = False, True
    else:
        is_attending = bool(_ATTENDING_RE.search(upper))
        is_declined = bool(_DECLINED_RE.search(upper))
    reply_buttons: list[tuple[str, str]] = []

    if is_attending and not is_declined:
        guest.overall_rsvp_status = RsvpStatus.ATTENDING
        guest.rsvp_responded_at = datetime.now(UTC)

        # Detect headcount numbers
        numbers = re.findall(r"\b\d+\b", upper)
        if numbers:
            parsed_pax = min(int(numbers[0]), guest.pax or 10)
            if parsed_pax > 0:
                guest.rsvp_confirmed_pax = parsed_pax

        action_taken = "rsvp_auto_confirmed"
        reply_body = (
            f"Thank you {guest.full_name} ji! 🙏\n"
            f"Your attendance for {guest.rsvp_confirmed_pax or guest.pax} guests has been confirmed"
            + (f" for {_couple(event)}'s wedding. " if event else ". ")
            + f"You can view the schedule & submit flight details here: {settings.portal_login_url((event.code if event else None) or guest.event_id)}"
        )

    elif is_declined and not is_attending:
        guest.overall_rsvp_status = RsvpStatus.NOT_ATTENDING
        guest.rsvp_confirmed_pax = 0
        guest.rsvp_responded_at = datetime.now(UTC)
        action_taken = "rsvp_auto_declined"
        reply_body = f"We will miss you {guest.full_name} ji! Thank you for letting us know."

    elif guest.overall_rsvp_status == RsvpStatus.PENDING and not await _prompted_recently(db, guest):
        # Unclear reply and no RSVP yet: offer two buttons instead of guessing.
        # The guest just wrote to us, so a free-form message is allowed.
        action_taken = "rsvp_buttons_sent"
        reply_body = (
            f"Namaste {guest.full_name} ji! 🙏 Thank you for your message; the team will read it.\n\n"
            + (f"Will you be joining {_couple(event)}'s wedding? " if event else "Will you be joining the wedding? ")
            + "Tap a button below, or reply YES or NO."
        )
        reply_buttons = RSVP_BUTTONS

    inbound_row.parsed_intent = action_taken
    await db.commit()

    if provider_message_id:
        await get_provider().mark_read(provider_message_id, typing=reply_body is not None)

    # 3. If auto-reply is generated, dispatch automated confirmation back
    if reply_body:
        await send_automated_whatsapp_message(
            db,
            event_id=guest.event_id,
            guest=guest,
            purpose=NotificationPurpose.RSVP_REMINDER if reply_buttons else NotificationPurpose.CUSTOM,
            body=reply_body,
            reply_buttons=reply_buttons,
        )

    return {
        "status": "processed",
        "action": action_taken,
        "guest_name": guest.full_name,
        "new_rsvp_status": guest.overall_rsvp_status.value,
        "confirmed_pax": guest.rsvp_confirmed_pax,
        "inbound_text": text,
    }


async def _prompted_recently(db: AsyncSession, guest: Guest) -> bool:
    """True if this guest got an RSVP reminder or button prompt in the last day."""
    since = datetime.now(UTC) - _PROMPT_GAP
    row = (
        await db.execute(
            select(NotificationMessage.id).where(
                NotificationMessage.guest_id == guest.id,
                NotificationMessage.direction == MessageDirection.OUTBOUND,
                NotificationMessage.purpose == NotificationPurpose.RSVP_REMINDER,
                NotificationMessage.created_at >= since,
            )
        )
    ).first()
    return row is not None
