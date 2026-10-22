"""Per-IP rate limit for the unauthenticated auth endpoints.

Account lockout (staff) and per-code attempt caps (OTP) already exist; this
stops one client from spraying many accounts or phone numbers. State is
in-process, which is correct for a single API instance. Run more than one
instance and this needs a shared store (Redis) instead.

Behind a proxy (Render, Fly, a load balancer) start uvicorn with
``--proxy-headers`` so ``request.client.host`` is the real caller.
"""

from __future__ import annotations

import time
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.logging_config import get_logger
from app.middleware.client_ip import client_ip

logger = get_logger(__name__)

LIMITED_PREFIX = "/api/v1/auth"
WINDOW_SECONDS = 60.0


class AuthRateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, *, per_minute: int) -> None:
        super().__init__(app)
        self.per_minute = per_minute
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        if request.method != "POST" or not request.url.path.startswith(LIMITED_PREFIX):
            return await call_next(request)

        ip = client_ip(request)
        now = time.monotonic()
        hits = self._hits[ip]
        while hits and now - hits[0] > WINDOW_SECONDS:
            hits.popleft()

        if len(hits) >= self.per_minute:
            retry_after = int(WINDOW_SECONDS - (now - hits[0])) + 1
            logger.warning("auth.rate_limited", path=request.url.path)
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many attempts. Please wait a minute and try again."},
                headers={"Retry-After": str(retry_after)},
            )

        hits.append(now)
        return await call_next(request)
