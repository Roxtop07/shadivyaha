"""URL-family guard.

Runs before routing. Its whole job is to make the sentence "a guest cannot reach
vendor or payment endpoints even if they guess the URL" true at the transport
layer, independent of whether any particular route remembered its dependency.

``/api/v1/admin/*``   staff tokens only
``/api/v1/client/*``  client and staff tokens
``/api/v1/portal/*``  guest tokens only

A token of the wrong audience gets 403 with no hint about what lives there, and
the attempt is logged.
"""

from __future__ import annotations

import re

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.database import SessionLocal
from app.logging_config import get_logger
from app.models.enums import Principal, StaffRole
from app.security import TokenError, decode_token
from app.services import audit

logger = get_logger(__name__)

#: prefix -> audiences allowed to send *any* request to that prefix.
PREFIX_AUDIENCES: dict[str, frozenset[Principal]] = {
    "/api/v1/admin": frozenset({Principal.STAFF}),
    "/api/v1/client": frozenset({Principal.CLIENT, Principal.STAFF}),
    "/api/v1/portal": frozenset({Principal.GUEST}),
}

_UUID = r"[0-9a-fA-F-]{36}"
#: The only admin URLs a department-staff login may use: its tasks, the
#: timeline, its departments, and the wedding / team-name lists those pages need.
DEPARTMENT_STAFF_PATHS = (
    re.compile(r"^/api/v1/admin/events$"),
    re.compile(rf"^/api/v1/admin/events/{_UUID}$"),
    re.compile(r"^/api/v1/admin/events/staff/list$"),
    re.compile(rf"^/api/v1/admin/events/{_UUID}/(tasks|timeline|departments)(/.*)?$"),
)

#: Paths that never require a token.
OPEN_PREFIXES: tuple[str, ...] = (
    "/api/v1/auth",
    "/api/v1/webhooks",
    "/health",
    "/docs",
    "/redoc",
    "/openapi.json",
)


class PrincipalGuardMiddleware(BaseHTTPMiddleware):
    async def dispatch(
        self, request: Request, call_next: RequestResponseEndpoint
    ) -> Response:
        path = request.url.path

        if request.method == "OPTIONS" or path.startswith(OPEN_PREFIXES):
            return await call_next(request)

        guarded_prefix = next((p for p in PREFIX_AUDIENCES if path.startswith(p)), None)
        if guarded_prefix is None:
            return await call_next(request)

        allowed = PREFIX_AUDIENCES[guarded_prefix]
        header = request.headers.get("authorization", "")
        if not header.lower().startswith("bearer "):
            # Let the endpoint's own dependency produce the 401 with its
            # WWW-Authenticate header rather than answering here.
            return await call_next(request)

        try:
            principal = decode_token(header.split(" ", 1)[1].strip())
        except TokenError:
            return await call_next(request)

        if principal.kind not in allowed:
            logger.warning(
                "principal_guard.blocked",
                path=path,
                actor_kind=principal.kind.value,
                subject_id=str(principal.subject_id),
            )
            await self._log_denied(request, principal, guarded_prefix)
            return JSONResponse(
                status_code=403,
                content={"detail": "This endpoint is not available to your account type"},
            )

        if (
            principal.kind is Principal.STAFF
            and principal.role is StaffRole.DEPARTMENT_STAFF
            and guarded_prefix == "/api/v1/admin"
            and not any(p.match(path) for p in DEPARTMENT_STAFF_PATHS)
        ):
            logger.warning("principal_guard.department_staff_blocked", path=path)
            await self._log_denied(request, principal, "department staff desk")
            return JSONResponse(status_code=403, content={"detail": "Not available to department staff"})

        request.state.principal = principal
        return await call_next(request)

    @staticmethod
    async def _log_denied(request: Request, principal, prefix: str) -> None:
        """Persist the attempt. Never let audit failure mask the 403."""
        try:
            async with SessionLocal() as session:
                await audit.record_denied(
                    session,
                    principal=principal,
                    path=request.url.path,
                    reason=f"audience {principal.kind.value} not allowed on {prefix}",
                    request=request,
                )
                await session.commit()
        except Exception:  # pragma: no cover - defensive
            logger.exception("principal_guard.audit_failed", path=request.url.path)
