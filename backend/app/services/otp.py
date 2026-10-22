"""Guest portal OTP issue and verification.

Threat model for a 300-guest wedding portal:

* The phone number *is* the identity, and it is semi-public (it's on a
  spreadsheet several families have). So possession of the number must not be
  enough — hence the one-time code.
* A 6-digit code is brute-forceable in ~500k tries, so tries are capped per
  code (``otp_max_attempts``) and codes expire (``otp_ttl_seconds``).
* Requesting a code must not reveal whether a number is on the guest list —
  every request returns the same shape whether or not a guest matched.
* Codes are stored hashed, never plaintext, so a database read can't be turned
  into 300 logins.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.logging_config import get_logger
from app.models.enums import AuditAction, Principal
from app.models.guest import Guest, GuestOtp
from app.security import GUEST_SCOPES, as_utc, create_token, generate_otp, hash_otp, verify_otp
from app.services import audit

logger = get_logger(__name__)


class OtpError(Exception):
    """Base for OTP failures that are safe to surface to the caller."""

    status_code = 400

    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


class OtpRateLimited(OtpError):
    status_code = 429


class OtpInvalid(OtpError):
    status_code = 401


@dataclass(slots=True)
class OtpChallenge:
    """Result of requesting a code.

    ``code`` is populated only when ``OTP_DEV_ECHO`` is on, so a developer can
    test the flow without a WhatsApp provider. It is never populated when
    ``APP_ENV`` is production, regardless of the flag.
    """

    guest_id: uuid.UUID | None
    expires_at: datetime
    resend_after_seconds: int
    code: str | None = None
    #: The code to deliver over WhatsApp. Always set when a code was issued;
    #: never returned to the caller of the API.
    deliver_code: str | None = None


async def request_otp(
    db: AsyncSession,
    *,
    event_id: uuid.UUID,
    phone: str,
    request_ip: str | None = None,
) -> OtpChallenge:
    """Create an OTP for a guest on an event.

    Returns a challenge even when no guest matches — the caller gets an
    identical response either way, and no message is sent.
    """
    now = datetime.now(UTC)
    expires_at = now + timedelta(seconds=settings.otp_ttl_seconds)

    guest = (
        await db.execute(
            select(Guest).where(
                Guest.event_id == event_id,
                Guest.phone == phone,
                Guest.deleted_at.is_(None),
            )
        )
    ).scalar_one_or_none()

    if guest is None or not guest.portal_enabled:
        logger.info("otp.request_unknown_phone", event_id=str(event_id))
        return OtpChallenge(
            guest_id=None,
            expires_at=expires_at,
            resend_after_seconds=settings.otp_resend_cooldown_seconds,
        )

    # Cooldown: one live code per guest per cooldown window.
    recent = (
        await db.execute(
            select(GuestOtp)
            .where(
                GuestOtp.guest_id == guest.id,
                GuestOtp.consumed_at.is_(None),
                GuestOtp.created_at
                > now - timedelta(seconds=settings.otp_resend_cooldown_seconds),
            )
            .order_by(GuestOtp.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    if recent is not None:
        raise OtpRateLimited(
            f"A code was already sent. Try again in {settings.otp_resend_cooldown_seconds}s."
        )

    # Invalidate any older live codes so only the newest one works.
    await db.execute(
        update(GuestOtp)
        .where(GuestOtp.guest_id == guest.id, GuestOtp.consumed_at.is_(None))
        .values(consumed_at=now)
    )

    code = generate_otp()
    record = GuestOtp(
        event_id=event_id,
        guest_id=guest.id,
        phone=phone,
        code_hash=hash_otp(code),
        expires_at=expires_at,
        max_attempts=settings.otp_max_attempts,
        requested_ip=request_ip,
    )
    db.add(record)
    await db.flush()

    await audit.record(
        db,
        action=AuditAction.OTP_REQUESTED,
        entity_type="guest_otp",
        entity_id=record.id,
        event_id=event_id,
        actor_kind="guest",
        actor_id=guest.id,
        actor_label=guest.full_name,
        summary=f"OTP requested for {guest.full_name}",
    )

    echo = code if (settings.otp_dev_echo and not settings.is_production) else None
    return OtpChallenge(
        guest_id=guest.id,
        expires_at=expires_at,
        resend_after_seconds=settings.otp_resend_cooldown_seconds,
        code=echo,
        deliver_code=code,
    )


async def verify_and_issue_token(
    db: AsyncSession,
    *,
    event_id: uuid.UUID,
    phone: str,
    code: str,
) -> tuple[Guest, str, datetime]:
    """Verify a code and mint a guest token bound to (guest_id, event_id)."""
    now = datetime.now(UTC)

    guest = (
        await db.execute(
            select(Guest).where(
                Guest.event_id == event_id,
                Guest.phone == phone,
                Guest.deleted_at.is_(None),
            )
        )
    ).scalar_one_or_none()
    if guest is None or not guest.portal_enabled:
        raise OtpInvalid("Invalid code")

    record = (
        await db.execute(
            select(GuestOtp)
            .where(GuestOtp.guest_id == guest.id, GuestOtp.consumed_at.is_(None))
            .order_by(GuestOtp.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()

    if record is None or as_utc(record.expires_at) <= now:
        raise OtpInvalid("Code expired. Request a new one.")

    if record.attempts >= record.max_attempts:
        # Burn the record so a fresh request is required.
        record.consumed_at = now
        await db.flush()
        raise OtpRateLimited("Too many incorrect attempts. Request a new code.")

    record.attempts += 1

    if not verify_otp(code, record.code_hash):
        await db.flush()
        remaining = record.max_attempts - record.attempts
        raise OtpInvalid(
            f"Invalid code. {remaining} attempt{'s' if remaining != 1 else ''} remaining."
            if remaining > 0
            else "Invalid code. Request a new one."
        )

    record.consumed_at = now
    guest.portal_last_login_at = now

    token, expires_at = create_token(
        kind=Principal.GUEST,
        subject_id=guest.id,
        organization_id=(await _organization_id_for_event(db, event_id)),
        scopes=GUEST_SCOPES,
        event_id=event_id,
        label=guest.full_name,
    )

    await audit.record(
        db,
        action=AuditAction.OTP_VERIFIED,
        entity_type="guest",
        entity_id=guest.id,
        event_id=event_id,
        actor_kind="guest",
        actor_id=guest.id,
        actor_label=guest.full_name,
        summary=f"{guest.full_name} logged into the guest portal",
    )

    return guest, token, expires_at


async def _organization_id_for_event(db: AsyncSession, event_id: uuid.UUID) -> uuid.UUID:
    from app.models.event import Event

    org_id = (
        await db.execute(select(Event.organization_id).where(Event.id == event_id))
    ).scalar_one_or_none()
    if org_id is None:
        raise OtpInvalid("Invalid code")
    return org_id
