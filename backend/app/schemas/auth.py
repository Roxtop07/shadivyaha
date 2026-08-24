"""Auth request/response bodies."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.enums import Principal, StaffRole
from app.schemas.common import ORMModel
from app.services.phone import InvalidPhoneNumber, normalise_phone


class StaffLoginRequest(BaseModel):
    email: EmailStr
    password: Annotated[str, Field(min_length=1, max_length=200)]


class ClientLoginRequest(BaseModel):
    email: EmailStr
    password: Annotated[str, Field(min_length=1, max_length=200)]


class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_at: datetime
    principal: PrincipalInfo


class PrincipalInfo(ORMModel):
    kind: Principal
    id: uuid.UUID
    label: str
    organization_id: uuid.UUID
    scopes: list[str]
    #: Guest tokens only — the wedding this session is pinned to.
    event_id: uuid.UUID | None = None
    role: StaffRole | None = None


class OtpRequestBody(BaseModel):
    """Guest asks for a login code.

    ``event_id`` is required: the same phone number can legitimately be a guest
    at two weddings run by the same company, and a code must be scoped to one.
    """

    event_id: uuid.UUID
    phone: Annotated[str, Field(min_length=6, max_length=24)]

    @field_validator("phone")
    @classmethod
    def _normalise(cls, v: str) -> str:
        try:
            normalised = normalise_phone(v)
        except InvalidPhoneNumber as exc:
            raise ValueError(str(exc)) from exc
        if not normalised:
            raise ValueError("Phone number is required")
        return normalised


class OtpRequestResponse(BaseModel):
    """Deliberately identical whether or not the phone matched a guest."""

    detail: str
    masked_phone: str
    expires_at: datetime
    resend_after_seconds: int
    #: Populated only when OTP_DEV_ECHO is on outside production.
    dev_code: str | None = None


class OtpVerifyBody(BaseModel):
    event_id: uuid.UUID
    phone: Annotated[str, Field(min_length=6, max_length=24)]
    code: Annotated[str, Field(min_length=4, max_length=10)]

    @field_validator("phone")
    @classmethod
    def _normalise(cls, v: str) -> str:
        try:
            normalised = normalise_phone(v)
        except InvalidPhoneNumber as exc:
            raise ValueError(str(exc)) from exc
        if not normalised:
            raise ValueError("Phone number is required")
        return normalised

    @field_validator("code")
    @classmethod
    def _digits(cls, v: str) -> str:
        stripped = v.strip().replace(" ", "")
        if not stripped.isdigit():
            raise ValueError("Code must be numeric")
        return stripped


class GuestSessionResponse(TokenResponse):
    """Guest login result, with just enough context to render the portal shell."""

    guest_name: str
    event_name: str
    event_code: str


TokenResponse.model_rebuild()
