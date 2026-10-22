"""RBAC matrix: every API route, every principal kind.

``MATRIX`` is the explicit access contract. A route that exists in the app but
has no row here fails ``test_every_route_has_an_rbac_row`` — a new endpoint
without a decided policy is a failing build, not a warning.
"""

from __future__ import annotations

import uuid

import pytest
from fastapi.routing import APIRoute

from app.main import app
from app.models.enums import StaffRole
from tests.conftest import bearer, client_token, guest_token, staff_token

OPEN = "open"  # no token needed (login, webhook with its own signature, health)
ANY_AUTH = "any_authenticated"
STAFF = "staff"  # any staff role assigned to the wedding
COORDINATOR = "coordinator"  # owner or coordinator
HOSPITALITY = "hospitality"  # owner, coordinator or hospitality
OWNER = "owner"  # owner only (destructive actions)
VENDOR = "vendor"  # owner or vendor manager (vendor money and procurement)
GUEST = "guest"

E = "/api/v1/admin/events/{event_id}"

MATRIX: dict[tuple[str, str], str] = {
    ("GET", "/"): OPEN,
    ("GET", "/health"): OPEN,
    # auth
    ("POST", "/api/v1/auth/staff/login"): OPEN,
    ("POST", "/api/v1/auth/client/login"): OPEN,
    ("POST", "/api/v1/auth/guest/otp/request"): OPEN,
    ("POST", "/api/v1/auth/guest/otp/verify"): OPEN,
    ("GET", "/api/v1/auth/me"): ANY_AUTH,
    # provider webhook: authenticated by signature/token, see test_webhook.py
    ("GET", "/api/v1/whatsapp/webhook"): OPEN,
    ("POST", "/api/v1/whatsapp/webhook"): OPEN,
    # admin
    ("GET", "/api/v1/admin/events"): STAFF,
    ("POST", "/api/v1/admin/events"): OWNER,
    ("GET", "/api/v1/admin/events/staff/list"): STAFF,
    ("POST", "/api/v1/admin/events/staff/assign-role"): OWNER,
    ("GET", E): STAFF,
    ("PATCH", E): OWNER,
    ("DELETE", E): OWNER,
    ("GET", f"{E}/audit"): STAFF,
    ("GET", f"{E}/guests"): STAFF,
    ("POST", f"{E}/guests"): COORDINATOR,
    ("PATCH", f"{E}/guests/{{guest_id}}"): HOSPITALITY,
    ("DELETE", f"{E}/guests/{{guest_id}}"): OWNER,
    ("POST", f"{E}/guests/import"): COORDINATOR,
    ("POST", f"{E}/guests/{{guest_id}}/remind"): COORDINATOR,
    ("GET", f"{E}/travel/pickups"): STAFF,
    ("PATCH", f"{E}/travel/pickups/{{pickup_id}}/trip"): HOSPITALITY,
    ("POST", f"{E}/travel/pickups/{{pickup_id}}/sop/{{sop_code}}"): HOSPITALITY,
    ("POST", f"{E}/travel/pickups/{{pickup_id}}/status"): HOSPITALITY,
    ("POST", f"{E}/travel/pickups/{{pickup_id}}/assign"): HOSPITALITY,
    ("GET", f"{E}/travel/sheet"): STAFF,
    # planning: tasks, minutes, ceremonies, timeline
    ("GET", f"{E}/tasks"): STAFF,
    ("POST", f"{E}/tasks"): STAFF,
    ("PATCH", f"{E}/tasks/{{task_id}}"): STAFF,
    ("DELETE", f"{E}/tasks/{{task_id}}"): COORDINATOR,
    ("GET", f"{E}/minutes"): STAFF,
    ("GET", f"{E}/minutes/export"): STAFF,
    ("POST", f"{E}/minutes"): COORDINATOR,
    ("PATCH", f"{E}/minutes/{{minute_id}}"): COORDINATOR,
    ("DELETE", f"{E}/minutes/{{minute_id}}"): OWNER,
    ("POST", f"{E}/ceremonies"): COORDINATOR,
    ("PATCH", f"{E}/ceremonies/{{function_id}}"): COORDINATOR,
    ("DELETE", f"{E}/ceremonies/{{function_id}}"): OWNER,
    ("GET", f"{E}/timeline"): STAFF,
    ("GET", f"{E}/departments"): STAFF,
    ("POST", f"{E}/departments"): OWNER,
    ("PATCH", f"{E}/departments/{{department_id}}"): OWNER,
    ("DELETE", f"{E}/departments/{{department_id}}"): OWNER,
    # team & roles (the master manages staff accounts)
    ("GET", "/api/v1/admin/team"): OWNER,
    ("POST", "/api/v1/admin/team"): OWNER,
    ("PATCH", "/api/v1/admin/team/{staff_id}"): OWNER,
    ("POST", "/api/v1/admin/team/{staff_id}/reset-password"): OWNER,
    # vendor directory, per-wedding vendor selection, procurement
    ("GET", "/api/v1/admin/vendors"): VENDOR,
    ("POST", "/api/v1/admin/vendors"): VENDOR,
    ("PATCH", "/api/v1/admin/vendors/{vendor_id}"): VENDOR,
    ("GET", "/api/v1/admin/vendors/categories"): VENDOR,
    ("POST", "/api/v1/admin/vendors/categories"): VENDOR,
    ("GET", f"{E}/vendor-bookings"): VENDOR,
    ("POST", f"{E}/vendor-bookings"): VENDOR,
    ("PATCH", f"{E}/vendor-bookings/{{booking_id}}"): VENDOR,
    ("DELETE", f"{E}/vendor-bookings/{{booking_id}}"): OWNER,
    ("GET", f"{E}/vendor-bookings/{{booking_id}}/items"): VENDOR,
    ("POST", f"{E}/vendor-bookings/{{booking_id}}/items"): VENDOR,
    ("PATCH", f"{E}/procurement/{{item_id}}"): VENDOR,
    ("DELETE", f"{E}/procurement/{{item_id}}"): VENDOR,
    # vehicle master (company-wide)
    ("GET", "/api/v1/admin/fleet/vehicles"): STAFF,
    ("POST", "/api/v1/admin/fleet/vehicles"): HOSPITALITY,
    ("PATCH", "/api/v1/admin/fleet/vehicles/{vehicle_id}"): HOSPITALITY,
    ("GET", "/api/v1/admin/fleet/drivers"): STAFF,
    ("POST", "/api/v1/admin/fleet/drivers"): HOSPITALITY,
    ("PATCH", "/api/v1/admin/fleet/drivers/{driver_id}"): HOSPITALITY,
    ("GET", f"{E}/rooms"): STAFF,
    ("POST", f"{E}/rooms/assign"): HOSPITALITY,
    ("POST", f"{E}/rooms/vacate"): OWNER,
    ("POST", f"{E}/rooms/hotels"): HOSPITALITY,
    ("PATCH", f"{E}/rooms/hotels/{{venue_id}}"): HOSPITALITY,
    ("POST", f"{E}/rooms/hotels/{{venue_id}}/rooms"): HOSPITALITY,
    ("POST", f"{E}/rooms/hotels/{{venue_id}}/rooms/bulk"): HOSPITALITY,
    ("PATCH", f"{E}/rooms/rooms/{{room_id}}"): HOSPITALITY,
    ("GET", f"{E}/notifications"): STAFF,
    ("POST", f"{E}/notifications"): STAFF,
    ("POST", f"{E}/notifications/{{notification_id}}/read"): STAFF,
    ("POST", f"{E}/notifications/mark-all-read"): STAFF,
    ("POST", f"{E}/whatsapp/trigger-rsvp-reminders"): HOSPITALITY,
    ("POST", f"{E}/whatsapp/trigger-room-alert/{{guest_id}}"): HOSPITALITY,
    ("POST", f"{E}/whatsapp/trigger-pickup-alert/{{guest_id}}"): HOSPITALITY,
    ("POST", f"{E}/whatsapp/send-to-guest"): COORDINATOR,
    ("GET", f"{E}/whatsapp/status"): STAFF,
    # guest portal
    ("GET", "/api/v1/portal/overview"): GUEST,
    ("GET", "/api/v1/portal/travel"): GUEST,
    ("POST", "/api/v1/portal/travel"): GUEST,
    ("GET", "/api/v1/portal/rsvp"): GUEST,
    ("POST", "/api/v1/portal/rsvp"): GUEST,
    ("GET", "/api/v1/portal/room"): GUEST,
    ("GET", "/api/v1/portal/pickup"): GUEST,
    ("GET", "/api/v1/portal/documents"): GUEST,
    ("POST", "/api/v1/portal/documents"): GUEST,
}

STAFF_POLICIES = {STAFF, COORDINATOR, HOSPITALITY, OWNER, VENDOR}


def app_routes() -> set[tuple[str, str]]:
    found = set()
    for route in app.routes:
        if isinstance(route, APIRoute):
            for method in route.methods:
                found.add((method, route.path))
    return found


def rows(*policies: str) -> list[tuple[str, str]]:
    return sorted(k for k, v in MATRIX.items() if v in policies)


def fill(path: str, world) -> str:
    return path.format(
        event_id=world.event_a,
        guest_id=world.guest_a1,
        pickup_id=uuid.uuid4(),
        sop_code="sop",
        notification_id=uuid.uuid4(),
        venue_id=uuid.uuid4(),
        room_id=uuid.uuid4(),
        vehicle_id=uuid.uuid4(),
        driver_id=uuid.uuid4(),
        task_id=uuid.uuid4(),
        vendor_id=uuid.uuid4(),
        booking_id=uuid.uuid4(),
        item_id=uuid.uuid4(),
        minute_id=uuid.uuid4(),
        function_id=uuid.uuid4(),
        department_id=uuid.uuid4(),
        staff_id=uuid.uuid4(),
    )


def test_every_route_has_an_rbac_row():
    missing = app_routes() - set(MATRIX)
    assert not missing, f"Routes without an RBAC decision: {sorted(missing)}"


def test_matrix_has_no_stale_rows():
    stale = set(MATRIX) - app_routes()
    assert not stale, f"RBAC rows for routes that no longer exist: {sorted(stale)}"


@pytest.mark.parametrize("method,path", rows(*STAFF_POLICIES, GUEST, ANY_AUTH))
async def test_no_token_is_401(client, world, method, path):
    resp = await client.request(method, fill(path, world))
    assert resp.status_code == 401, resp.text


@pytest.mark.parametrize("method,path", rows(*STAFF_POLICIES, GUEST, ANY_AUTH))
async def test_forged_token_is_401(client, world, method, path):
    headers = bearer("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.invalid-signature")
    resp = await client.request(method, fill(path, world), headers=headers)
    assert resp.status_code == 401, resp.text


@pytest.mark.parametrize("method,path", rows(*STAFF_POLICIES))
async def test_guest_token_denied_on_staff_routes(client, world, method, path):
    token = guest_token(world.guest_a1, world.org_a, world.event_a)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", rows(*STAFF_POLICIES))
async def test_client_token_denied_on_staff_routes(client, world, method, path):
    token = client_token(world.client_a, world.org_a)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", rows(GUEST))
async def test_staff_token_denied_on_guest_routes(client, world, method, path):
    token = staff_token(world.owner_a, world.org_a, StaffRole.OWNER)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", rows(GUEST))
async def test_client_token_denied_on_guest_routes(client, world, method, path):
    token = client_token(world.client_a, world.org_a)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", [r for r in rows(*STAFF_POLICIES) if "{event_id}" in r[1]])
async def test_other_company_staff_gets_404(client, world, method, path):
    token = staff_token(world.owner_b, world.org_b, StaffRole.OWNER)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 404, resp.text


@pytest.mark.parametrize("method,path", [r for r in rows(*STAFF_POLICIES) if "{event_id}" in r[1]])
async def test_unassigned_staff_gets_404(client, world, method, path):
    token = staff_token(world.unassigned_coordinator_a, world.org_a, StaffRole.COORDINATOR)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 404, resp.text


@pytest.mark.parametrize("method,path", rows(OWNER))
@pytest.mark.parametrize("who", ["coordinator_a", "hospitality_a", "vendor_manager_a"])
async def test_owner_routes_reject_lesser_roles(client, world, method, path, who):
    role = {
        "coordinator_a": StaffRole.COORDINATOR,
        "hospitality_a": StaffRole.HOSPITALITY,
        "vendor_manager_a": StaffRole.VENDOR_MANAGER,
    }[who]
    token = staff_token(getattr(world, who), world.org_a, role)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", rows(COORDINATOR))
@pytest.mark.parametrize("who", ["hospitality_a", "vendor_manager_a"])
async def test_coordinator_routes_reject_lesser_roles(client, world, method, path, who):
    role = {"hospitality_a": StaffRole.HOSPITALITY, "vendor_manager_a": StaffRole.VENDOR_MANAGER}[who]
    token = staff_token(getattr(world, who), world.org_a, role)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", rows(HOSPITALITY))
async def test_hospitality_routes_reject_vendor_manager(client, world, method, path):
    token = staff_token(world.vendor_manager_a, world.org_a, StaffRole.VENDOR_MANAGER)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", rows(VENDOR))
@pytest.mark.parametrize("who", ["coordinator_a", "hospitality_a"])
async def test_vendor_routes_reject_other_roles(client, world, method, path, who):
    role = {"coordinator_a": StaffRole.COORDINATOR, "hospitality_a": StaffRole.HOSPITALITY}[who]
    token = staff_token(getattr(world, who), world.org_a, role)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 403, resp.text


@pytest.mark.parametrize("method,path", [r for r in rows(VENDOR) if r[0] == "GET" and "{" not in r[1].replace("{event_id}", "")])
@pytest.mark.parametrize("who,role", [("owner_a", StaffRole.OWNER), ("vendor_manager_a", StaffRole.VENDOR_MANAGER)])
async def test_vendor_roles_can_read(client, world, method, path, who, role):
    token = staff_token(getattr(world, who), world.org_a, role)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 200, resp.text


@pytest.mark.parametrize("method,path", [r for r in rows(*(STAFF_POLICIES - {VENDOR, OWNER})) if r[0] == "GET"])
@pytest.mark.parametrize(
    "who,role",
    [("owner_a", StaffRole.OWNER), ("coordinator_a", StaffRole.COORDINATOR),
     ("hospitality_a", StaffRole.HOSPITALITY), ("vendor_manager_a", StaffRole.VENDOR_MANAGER)],
)
async def test_assigned_staff_can_read(client, world, method, path, who, role):
    token = staff_token(getattr(world, who), world.org_a, role)
    resp = await client.request(method, fill(path, world), headers=bearer(token))
    assert resp.status_code == 200, resp.text


async def test_event_list_only_shows_own_company(client, world):
    token = staff_token(world.owner_a, world.org_a, StaffRole.OWNER)
    resp = await client.get("/api/v1/admin/events", headers=bearer(token))
    assert resp.status_code == 200
    assert {e["id"] for e in resp.json()} == {str(world.event_a)}


async def test_unassigned_staff_sees_no_events(client, world):
    token = staff_token(world.unassigned_coordinator_a, world.org_a, StaffRole.COORDINATOR)
    resp = await client.get("/api/v1/admin/events", headers=bearer(token))
    assert resp.status_code == 200
    assert resp.json() == []


async def test_coordinator_cannot_touch_guest_of_another_wedding(client, world):
    """Path says event A, guest id belongs to event B: must not be found."""
    token = staff_token(world.coordinator_a, world.org_a, StaffRole.COORDINATOR)
    resp = await client.post(
        f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_b1}/remind",
        headers=bearer(token),
    )
    assert resp.status_code == 404, resp.text


async def test_coordinator_can_create_guest(client, world):
    token = staff_token(world.coordinator_a, world.org_a, StaffRole.COORDINATOR)
    resp = await client.post(
        f"/api/v1/admin/events/{world.event_a}/guests",
        json={"full_name": "New Guest", "phone": "+919844444444", "pax": 2},
        headers=bearer(token),
    )
    assert resp.status_code == 201, resp.text


async def test_import_normalises_phones_and_never_invents_data(client, world, session_factory):
    from sqlalchemy import select

    from app.models.guest import Guest
    from app.models.travel import GuestTrip

    token = staff_token(world.coordinator_a, world.org_a, StaffRole.COORDINATOR)
    rows = [
        {"full_name": "Spaced Phone", "phone": "+91 98555 55555"},
        {"full_name": "No Phone"},
        {"phone": "+919866666666"},
        {"full_name": "Duplicate of A1", "phone": "98111 11111"},
        {"full_name": "After Duplicate", "phone": "9877777777", "arrival_date": "2026-11-30"},
    ]
    resp = await client.post(
        f"/api/v1/admin/events/{world.event_a}/guests/import",
        json={"rows": rows},
        headers=bearer(token),
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["imported"] == 2
    assert [e.split(":")[0] for e in body["errors"]] == ["Row 2", "Row 3", "Row 4"]

    async with session_factory() as db:
        spaced = (await db.execute(select(Guest).where(Guest.full_name == "Spaced Phone"))).scalar_one()
        after = (await db.execute(select(Guest).where(Guest.full_name == "After Duplicate"))).scalar_one()
        trips = (await db.execute(select(GuestTrip))).scalars().all()
        phones = set((await db.execute(select(Guest.phone))).scalars())
    assert spaced.phone == "+919855555555"  # E.164, the form OTP login looks up
    assert spaced.primary_arrival_trip_id is None  # no date given: no invented trip
    assert after.phone == "+919877777777"
    assert [t.guest_id for t in trips] == [after.id]
    assert not any(p.startswith("+9199000") for p in phones)
