"""Team & roles: staff accounts the master (owner) manages."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.enums import StaffRole


class TeamWedding(BaseModel):
    id: uuid.UUID
    name: str


class TeamDepartment(BaseModel):
    id: uuid.UUID
    name: str
    event_id: uuid.UUID
    is_head: bool = False


class TeamMemberOut(BaseModel):
    id: uuid.UUID
    full_name: str
    email: str
    phone: str | None = None
    role: StaffRole
    is_active: bool
    last_login_at: datetime | None = None
    weddings: list[TeamWedding] = []
    departments: list[TeamDepartment] = []


class TeamMemberCreated(TeamMemberOut):
    #: Shown once. Only its hash is stored.
    temporary_password: str


class TeamMemberIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=24)
    role: StaffRole
    event_ids: list[uuid.UUID] = Field(default_factory=list, max_length=100)
    department_ids: list[uuid.UUID] = Field(default_factory=list, max_length=100)


class TeamMemberPatch(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    phone: str | None = Field(default=None, max_length=24)
    role: StaffRole | None = None
    is_active: bool | None = None
    event_ids: list[uuid.UUID] | None = Field(default=None, max_length=100)
    department_ids: list[uuid.UUID] | None = Field(default=None, max_length=100)


class PasswordReset(BaseModel):
    temporary_password: str
