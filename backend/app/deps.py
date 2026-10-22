"""FastAPI dependencies: authentication, authorisation, tenancy resolution.

Layering, outermost first:

1. ``PrincipalGuardMiddleware`` (``app/middleware/principal_guard.py``) rejects
   whole URL families by token audience before routing happens — a guest token
   on any ``/api/v1/admin/*`` path is a 403 regardless of which route exists.
2. Router-level ``dependencies=[...]`` pin each router to its audience.
3. These per-endpoint dependencies resolve the concrete event/guest and hand the
   handler an object that is already narrowed.
4. ``app/services/scoping.py`` enforces the filters in the statements themselves.

Any one of those four would mostly work. All four is what makes "guest guesses
the URL" boring.
"""

from __future__ import annotations

import uuid
from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, HTTPException, Path, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.enums import Principal, Scope
from app.models.event import Client, Event
from app.models.guest import Guest
from app.models.org import StaffUser
from app.security import AuthPrincipal, TokenError, decode_token
from app.services.scoping import TenantAccessDenied, load_own_guest, resolve_event

bearer_scheme = HTTPBearer(auto_error=False, description="Bearer JWT")

DbSession = Annotated[AsyncSession, Depends(get_db)]

_UNAUTHENTICATED = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Not authenticated",
    headers={"WWW-Authenticate": "Bearer"},
)


async def get_principal(
    request: Request,
    db: DbSession,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)] = None,
) -> AuthPrincipal:
    """Decode the bearer token into a principal. 401 if absent or invalid."""
    if credentials is None or not credentials.credentials:
        raise _UNAUTHENTICATED
    try:
        principal = decode_token(credentials.credentials)
    except TokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    if principal.kind is Principal.STAFF:
        # A 12-hour token must not outlive a deactivation or a role change.
        row = (
            await db.execute(
                select(StaffUser.is_active, StaffUser.role).where(
                    StaffUser.id == principal.subject_id,
                    StaffUser.organization_id == principal.organization_id,
                )
            )
        ).first()
        if row is None or not row.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account disabled")
        if principal.role is not None and principal.role is not row.role:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Your role changed. Please sign in again."
            )
    # Stashed for the audit service and the guard middleware.
    request.state.principal = principal
    return principal


CurrentPrincipal = Annotated[AuthPrincipal, Depends(get_principal)]


def require_kind(*kinds: Principal) -> Callable[..., AuthPrincipal]:
    """Dependency factory pinning an endpoint (or router) to token audiences."""

    allowed = set(kinds)

    async def _dep(principal: CurrentPrincipal) -> AuthPrincipal:
        if principal.kind not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="This endpoint is not available to your account type",
            )
        return principal

    return _dep


def require_scopes(*scopes: Scope, all_of: bool = False) -> Callable[..., AuthPrincipal]:
    """Dependency factory requiring scopes. Guests never satisfy a staff scope."""

    needed = set(scopes)

    async def _dep(principal: CurrentPrincipal) -> AuthPrincipal:
        ok = principal.has_all(*needed) if all_of else principal.has_any(*needed)
        if not ok:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient scope for this operation",
            )
        return principal

    return _dep


# -- Convenience aliases used by the routers ---------------------------------

require_staff = require_kind(Principal.STAFF)
require_guest = require_kind(Principal.GUEST)
require_client = require_kind(Principal.CLIENT)
require_client_or_staff = require_kind(Principal.CLIENT, Principal.STAFF)

StaffPrincipal = Annotated[AuthPrincipal, Depends(require_staff)]
GuestPrincipal = Annotated[AuthPrincipal, Depends(require_guest)]
ClientPrincipal = Annotated[AuthPrincipal, Depends(require_client)]
ClientOrStaff = Annotated[AuthPrincipal, Depends(require_client_or_staff)]

#: Anything that mutates guest/travel/RSVP data.
require_coordinator = require_scopes(Scope.SUPER_ADMIN, Scope.COORDINATOR)
#: Ground-ops actions: ticking pickup SOP items, marking arrivals.
require_hospitality = require_scopes(Scope.SUPER_ADMIN, Scope.COORDINATOR, Scope.HOSPITALITY)
#: Vendor and finance writes.
require_vendor_manager = require_scopes(Scope.SUPER_ADMIN, Scope.VENDOR_MANAGER)
require_owner = require_scopes(Scope.SUPER_ADMIN)

CoordinatorPrincipal = Annotated[AuthPrincipal, Depends(require_coordinator)]
HospitalityPrincipal = Annotated[AuthPrincipal, Depends(require_hospitality)]
VendorManagerPrincipal = Annotated[AuthPrincipal, Depends(require_vendor_manager)]
OwnerPrincipal = Annotated[AuthPrincipal, Depends(require_owner)]


# ---------------------------------------------------------------------------
# Tenancy resolution
# ---------------------------------------------------------------------------


async def get_event_for_principal(
    event_id: Annotated[uuid.UUID, Path(description="Wedding (event) id")],
    principal: CurrentPrincipal,
    db: DbSession,
) -> Event:
    """Resolve a path event id, verifying entitlement. 404 on cross-tenant ids."""
    try:
        return await resolve_event(db, principal, event_id)
    except TenantAccessDenied as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=exc.detail) from exc


CurrentEvent = Annotated[Event, Depends(get_event_for_principal)]


async def get_current_guest(principal: GuestPrincipal, db: DbSession) -> Guest:
    """The guest behind a guest token. The caller cannot influence which guest."""
    try:
        return await load_own_guest(db, principal)
    except TenantAccessDenied as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Portal access is not enabled"
        ) from exc


CurrentGuest = Annotated[Guest, Depends(get_current_guest)]


async def get_current_staff_user(principal: StaffPrincipal, db: DbSession) -> StaffUser:
    user = (
        await db.execute(
            select(StaffUser).where(
                StaffUser.id == principal.subject_id,
                StaffUser.organization_id == principal.organization_id,
            )
        )
    ).scalar_one_or_none()
    if user is None or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account disabled")
    return user


CurrentStaffUser = Annotated[StaffUser, Depends(get_current_staff_user)]


async def get_current_client(principal: ClientPrincipal, db: DbSession) -> Client:
    client = (
        await db.execute(
            select(Client).where(
                Client.id == principal.subject_id,
                Client.organization_id == principal.organization_id,
            )
        )
    ).scalar_one_or_none()
    if client is None or not client.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account disabled")
    return client


CurrentClient = Annotated[Client, Depends(get_current_client)]


# ---------------------------------------------------------------------------
# Phase gates
# ---------------------------------------------------------------------------


def require_feature(flag: str, phase: str) -> Callable[[], None]:
    """Gate a whole router behind a config flag.

    Phase 2/3 routers are mounted and documented from day one but answer 503
    until switched on, so "turn on this router" really is a config change.
    """

    async def _dep() -> None:
        if not getattr(settings, flag, False):
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=(
                    f"{phase} is not enabled on this deployment. "
                    f"Set {flag.upper()}=true to enable it."
                ),
            )

    return _dep
