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

    # -- notifications ------------------------------------------------------
    whatsapp_provider: WhatsAppProvider = "mock"
    notification_webhook_token: str = "dev-webhook-token-change-me"
    whatsapp_webhook_verify_token: str = "shaddi_vivah_verify_token_2026"

    # Meta WhatsApp Cloud API (Graph API)
    whatsapp_cloud_api_token: str = ""
    whatsapp_cloud_phone_number_id: str = ""
    whatsapp_cloud_business_account_id: str = ""
    whatsapp_cloud_base_url: str = "https://graph.facebook.com/v20.0"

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


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
