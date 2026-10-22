"""Authentication routes for all three principal kinds.

Mounted under ``/api/v1/auth`` — the only URL family the guard middleware lets
through unauthenticated.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
import uuid

from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import select

from app.config import settings
from app.deps import CurrentPrincipal, DbSession
from app.logging_config import get_logger
from app.models.enums import AuditAction, NotificationPurpose, Principal
from app.models.event import Client, Event
from app.models.org import StaffUser
from app.schemas.auth import (
    ClientLoginRequest,
    GuestSessionResponse,
    OtpRequestBody,
    OtpRequestResponse,
    OtpVerifyBody,
    PrincipalInfo,
    StaffLoginRequest,
    TokenResponse,
)
from app.middleware.client_ip import client_ip
from app.security import CLIENT_SCOPES, as_utc, create_token, scopes_for_role, verify_password
from app.services import audit
from app.services.notifications import dispatch
from app.services.otp import OtpError, request_otp, verify_and_issue_token
from app.services.phone import mask_phone

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
logger = get_logger(__name__)

#: Lock an account after this many consecutive failures.
_MAX_FAILED_LOGINS = 8
_LOCKOUT = timedelta(minutes=15)


@router.post("/staff/login", response_model=TokenResponse)
async def staff_login(
    body: StaffLoginRequest, request: Request, db: DbSession
) -> TokenResponse:
    """Email + password login for the wedding company's internal team."""
    now = datetime.now(UTC)
    user = (
        await db.execute(select(StaffUser).where(StaffUser.email == body.email.lower()))
    ).scalar_one_or_none()

    if user is None:
        # Burn a hash comparison so a missing user isn't faster than a wrong password.
        verify_password(body.password, None)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password"
        )

    if user.locked_until and as_utc(user.locked_until) > now:
        raise HTTPException(
            status_code=status.HTTP_423_LOCKED,
            detail="Account temporarily locked after repeated failed logins",
        )

    if not user.is_active or not verify_password(body.password, user.password_hash):
        user.failed_login_count += 1
        if user.failed_login_count >= _MAX_FAILED_LOGINS:
            user.locked_until = now + _LOCKOUT
        await audit.record(
            db,
            action=AuditAction.LOGIN_FAILED,
            entity_type="staff_user",
            entity_id=user.id,
            organization_id=user.organization_id,
            actor_kind="staff",
            actor_id=user.id,
            actor_label=user.email,
            summary="Failed staff login",
            request=request,
        )
        await db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password"
        )

    user.failed_login_count = 0
    user.locked_until = None
    user.last_login_at = now
    scopes = scopes_for_role(user.role)

    token, expires_at = create_token(
        kind=Principal.STAFF,
        subject_id=user.id,
        organization_id=user.organization_id,
        scopes=scopes,
        label=user.full_name,
        extra_claims={"role": user.role.value if user.role else None},
    )

    await audit.record(
        db,
        action=AuditAction.LOGIN,
        entity_type="staff_user",
        entity_id=user.id,
        organization_id=user.organization_id,
        actor_kind="staff",
        actor_id=user.id,
        actor_label=user.full_name,
        summary=f"{user.full_name} signed in",
        request=request,
    )
    await db.commit()

    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        principal=PrincipalInfo(
            kind=Principal.STAFF,
            id=user.id,
            label=user.full_name,
            email=user.email,
            organization_id=user.organization_id,
            scopes=sorted(s.value for s in scopes),
            role=user.role,
        ),
    )


@router.post("/client/login", response_model=TokenResponse)
async def client_login(
    body: ClientLoginRequest, request: Request, db: DbSession
) -> TokenResponse:
    """Password login for the paying client's read-only dashboard."""
    client = (
        await db.execute(select(Client).where(Client.email == body.email.lower()))
    ).scalar_one_or_none()

    if client is None or not client.is_active or not verify_password(
        body.password, client.password_hash
    ):
        verify_password(body.password, None)
        await audit.record(
            db,
            action=AuditAction.LOGIN_FAILED,
            entity_type="client",
            entity_id=client.id if client else None,
            organization_id=client.organization_id if client else None,
            actor_kind="client",
            actor_label=body.email,
            summary="Failed client login",
            request=request,
        )
        await db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password"
        )

    client.last_login_at = datetime.now(UTC)
    token, expires_at = create_token(
        kind=Principal.CLIENT,
        subject_id=client.id,
        organization_id=client.organization_id,
        scopes=CLIENT_SCOPES,
        label=client.display_name,
    )
    await audit.record(
        db,
        action=AuditAction.LOGIN,
        entity_type="client",
        entity_id=client.id,
        organization_id=client.organization_id,
        actor_kind="client",
        actor_id=client.id,
        actor_label=client.display_name,
        summary=f"{client.display_name} signed in",
        request=request,
    )
    await db.commit()

    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        principal=PrincipalInfo(
            kind=Principal.CLIENT,
            id=client.id,
            label=client.display_name,
            organization_id=client.organization_id,
            scopes=sorted(s.value for s in CLIENT_SCOPES),
        ),
    )


async def _resolve_event(db: DbSession, event_identifier: str) -> Event | None:
    try:
        ev_id = uuid.UUID(event_identifier)
        stmt = select(Event).where(Event.id == ev_id)
    except ValueError:
        stmt = select(Event).where(
            (Event.code.ilike(event_identifier))
            | (Event.name.ilike(f"%{event_identifier}%"))
        )
    return (await db.execute(stmt)).scalars().first()


@router.post("/guest/otp/request", response_model=OtpRequestResponse)
async def guest_request_otp(
    body: OtpRequestBody, request: Request, db: DbSession
) -> OtpRequestResponse:
    """Send a login code over WhatsApp.

    The response is identical whether or not the number is on the guest list —
    the portal must not double as a way to test who was invited.
    """
    event = await _resolve_event(db, body.event_id)
    if event is None:
        # Same shape as "no matching guest": don't confirm event ids either.
        return OtpRequestResponse(
            detail="If this number is on the guest list, a code has been sent on WhatsApp.",
            masked_phone=mask_phone(body.phone),
            expires_at=datetime.now(UTC) + timedelta(seconds=settings.otp_ttl_seconds),
            resend_after_seconds=settings.otp_resend_cooldown_seconds,
        )

    try:
        challenge = await request_otp(
            db,
            event_id=event.id,
            phone=body.phone,
            request_ip=client_ip(request),
        )
    except OtpError as exc:
        await db.commit()
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc

    if challenge.guest_id is not None:
        await dispatch.send_otp(
            db,
            event=event,
            guest_id=challenge.guest_id,
            phone=body.phone,
            code=challenge.deliver_code,
            purpose=NotificationPurpose.OTP,
        )

    await db.commit()

    return OtpRequestResponse(
        detail="If this number is on the guest list, a code has been sent on WhatsApp.",
        masked_phone=mask_phone(body.phone),
        expires_at=challenge.expires_at,
        resend_after_seconds=challenge.resend_after_seconds,
        dev_code=challenge.code,
    )


@router.post("/guest/otp/verify", response_model=GuestSessionResponse)
async def guest_verify_otp(
    body: OtpVerifyBody, request: Request, db: DbSession
) -> GuestSessionResponse:
    """Exchange a valid code for a guest token bound to this wedding."""
    event = await _resolve_event(db, body.event_id)
    if event is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid code")

    try:
        guest, token, expires_at = await verify_and_issue_token(
            db, event_id=event.id, phone=body.phone, code=body.code
        )
    except OtpError as exc:
        await db.commit()
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc

    await db.commit()

    return GuestSessionResponse(
        access_token=token,
        expires_at=expires_at,
        guest_name=guest.full_name,
        event_name=event.name,
        event_code=event.code,
        principal=PrincipalInfo(
            kind=Principal.GUEST,
            id=guest.id,
            label=guest.full_name,
            organization_id=event.organization_id,
            scopes=["guest"],
            event_id=event.id,
        ),
    )


@router.get("/me", response_model=PrincipalInfo)
async def whoami(principal: CurrentPrincipal, db: DbSession) -> PrincipalInfo:
    """Echo the decoded token. Cheap way for a client to check session validity."""
    # Try to fetch email for staff principals from DB
    email: str | None = None
    if principal.kind.value == "staff":
        try:
            user = (
                await db.execute(select(StaffUser).where(StaffUser.id == principal.subject_id))
            ).scalar_one_or_none()
            if user:
                email = user.email
        except Exception:
            pass
    return PrincipalInfo(
        kind=principal.kind,
        id=principal.subject_id,
        label=principal.label,
        email=email,
        organization_id=principal.organization_id,
        scopes=sorted(s.value for s in principal.scopes),
        event_id=principal.event_id,
        role=principal.role,
    )
