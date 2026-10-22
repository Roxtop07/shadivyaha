"""Shared fixtures: a throwaway SQLite database per test and signed tokens.

Environment is pinned *before* ``app`` is imported, because settings are read
once at import time.
"""

from __future__ import annotations

import os
import uuid
from dataclasses import dataclass
from datetime import date

os.environ.update(
    {
        "APP_ENV": "test",
        "DEBUG": "false",
        "DATABASE_URL": "sqlite+aiosqlite://",
        "WHATSAPP_PROVIDER": "mock",
        "NOTIFICATION_WEBHOOK_TOKEN": "test-webhook-token",
        "OTP_DEV_ECHO": "false",
        "PUBLIC_APP_URL": "https://app.example.test",
    }
)

import httpx  # noqa: E402
import pytest  # noqa: E402
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

import app.middleware.principal_guard as principal_guard  # noqa: E402
from app.database import get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models.base import Base  # noqa: E402
from app.models.enums import EventStatus, Principal, StaffRole  # noqa: E402
from app.models.event import Client, Event, EventFunction  # noqa: E402
from app.models.guest import Guest  # noqa: E402
from app.models.org import EventStaffAssignment, Organization, StaffUser  # noqa: E402
from app.security import CLIENT_SCOPES, GUEST_SCOPES, create_token, scopes_for_role  # noqa: E402


@dataclass
class World:
    """Two companies, each with a wedding; company A also has role-limited staff."""

    org_a: uuid.UUID
    org_b: uuid.UUID
    event_a: uuid.UUID
    event_b: uuid.UUID
    function_a: uuid.UUID
    function_b: uuid.UUID
    guest_a1: uuid.UUID
    guest_a2: uuid.UUID
    guest_b1: uuid.UUID
    owner_a: uuid.UUID
    coordinator_a: uuid.UUID
    hospitality_a: uuid.UUID
    vendor_manager_a: uuid.UUID
    unassigned_coordinator_a: uuid.UUID
    owner_b: uuid.UUID
    client_a: uuid.UUID


@pytest.fixture
async def session_factory():
    # In-memory, one shared connection: nothing touches the disk.
    engine = create_async_engine("sqlite+aiosqlite://", poolclass=StaticPool)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    factory = async_sessionmaker(engine, expire_on_commit=False, autoflush=False)

    async def _get_db():
        async with factory() as session:
            yield session

    app.dependency_overrides[get_db] = _get_db
    original_guard_sessions = principal_guard.SessionLocal
    principal_guard.SessionLocal = factory
    yield factory
    principal_guard.SessionLocal = original_guard_sessions
    app.dependency_overrides.clear()
    await engine.dispose()


@pytest.fixture
async def world(session_factory) -> World:
    ids = {name: uuid.uuid4() for name in World.__dataclass_fields__}
    w = World(**ids)
    client_b = uuid.uuid4()
    async with session_factory() as db:
        db.add_all(
            [
                Organization(id=w.org_a, name="Company A", slug="company-a", is_active=True),
                Organization(id=w.org_b, name="Company B", slug="company-b", is_active=True),
            ]
        )
        await db.flush()

        def staff(sid, org, role, email):
            return StaffUser(
                id=sid, organization_id=org, email=email, full_name=email.split("@")[0],
                phone=None, role=role, password_hash="!unusable", is_active=True,
            )

        db.add_all(
            [
                staff(w.owner_a, w.org_a, StaffRole.OWNER, "owner@a.test"),
                staff(w.coordinator_a, w.org_a, StaffRole.COORDINATOR, "coord@a.test"),
                staff(w.hospitality_a, w.org_a, StaffRole.HOSPITALITY, "hosp@a.test"),
                staff(w.vendor_manager_a, w.org_a, StaffRole.VENDOR_MANAGER, "vendor@a.test"),
                staff(w.unassigned_coordinator_a, w.org_a, StaffRole.COORDINATOR, "other@a.test"),
                staff(w.owner_b, w.org_b, StaffRole.OWNER, "owner@b.test"),
                Client(
                    id=w.client_a, organization_id=w.org_a, display_name="Client A",
                    primary_contact_name="Client Contact", email="client@a.test",
                    phone="+919800000001", password_hash=None, is_active=True,
                ),
                Client(
                    id=client_b, organization_id=w.org_b, display_name="Client B",
                    primary_contact_name="Client Contact", email="client@b.test",
                    phone="+919800000002", password_hash=None, is_active=True,
                ),
            ]
        )
        await db.flush()

        def event(eid, org, code, client=None):
            return Event(
                id=eid, organization_id=org, client_id=client, name=f"Wedding {code}", code=code,
                bride_name="Bride", groom_name="Groom", status=EventStatus.PLANNING,
                start_date=date(2026, 12, 1), end_date=date(2026, 12, 3),
                hospitality_contact_phone="+91 90000 00000",
            )

        db.add_all(
            [event(w.event_a, w.org_a, "A-2026", w.client_a), event(w.event_b, w.org_b, "B-2026", client_b)]
        )
        await db.flush()

        def function(fid, eid, slug):
            return EventFunction(
                id=fid, event_id=eid, name=slug.title(), slug=slug, sequence=1,
                function_date=date(2026, 12, 1), rsvp_required=True, is_guest_visible=True,
            )

        def guest(gid, eid, name, phone, pax):
            return Guest(
                id=gid, event_id=eid, full_name=name, phone=phone, pax=pax, portal_enabled=True,
            )

        db.add_all(
            [
                function(w.function_a, w.event_a, "sangeet"),
                function(w.function_b, w.event_b, "haldi"),
                guest(w.guest_a1, w.event_a, "Guest A1", "+919811111111", 4),
                guest(w.guest_a2, w.event_a, "Guest A2", "+919822222222", 2),
                guest(w.guest_b1, w.event_b, "Guest B1", "+919833333333", 3),
            ]
        )
        db.add_all(
            [
                EventStaffAssignment(event_id=w.event_a, staff_user_id=sid, role_on_event=role)
                for sid, role in (
                    (w.coordinator_a, StaffRole.COORDINATOR),
                    (w.hospitality_a, StaffRole.HOSPITALITY),
                    (w.vendor_manager_a, StaffRole.VENDOR_MANAGER),
                )
            ]
        )
        await db.commit()
    return w


def staff_token(staff_id: uuid.UUID, org_id: uuid.UUID, role: StaffRole) -> str:
    token, _ = create_token(
        kind=Principal.STAFF, subject_id=staff_id, organization_id=org_id,
        scopes=scopes_for_role(role), extra_claims={"role": role.value},
    )
    return token


def guest_token(guest_id: uuid.UUID, org_id: uuid.UUID, event_id: uuid.UUID) -> str:
    token, _ = create_token(
        kind=Principal.GUEST, subject_id=guest_id, organization_id=org_id,
        scopes=GUEST_SCOPES, event_id=event_id,
    )
    return token


def client_token(client_id: uuid.UUID, org_id: uuid.UUID) -> str:
    token, _ = create_token(
        kind=Principal.CLIENT, subject_id=client_id, organization_id=org_id, scopes=CLIENT_SCOPES,
    )
    return token


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def client(session_factory):
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
