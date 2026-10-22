"""Team & roles, and wedding departments with department-only staff."""

from __future__ import annotations

import random

import httpx
import pytest

from app.main import app
from app.models.enums import StaffRole
from tests.conftest import bearer, staff_token
from tests.test_flows import coordinator, hospitality, owner

TEAM = "/api/v1/admin/team"


@pytest.fixture
async def client(session_factory):
    # These tests sign in a lot: use an address of their own so they don't use up
    # the shared per-IP login allowance the other test files rely on.
    ip = f"10.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}"
    transport = httpx.ASGITransport(app=app, client=(ip, 4000))
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        yield c


def url(world, suffix):
    return f"/api/v1/admin/events/{world.event_a}{suffix}"


async def login(client, email, password):
    return await client.post("/api/v1/auth/staff/login", json={"email": email, "password": password})


async def add(client, world, **body):
    payload = {"full_name": "Neha Decor", "email": "neha@decor-team.com", "role": "department_staff", **body}
    resp = await client.post(TEAM, json=payload, headers=owner(world))
    assert resp.status_code == 201, resp.text
    return resp.json()


async def test_master_adds_member_who_can_sign_in_with_temporary_password(client, world):
    member = await add(client, world, role="hospitality", phone="98290 11111", event_ids=[str(world.event_a)])
    assert member["role"] == "hospitality"
    assert member["phone"] == "+919829011111"
    assert [w["id"] for w in member["weddings"]] == [str(world.event_a)]
    password = member["temporary_password"]
    assert len(password) >= 12

    resp = await login(client, "NEHA@decor-team.com", password)
    assert resp.status_code == 200, resp.text
    # The password is never shown again.
    team = (await client.get(TEAM, headers=owner(world))).json()
    assert all("temporary_password" not in m for m in team)
    assert "neha@decor-team.com" in {m["email"] for m in team}


async def test_duplicate_email_is_refused(client, world):
    await add(client, world)
    resp = await client.post(TEAM, json={"full_name": "Copy", "email": "Neha@Decor-Team.com", "role": "coordinator"},
                             headers=owner(world))
    assert resp.status_code == 409


async def test_only_the_master_manages_the_team(client, world):
    for headers in (coordinator(world), hospitality(world)):
        assert (await client.get(TEAM, headers=headers)).status_code == 403


async def test_deactivating_ends_open_sessions(client, world):
    member = await add(client, world, role="coordinator", event_ids=[str(world.event_a)])
    token = (await login(client, "neha@decor-team.com", member["temporary_password"])).json()["access_token"]
    assert (await client.get(url(world, "/tasks"), headers=bearer(token))).status_code == 200

    resp = await client.patch(f"{TEAM}/{member['id']}", json={"is_active": False}, headers=owner(world))
    assert resp.json()["is_active"] is False
    assert (await client.get(url(world, "/tasks"), headers=bearer(token))).status_code == 401
    assert (await login(client, "neha@decor-team.com", member["temporary_password"])).status_code == 401


async def test_role_change_needs_a_fresh_sign_in(client, world):
    member = await add(client, world, role="coordinator", event_ids=[str(world.event_a)])
    token = (await login(client, "neha@decor-team.com", member["temporary_password"])).json()["access_token"]
    await client.patch(f"{TEAM}/{member['id']}", json={"role": "hospitality"}, headers=owner(world))
    resp = await client.get(url(world, "/tasks"), headers=bearer(token))
    assert resp.status_code == 401 and "role changed" in resp.text


async def test_master_cannot_lock_themselves_out(client, world):
    me = f"{TEAM}/{world.owner_a}"
    assert (await client.patch(me, json={"is_active": False}, headers=owner(world))).status_code == 409
    assert (await client.patch(me, json={"role": "coordinator"}, headers=owner(world))).status_code == 409


async def test_reset_password(client, world):
    member = await add(client, world, role="coordinator")
    new = (await client.post(f"{TEAM}/{member['id']}/reset-password", headers=owner(world))).json()
    assert new["temporary_password"] != member["temporary_password"]
    assert (await login(client, "neha@decor-team.com", member["temporary_password"])).status_code == 401
    assert (await login(client, "neha@decor-team.com", new["temporary_password"])).status_code == 200


async def test_department_with_head_and_members(client, world):
    member = await add(client, world)
    resp = await client.post(
        url(world, "/departments"),
        json={"name": "Decor", "head_staff_id": str(world.coordinator_a), "member_ids": [member["id"]]},
        headers=owner(world),
    )
    assert resp.status_code == 201, resp.text
    dep = resp.json()
    assert dep["head"]["id"] == str(world.coordinator_a)
    assert [m["name"] for m in dep["members"]] == ["Neha Decor"]

    # Adding someone to a department puts them on that wedding.
    team = {m["id"]: m for m in (await client.get(TEAM, headers=owner(world))).json()}
    assert [w["id"] for w in team[member["id"]]["weddings"]] == [str(world.event_a)]
    assert team[member["id"]]["departments"][0]["name"] == "Decor"

    dup = await client.post(url(world, "/departments"), json={"name": "decor"}, headers=owner(world))
    assert dup.status_code == 409

    # Only the master creates or edits departments.
    assert (await client.post(url(world, "/departments"), json={"name": "Lights"}, headers=coordinator(world))).status_code == 403
    assert (await client.patch(url(world, f"/departments/{dep['id']}"), json={"name": "X dept"},
                               headers=coordinator(world))).status_code == 403

    renamed = await client.patch(url(world, f"/departments/{dep['id']}"), json={"name": "Decor & Florals"},
                                 headers=owner(world))
    assert renamed.json()["name"] == "Decor & Florals"


async def test_department_staff_see_only_their_department(client, world):
    member = await add(client, world)
    decor = (await client.post(url(world, "/departments"), json={"name": "Decor", "member_ids": [member["id"]]},
                               headers=owner(world))).json()
    catering = (await client.post(url(world, "/departments"), json={"name": "Catering"},
                                  headers=owner(world))).json()
    for title, dep in (("Mandap flowers", decor), ("Sweets count", catering)):
        resp = await client.post(url(world, "/tasks"), json={"title": title, "department_id": dep["id"],
                                                             "priority": "urgent"}, headers=coordinator(world))
        assert resp.json()["department"] == dep["name"]

    token = (await login(client, "neha@decor-team.com", member["temporary_password"])).json()["access_token"]
    me = bearer(token)
    tasks = (await client.get(url(world, "/tasks"), headers=me)).json()
    assert [t["title"] for t in tasks] == ["Mandap flowers"]
    assert [d["name"] for d in (await client.get(url(world, "/departments"), headers=me)).json()] == ["Decor"]
    timeline = (await client.get(url(world, "/timeline"), headers=me)).json()
    assert "Sweets count" not in {e["title"] for e in timeline}

    # They can move their own task along, not anyone else's.
    other = (await client.get(url(world, "/tasks"), headers=coordinator(world))).json()
    sweets = next(t for t in other if t["title"] == "Sweets count")
    assert (await client.patch(url(world, f"/tasks/{sweets['id']}"), json={"status": "done"},
                               headers=me)).status_code == 404
    mine = tasks[0]
    done = await client.patch(url(world, f"/tasks/{mine['id']}"), json={"status": "done", "priority": "low"},
                              headers=me)
    assert done.json()["status"] == "done" and done.json()["priority"] == "urgent"

    # Not their department: refused. No department: it becomes their own task.
    bad = await client.post(url(world, "/tasks"), json={"title": "x task", "department_id": catering["id"]},
                            headers=me)
    assert bad.status_code == 403
    own = await client.post(url(world, "/tasks"), json={"title": "Call florist"}, headers=me)
    assert own.json()["assignee_staff_id"] == member["id"]

    # Nothing else in the admin API.
    for path in (url(world, "/guests"), url(world, "/travel/pickups"), "/api/v1/admin/vendors", TEAM):
        assert (await client.get(path, headers=me)).status_code == 403, path


async def test_department_staff_token_has_no_scopes(client, world):
    token = staff_token(world.hospitality_a, world.org_a, StaffRole.HOSPITALITY)
    assert (await client.get(url(world, "/departments"), headers=bearer(token))).status_code == 200
