"""Application settings.

Everything environment-driven. Nothing about a specific wedding, provider, or
language is hardcoded in business logic — it comes from here or from the
database (see ``notification_template``, ``event_custom_field``).
"""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

WhatsAppProvider = Literal["mock", "cloud_api", "meta", "interakt", "gupshup", "twilio"]
StorageBackend = Literal["local", "s3"]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # -- core ---------------------------------------------------------------
    app_env: str = "development"
    debug: bool = True
    cors_origins: str = "http://localhost:3000"

    # -- database -----------------------------------------------------------
    database_url: str = "postgresql+asyncpg://localhost:5432/shaddi_vivah"
    #: Direct (non-pooled) address for schema changes at start-up. Neon's
    #: `neon env pull` writes it as DATABASE_URL_UNPOOLED; when empty it is
    #: derived from DATABASE_URL (Neon: drop "-pooler" from the host).
    database_url_unpooled: str = ""
    db_echo: bool = False

    # -- auth ---------------------------------------------------------------
    jwt_secret: str = "dev-only-insecure-secret-change-me-0000000000000000"
    jwt_algorithm: str = "HS256"
    staff_token_ttl_minutes: int = 720
    client_token_ttl_minutes: int = 720
    guest_token_ttl_minutes: int = 4320

    otp_length: int = 6
    otp_ttl_seconds: int = 600
    otp_max_attempts: int = 5
    otp_resend_cooldown_seconds: int = 60
    otp_dev_echo: bool = True

    #: Requests per minute per client IP on the unauthenticated auth endpoints.
    auth_rate_limit_per_minute: int = 10
    #: Shared with the website's server, which uses it to pass on the visitor's
    #: IP when the host overwrites X-Forwarded-For (see middleware/client_ip.py).
    proxy_shared_secret: str = ""

    # -- first start ----------------------------------------------------------
    #: On a database with no staff at all, create the company and its master
    #: (owner) account from these. Ignored once any staff account exists.
    bootstrap_org_name: str = "ShadiVyaha"
    bootstrap_owner_email: str = ""
    bootstrap_owner_password: str = ""
    bootstrap_owner_name: str = "Master"

    # -- public links -------------------------------------------------------
    #: Base URL of the deployed frontend; used in links sent to guests.
    public_app_url: str = "https://shadivyaha.netlify.app"

    # -- notifications ------------------------------------------------------
    whatsapp_provider: WhatsAppProvider = "mock"
    notification_webhook_token: str = "dev-webhook-token-change-me"
    whatsapp_webhook_verify_token: str = "shaddi_vivah_verify_token_2026"
    #: Meta app secret; signs every webhook POST (``X-Hub-Signature-256``).
    whatsapp_app_secret: str = ""

    # Meta WhatsApp Cloud API (Graph API)
    whatsapp_cloud_api_token: str = ""
    whatsapp_cloud_phone_number_id: str = ""
    whatsapp_cloud_business_account_id: str = ""
    whatsapp_cloud_base_url: str = "https://graph.facebook.com/v25.0"

    # Approved Meta message templates. WhatsApp only delivers business-started
    # messages as templates, so reminders/alerts use these when set.
    #: Body variables {{1}} guest name, {{2}} couple, {{3}} dates, {{4}} portal link.
    whatsapp_rsvp_template: str = ""
    #: {{1}} guest name, {{2}} couple, {{3}} hotel, {{4}} room, {{5}} check-in date.
    whatsapp_room_template: str = ""
    #: {{1}} guest name, {{2}} couple, {{3}} driver, {{4}} driver phone, {{5}} vehicle, {{6}} meeting point.
    whatsapp_pickup_template: str = ""
    #: Meta *authentication* template for guest login codes (body {{1}} = code,
    #: with a copy-code button). Without it guests cannot sign in.
    whatsapp_otp_template: str = ""
    whatsapp_template_language: str = "en"
    #: Public https base of this API, shown as the webhook URL to paste into Meta.
    public_api_url: str = ""

    interakt_api_key: str = ""
    interakt_base_url: str = "https://api.interakt.ai/v1/public"

    gupshup_api_key: str = ""
    gupshup_source_number: str = ""
    gupshup_app_name: str = ""
    gupshup_base_url: str = "https://api.gupshup.io/wa/api/v1"

    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_whatsapp_from: str = "whatsapp:+14155238886"
    twilio_base_url: str = "https://api.twilio.com/2010-04-01"

    # -- storage ------------------------------------------------------------
    storage_backend: StorageBackend = "local"
    local_storage_dir: str = "./var/uploads"
    s3_bucket: str = ""
    s3_region: str = "ap-south-1"
    s3_endpoint_url: str = ""
    s3_access_key_id: str = ""
    s3_secret_access_key: str = ""
    s3_presign_ttl_seconds: int = 900

    # -- phase gates --------------------------------------------------------
    enable_phase2_vendors: bool = False
    enable_phase2_payments: bool = False
    enable_phase3_media: bool = False
    enable_face_recognition: bool = False

    # -- misc ---------------------------------------------------------------
    default_country_code: str = "IN"
    default_language: str = "en"
    reminder_cadence_days: str = Field(
        default="14,7,2",
        description="Days-before-event on which RSVP reminders fire, per event override in DB.",
    )

    @field_validator("database_url", "database_url_unpooled")
    @classmethod
    def _async_driver(cls, v: str) -> str:
        # Hosts (Render, Neon, Railway, Heroku) hand out postgres:// URLs; the app needs asyncpg.
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                v = "postgresql+asyncpg://" + v[len(prefix):]
                break
        if not v.startswith("postgresql+asyncpg://") or "?" not in v:
            return v
        # asyncpg rejects libpq's sslmode/channel_binding (Neon, Supabase add them):
        # turn "sslmode=require" into asyncpg's "ssl=require" and drop the rest.
        base, _, query = v.partition("?")
        params = [p for p in query.split("&") if p]
        out = [p for p in params if p.split("=", 1)[0] not in {"sslmode", "channel_binding"}]
        sslmode = next((p.split("=", 1)[1] for p in params if p.startswith("sslmode=")), None)
        if sslmode and sslmode != "disable" and not any(p.startswith("ssl=") for p in out):
            out.append("ssl=require")
        return base + ("?" + "&".join(out) if out else "")

    @property
    def database_is_pooled(self) -> bool:
        """Neon's pooled address runs PgBouncer in transaction mode."""
        return "-pooler." in self.database_url

    @property
    def schema_database_url(self) -> str:
        """Where start-up table creation runs: never through PgBouncer."""
        if self.database_url_unpooled:
            return self.database_url_unpooled
        return self.database_url.replace("-pooler.", ".", 1)

    @field_validator("cors_origins")
    @classmethod
    def _strip_origins(cls, v: str) -> str:
        return v.strip()

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def reminder_cadence(self) -> list[int]:
        return sorted(
            (int(d.strip()) for d in self.reminder_cadence_days.split(",") if d.strip()),
            reverse=True,
        )

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() in {"production", "prod"}

    def portal_login_url(self, event_ref: object) -> str:
        """Guest sign-in link for one wedding (its code or id) on the website."""
        return f"{self.public_app_url.rstrip('/')}/signin?event={event_ref}"

    def whatsapp_problems(self) -> list[str]:
        """Why WhatsApp messages would not reach guests. Empty means ready."""
        problems: list[str] = []
        if self.whatsapp_provider == "mock":
            problems.append("WHATSAPP_PROVIDER is 'mock': messages are only logged, never sent")
        if self.whatsapp_provider in {"cloud_api", "meta"}:
            if not self.whatsapp_cloud_api_token:
                problems.append("WHATSAPP_CLOUD_API_TOKEN is not set")
            if not self.whatsapp_cloud_phone_number_id:
                problems.append("WHATSAPP_CLOUD_PHONE_NUMBER_ID is not set")
            if not self.whatsapp_app_secret:
                problems.append("WHATSAPP_APP_SECRET is not set (needed to trust incoming replies)")
            if not self.whatsapp_otp_template:
                problems.append("WHATSAPP_OTP_TEMPLATE is not set: guests cannot receive login codes")
            if not self.whatsapp_rsvp_template:
                problems.append("WHATSAPP_RSVP_TEMPLATE is not set: reminders reach only guests who messaged in the last 24h")
        return problems

    def production_problems(self) -> list[str]:
        """Settings that are unsafe to run in production. Empty means OK."""
        defaults = type(self).model_fields
        problems: list[str] = []
        for name in (
            "jwt_secret",
            "notification_webhook_token",
            "whatsapp_webhook_verify_token",
        ):
            if getattr(self, name) == defaults[name].default:
                problems.append(f"{name.upper()} is still the development default")
        if len(self.jwt_secret) < 32:
            problems.append("JWT_SECRET must be at least 32 characters")
        if self.debug:
            problems.append("DEBUG must be false")
        if self.otp_dev_echo:
            problems.append("OTP_DEV_ECHO must be false")
        if "*" in self.cors_origin_list:
            problems.append("CORS_ORIGINS must list explicit origins, not *")
        if self.bootstrap_owner_password and len(self.bootstrap_owner_password) < 12:
            problems.append("BOOTSTRAP_OWNER_PASSWORD must be at least 12 characters")
        # Real WhatsApp without the app secret would trust unsigned replies.
        if self.whatsapp_provider in {"cloud_api", "meta"} and not self.whatsapp_app_secret:
            problems.append("WHATSAPP_APP_SECRET is not set (needed to trust incoming replies)")
        # The rest of WhatsApp setup is reported (startup log, Inbox banner), not
        # fatal: staff can work while Meta reviews the templates.
        return problems


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
