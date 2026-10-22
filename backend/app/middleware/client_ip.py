"""The visitor's IP address, for the login rate limit and audit records.

Behind uvicorn ``--proxy-headers`` (Docker, Render) ``request.client.host`` is
already the visitor. On Vercel the platform overwrites X-Forwarded-For with
whoever connected, which is always the website's server, so every visitor would
share one rate-limit bucket. The website therefore sends the visitor's IP in
``x-sv-client-ip`` together with ``x-sv-proxy-secret``; the header is believed
only when that secret matches PROXY_SHARED_SECRET.
"""

from __future__ import annotations

from starlette.requests import Request

from app.config import settings
from app.security import constant_time_equals


def client_ip(request: Request) -> str:
    secret = settings.proxy_shared_secret
    if secret and constant_time_equals(request.headers.get("x-sv-proxy-secret", ""), secret):
        forwarded = request.headers.get("x-sv-client-ip", "").strip()
        if forwarded:
            return forwarded[:64]
    return request.client.host if request.client else "unknown"
