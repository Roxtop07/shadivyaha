"""Production config guard, auth rate limit, and CORS."""

from __future__ import annotations

import httpx
import pytest
from starlette.applications import Starlette
from starlette.responses import PlainTextResponse
from starlette.routing import Route

from app.config import Settings
from app.middleware.rate_limit import AuthRateLimitMiddleware

SAFE = {
    "app_env": "production",
    "debug": False,
    "otp_dev_echo": False,
    "jwt_secret": "x" * 48,
    "notification_webhook_token": "w" * 32,
    "whatsapp_webhook_verify_token": "v" * 32,
    "whatsapp_provider": "cloud_api",
    "whatsapp_app_secret": "s" * 32,
    "whatsapp_cloud_api_token": "t" * 40,
    "whatsapp_cloud_phone_number_id": "1234567890",
    "whatsapp_rsvp_template": "rsvp_reminder",
    "whatsapp_otp_template": "login_code",
    "cors_origins": "https://shadivyaha.netlify.app",
}


def settings(**overrides) -> Settings:
    return Settings(_env_file=None, **{**SAFE, **overrides})


def test_safe_production_config_has_no_problems():
    assert settings().production_problems() == []


def test_development_defaults_are_refused_in_production(monkeypatch):
    # conftest pins safe test values in the environment; start from true defaults.
    for var in ("DEBUG", "OTP_DEV_ECHO", "NOTIFICATION_WEBHOOK_TOKEN", "WHATSAPP_PROVIDER"):
        monkeypatch.delenv(var, raising=False)
    defaults = Settings(_env_file=None, app_env="production")
    problems = " | ".join(defaults.production_problems())
    for name in ("JWT_SECRET", "NOTIFICATION_WEBHOOK_TOKEN", "WHATSAPP_WEBHOOK_VERIFY_TOKEN",
                 "DEBUG", "OTP_DEV_ECHO"):
        assert name in problems, name
    # WhatsApp still on "mock" is a warning, not a reason to stay down.
    assert "WHATSAPP_PROVIDER" not in problems
    assert any("mock" in p for p in defaults.whatsapp_problems())


def test_each_unsafe_setting_is_caught_alone():
    cases = {
        "jwt_secret": "short",
        "debug": True,
        "otp_dev_echo": True,
        "cors_origins": "*",
        "whatsapp_app_secret": "",
    }
    for key, value in cases.items():
        assert settings(**{key: value}).production_problems(), key


async def test_auth_posts_are_rate_limited_per_ip():
    async def ok(request):
        return PlainTextResponse("ok")

    app = Starlette(routes=[Route("/api/v1/auth/staff/login", ok, methods=["GET", "POST"])])
    app.add_middleware(AuthRateLimitMiddleware, per_minute=3)
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://t") as c:
        codes = [(await c.post("/api/v1/auth/staff/login")).status_code for _ in range(4)]
        assert codes == [200, 200, 200, 429]
        assert (await c.get("/api/v1/auth/staff/login")).status_code == 200


async def test_cors_does_not_allow_arbitrary_origins(client):
    resp = await client.options(
        "/api/v1/auth/staff/login",
        headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"},
    )
    assert resp.headers.get("access-control-allow-origin") is None


def test_cloud_api_without_credentials_or_template_is_reported():
    for field, message in (
        ("whatsapp_cloud_api_token", "WHATSAPP_CLOUD_API_TOKEN"),
        ("whatsapp_cloud_phone_number_id", "WHATSAPP_CLOUD_PHONE_NUMBER_ID"),
        ("whatsapp_rsvp_template", "WHATSAPP_RSVP_TEMPLATE"),
        ("whatsapp_app_secret", "WHATSAPP_APP_SECRET"),
    ):
        problems = " | ".join(settings(**{field: ""}).whatsapp_problems())
        assert message in problems, field


def test_cloud_api_without_app_secret_is_refused():
    # Without it, anyone could post fake guest replies to the webhook.
    assert any("WHATSAPP_APP_SECRET" in p for p in settings(whatsapp_app_secret="").production_problems())


# -- deployment ----------------------------------------------------------


@pytest.mark.parametrize(
    "given",
    ["postgres://u:p@db.internal:5432/sv", "postgresql://u:p@db.internal:5432/sv", "postgresql+asyncpg://u:p@db.internal:5432/sv"],
)
def test_host_database_urls_use_the_async_driver(given):
    from app.config import Settings

    assert Settings(database_url=given).database_url == "postgresql+asyncpg://u:p@db.internal:5432/sv"


@pytest.mark.parametrize(
    "given,expected",
    [
        ("postgresql://u:p@ep-x.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
         "postgresql+asyncpg://u:p@ep-x.ap-southeast-1.aws.neon.tech/neondb?ssl=require"),
        # The pooled address stays pooled for app traffic.
        ("postgresql://u:p@ep-x-pooler.c-7.us-east-2.aws.neon.tech/neondb?sslmode=require",
         "postgresql+asyncpg://u:p@ep-x-pooler.c-7.us-east-2.aws.neon.tech/neondb?ssl=require"),
        ("postgres://u:p@h/db?sslmode=disable", "postgresql+asyncpg://u:p@h/db"),
        ("postgresql://u:p@h/db?application_name=sv&sslmode=verify-full", "postgresql+asyncpg://u:p@h/db?application_name=sv&ssl=require"),
    ],
)
def test_libpq_ssl_options_become_asyncpg_ones(given, expected):
    from app.config import Settings

    assert Settings(database_url=given).database_url == expected


def test_schema_changes_never_go_through_the_pooler():
    from app.config import Settings

    pooled = "postgresql://u:p@ep-x-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
    s = Settings(database_url=pooled, _env_file=None)
    assert s.database_is_pooled
    assert s.schema_database_url == "postgresql+asyncpg://u:p@ep-x.c-3.ap-southeast-1.aws.neon.tech/neondb?ssl=require"
    given = Settings(database_url=pooled, database_url_unpooled="postgresql://u:p@direct/neondb?sslmode=require", _env_file=None)
    assert given.schema_database_url == "postgresql+asyncpg://u:p@direct/neondb?ssl=require"
    plain = Settings(database_url="postgresql://u:p@localhost/db", _env_file=None)
    assert not plain.database_is_pooled and plain.schema_database_url == plain.database_url


def test_missing_whatsapp_setup_does_not_stop_production():
    from app.config import Settings

    s = Settings(
        app_env="production", debug=False, otp_dev_echo=False, jwt_secret="x" * 48,
        notification_webhook_token="hook-" + "y" * 20, whatsapp_webhook_verify_token="verify-" + "z" * 20,
        whatsapp_provider="mock",
    )
    assert s.production_problems() == []
    assert s.whatsapp_problems()  # still reported


async def test_first_start_creates_the_master_account(session_factory, monkeypatch):
    from sqlalchemy import select

    from app.config import settings
    from app.models.org import StaffUser
    from app.security import verify_password
    from app.services import bootstrap

    monkeypatch.setattr(bootstrap, "SessionLocal", session_factory)
    monkeypatch.setattr(settings, "bootstrap_owner_email", "Owner@ShadiVyaha.com")
    monkeypatch.setattr(settings, "bootstrap_owner_password", "a-long-first-password")
    assert await bootstrap.bootstrap_owner() is True
    assert await bootstrap.bootstrap_owner() is False  # only ever on an empty database
    async with session_factory() as db:
        staff = (await db.execute(select(StaffUser))).scalars().all()
    assert len(staff) == 1 and staff[0].email == "owner@shadivyaha.com" and staff[0].role.value == "owner"
    assert verify_password("a-long-first-password", staff[0].password_hash)


async def test_bootstrap_does_nothing_when_staff_exist(session_factory, world, monkeypatch):
    from app.config import settings
    from app.services import bootstrap

    monkeypatch.setattr(bootstrap, "SessionLocal", session_factory)
    monkeypatch.setattr(settings, "bootstrap_owner_email", "new@shadivyaha.com")
    monkeypatch.setattr(settings, "bootstrap_owner_password", "a-long-first-password")
    assert await bootstrap.bootstrap_owner() is False


async def test_visitor_ip_from_the_website_needs_the_shared_secret(monkeypatch):
    from app.config import settings as live
    from app.middleware.client_ip import client_ip

    async def ip(request):
        return PlainTextResponse(client_ip(request))

    app = Starlette(routes=[Route("/ip", ip)])
    monkeypatch.setattr(live, "proxy_shared_secret", "s3cret-shared-with-the-site")
    transport = httpx.ASGITransport(app=app, client=("10.0.0.9", 1234))
    async with httpx.AsyncClient(transport=transport, base_url="http://t") as c:
        told = {"x-sv-client-ip": "203.0.113.7"}
        assert (await c.get("/ip", headers={**told, "x-sv-proxy-secret": "s3cret-shared-with-the-site"})).text == "203.0.113.7"
        assert (await c.get("/ip", headers={**told, "x-sv-proxy-secret": "guess"})).text == "10.0.0.9"
        assert (await c.get("/ip", headers=told)).text == "10.0.0.9"
        monkeypatch.setattr(live, "proxy_shared_secret", "")
        assert (await c.get("/ip", headers={**told, "x-sv-proxy-secret": ""})).text == "10.0.0.9"
