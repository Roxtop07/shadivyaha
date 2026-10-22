"""Guest portal: each guest sees and changes only their own data, and saves persist."""

from __future__ import annotations

from sqlalchemy import select

from app.models.enums import RsvpStatus
from app.models.guest import Guest, GuestFunctionRsvp
from tests.conftest import bearer, guest_token


def tok(world, guest_attr="guest_a1"):
    return bearer(guest_token(getattr(world, guest_attr), world.org_a, world.event_a))


async def test_overview_is_the_token_holder(client, world):
    resp = await client.get("/api/v1/portal/overview", headers=tok(world, "guest_a2"))
    assert resp.status_code == 200
    assert resp.json()["guest"]["id"] == str(world.guest_a2)
    assert resp.json()["guest"]["full_name"] == "Guest A2"
    assert resp.json()["guest"]["overall_rsvp_status"] == "pending"


async def test_guest_id_query_param_is_ignored(client, world):
    """The old API took ?guest_id=; it must have no effect now."""
    resp = await client.get(
        f"/api/v1/portal/overview?guest_id={world.guest_a2}", headers=tok(world, "guest_a1")
    )
    assert resp.json()["guest"]["id"] == str(world.guest_a1)


async def test_token_for_guest_of_other_wedding_rejected(client, world):
    """Guest B1 exists, but a token claiming event A for them is not accepted."""
    token = guest_token(world.guest_b1, world.org_a, world.event_a)
    resp = await client.get("/api/v1/portal/overview", headers=bearer(token))
    assert resp.status_code == 403


async def test_rsvp_persists_and_clamps_pax(client, world, session_factory):
    resp = await client.post(
        "/api/v1/portal/rsvp",
        json={
            "function_rsvps": [
                {"function_id": str(world.function_a), "status": "attending", "confirmed_pax": 10}
            ],
            "dietary_preference": "Jain",
        },
        headers=tok(world),
    )
    assert resp.status_code == 200, resp.text
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
        rsvp = (
            await db.execute(select(GuestFunctionRsvp).where(GuestFunctionRsvp.guest_id == world.guest_a1))
        ).scalar_one()
    # Guest A1 was invited with pax=4; asking for 10 must not exceed the invitation.
    assert guest.overall_rsvp_status == RsvpStatus.ATTENDING
    assert guest.rsvp_confirmed_pax == 4
    assert rsvp.confirmed_pax == 4
    assert guest.rsvp_source == "portal"
    assert guest.dietary_preference == "Jain"
    overview = (await client.get("/api/v1/portal/overview", headers=tok(world))).json()
    assert overview["guest"]["overall_rsvp_status"] == "attending"
    assert overview["guest"]["rsvp_confirmed_pax"] == 4


async def test_rsvp_decline_persists(client, world, session_factory):
    resp = await client.post(
        "/api/v1/portal/rsvp",
        json={"function_rsvps": [{"function_id": str(world.function_a), "status": "not_attending"}]},
        headers=tok(world),
    )
    assert resp.status_code == 200
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
    assert guest.overall_rsvp_status == RsvpStatus.NOT_ATTENDING
    assert guest.rsvp_confirmed_pax == 0


async def test_rsvp_for_other_weddings_ceremony_rejected(client, world, session_factory):
    resp = await client.post(
        "/api/v1/portal/rsvp",
        json={"function_rsvps": [{"function_id": str(world.function_b), "status": "attending"}]},
        headers=tok(world),
    )
    assert resp.status_code == 422
    async with session_factory() as db:
        rows = (await db.execute(select(GuestFunctionRsvp))).scalars().all()
    assert rows == []


async def test_travel_round_trip(client, world):
    empty = await client.get("/api/v1/portal/travel", headers=tok(world))
    assert empty.json()["arrival_date"] == ""

    saved = await client.post(
        "/api/v1/portal/travel",
        json={
            "arrival_date": "2026-11-30",
            "arrival_time": "10:15",
            "mode": "flight",
            "origin_city": "Pune",
            "service_number": "6E-123",
            "pax_travelling": 9,
        },
        headers=tok(world),
    )
    assert saved.status_code == 200, saved.text

    back = (await client.get("/api/v1/portal/travel", headers=tok(world))).json()
    assert back["arrival_date"] == "2026-11-30"
    assert back["origin_city"] == "Pune"
    assert back["service_number"] == "6E-123"
    assert back["pax_travelling"] == 4  # clamped to the 4 invited

    other = (await client.get("/api/v1/portal/travel", headers=tok(world, "guest_a2"))).json()
    assert other["arrival_date"] == ""


async def test_travel_rejects_bad_date(client, world):
    resp = await client.post(
        "/api/v1/portal/travel",
        json={"arrival_date": "next tuesday", "origin_city": "Pune"},
        headers=tok(world),
    )
    assert resp.status_code == 422


async def test_document_upload_is_honestly_unavailable(client, world):
    resp = await client.post("/api/v1/portal/documents", json={}, headers=tok(world))
    assert resp.status_code == 503
    listed = await client.get("/api/v1/portal/documents", headers=tok(world))
    assert listed.json() == []


async def test_room_not_assigned_shows_no_fake_room(client, world):
    resp = await client.get("/api/v1/portal/room", headers=tok(world))
    body = resp.json()
    assert body["is_assigned"] is False
    assert body["room_number"] is None
    assert body["hospitality_phone"] == "+91 90000 00000"
