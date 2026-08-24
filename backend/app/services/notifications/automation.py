"""Automated WhatsApp notifications and two-way guest reply engine."""

from __future__ import annotations

import re
import urllib.parse
import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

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
from app.models.travel import GuestTrip
from app.models.venue import RoomAllocation, EventVenue
from app.services.notifications.base import OutboundMessage
from app.services.notifications.registry import get_provider

logger = get_logger(__name__)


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
) -> dict[str, Any]:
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

    outbound = OutboundMessage(
        to_phone=guest.phone,
        body=body,
        purpose=purpose,
        template_name=template_name,
        variables=variables or [],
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
    couple = f"{event.bride_name or 'Ananya'} & {event.groom_name or 'Aarav'}"

    for guest in guests:
        body = (
            f"Namaste {guest.full_name} ji! 🙏\n\n"
            f"We are eagerly looking forward to celebrating the wedding of {couple} with you in {event.primary_city or 'Jaipur'} ({event.start_date.strftime('%b %d')} - {event.end_date.strftime('%b %d, %Y')}).\n\n"
            f"Kindly confirm your ceremony attendance for your party ({guest.pax} Guests) so we can finalize luxury hospitality and airport chauffeur arrangements:\n\n"
            f"🔗 Guest Portal: https://shaddivivah.app/portal/home\n"
            f"(Or reply directly with YES to confirm or NO if unable to attend)\n\n"
            f"— Hospitality Desk ({event.hospitality_contact_phone or '+91 98290 12345'})"
        )

        res = await send_automated_whatsapp_message(
            db,
            event_id=event_id,
            guest=guest,
            purpose=NotificationPurpose.RSVP_REMINDER,
            body=body,
        )
        sent_results.append(res)

    return {
        "event_id": str(event_id),
        "total_targeted": len(guests),
        "dispatched_count": len(sent_results),
        "messages": sent_results,
    }


async def trigger_room_allocation_alert(
    db: AsyncSession,
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
) -> dict[str, Any]:
    """Send automated WhatsApp notification when a room is allocated to a guest."""
    guest = (await db.execute(select(Guest).where(Guest.id == guest_id))).scalar_one_or_none()
    event = (await db.execute(select(Event).where(Event.id == event_id))).scalar_one_or_none()
    alloc_stmt = (
        select(RoomAllocation)
        .options(selectinload(RoomAllocation.event_venue).selectinload(EventVenue.venue))
        .where(RoomAllocation.guest_id == guest_id, RoomAllocation.event_id == event_id)
    )
    alloc = (await db.execute(alloc_stmt)).scalars().first()

    if not guest or not event:
        raise ValueError("Guest or Event not found")

    hotel_name = "Rambagh Palace Jaipur"
    room_number = "101"
    if alloc:
        room_number = alloc.room_label or "101"
        if alloc.event_venue and alloc.event_venue.venue:
            hotel_name = alloc.event_venue.venue.name

    body = (
        f"Namaste {guest.full_name} ji! 🏨\n\n"
        f"Your royal accommodation for {event.bride_name} & {event.groom_name}'s wedding is confirmed:\n\n"
        f"📍 Hotel: {hotel_name}\n"
        f"🛏️ Room: {room_number}\n"
        f"📅 Check-in: {event.start_date.strftime('%b %d, %Y')}\n\n"
        f"Your room keys will be ready at reception. View your full itinerary: https://shaddivivah.app/portal/room\n\n"
        f"— Hospitality Desk ({event.hospitality_contact_phone or '+91 98290 12345'})"
    )

    return await send_automated_whatsapp_message(
        db,
        event_id=event_id,
        guest=guest,
        purpose=NotificationPurpose.ROOM_ALLOCATION,
        body=body,
    )


async def trigger_pickup_driver_alert(
    db: AsyncSession,
    event_id: uuid.UUID,
    guest_id: uuid.UUID,
) -> dict[str, Any]:
    """Send automated WhatsApp notification with chauffeur and vehicle details."""
    guest = (await db.execute(select(Guest).where(Guest.id == guest_id))).scalar_one_or_none()
    event = (await db.execute(select(Event).where(Event.id == event_id))).scalar_one_or_none()
    trip = (await db.execute(select(GuestTrip).where(GuestTrip.guest_id == guest_id))).scalars().first()

    if not guest or not event:
        raise ValueError("Guest or Event not found")

    flight_info = f"{trip.service_number or 'Flight AI-491'} arriving at {trip.scheduled_time_text or '09:45 AM'}" if trip else "Scheduled arrival"

    body = (
        f"Namaste {guest.full_name} ji! 🚗\n\n"
        f"Your private airport chauffeur for {event.bride_name} & {event.groom_name}'s wedding has been assigned for {flight_info}:\n\n"
        f"👤 Chauffeur: Ram Singh (+91 94140 77889)\n"
        f"🚘 Vehicle: Innova Crysta (White) — RJ 14 PA 8890\n"
        f"📍 Meeting Point: Terminal 2 Gate 3 (Look for the Placard '#AnanyaKiAarav')\n\n"
        f"— Travel Logistics Desk ({event.hospitality_contact_phone or '+91 98290 12345'})"
    )

    return await send_automated_whatsapp_message(
        db,
        event_id=event_id,
        guest=guest,
        purpose=NotificationPurpose.PICKUP_CONFIRMATION,
        body=body,
    )


async def process_inbound_guest_whatsapp(
    db: AsyncSession,
    from_phone: str,
    text: str,
) -> dict[str, Any]:
    """Parse incoming WhatsApp message from guest, auto-update RSVP/headcount, and log message."""
    digits = re.sub(r"\D", "", from_phone)
    suffix = digits[-10:] if len(digits) >= 10 else digits

    # Find guest by matching phone number
    stmt = select(Guest).where(Guest.phone.like(f"%{suffix}%"))
    guest = (await db.execute(stmt)).scalars().first()

    if not guest:
        logger.info("whatsapp.inbound.unknown_sender", from_phone=from_phone, text=text)
        return {"status": "unmatched_phone", "from_phone": from_phone, "text": text}

    event = (await db.execute(select(Event).where(Event.id == guest.event_id))).scalar_one_or_none()
    upper = text.strip().upper()
    
    # 1. Log inbound message
    inbound_row = NotificationMessage(
        event_id=guest.event_id,
        guest_id=guest.id,
        from_phone=from_phone,
        to_phone=event.hospitality_contact_phone if event else "+919829012345",
        direction=MessageDirection.INBOUND,
        channel=NotificationChannel.WHATSAPP,
        purpose=NotificationPurpose.CUSTOM,
        status=MessageStatus.DELIVERED,
        body=text,
        provider="webhook",
    )
    db.add(inbound_row)

    # 2. Analyze intent for automated RSVP confirmation
    action_taken = "message_logged"
    reply_body = None

    is_attending = any(w in upper for w in ["YES", "HAAN", "CONFIRM", "COMING", "ATTENDING", "AA RAHE", "AARAHE"])
    is_declined = any(w in upper for w in ["NO", "NAHI", "DECLINE", "CANNOT", "CANT", "UNABLE", "NAHI AA"])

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
            f"Your attendance for {guest.rsvp_confirmed_pax or guest.pax} guests has been confirmed for {event.bride_name if event else 'the'} wedding. "
            f"You can view the schedule & submit flight details here: https://shaddivivah.app/portal/home"
        )

    elif is_declined:
        guest.overall_rsvp_status = RsvpStatus.NOT_ATTENDING
        guest.rsvp_confirmed_pax = 0
        guest.rsvp_responded_at = datetime.now(UTC)
        action_taken = "rsvp_auto_declined"
        reply_body = f"We will miss you {guest.full_name} ji! Thank you for letting us know."

    await db.commit()

    # 3. If auto-reply is generated, dispatch automated confirmation back
    if reply_body:
        await send_automated_whatsapp_message(
            db,
            event_id=guest.event_id,
            guest=guest,
            purpose=NotificationPurpose.CUSTOM,
            body=reply_body,
        )

    return {
        "status": "processed",
        "action": action_taken,
        "guest_name": guest.full_name,
        "new_rsvp_status": guest.overall_rsvp_status.value,
        "confirmed_pax": guest.rsvp_confirmed_pax,
        "inbound_text": text,
    }
