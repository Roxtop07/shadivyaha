"""End-to-end behaviour of the three launch flows: RSVP, room allotment, travel."""

from __future__ import annotations

import uuid
from datetime import date

import pytest
from sqlalchemy import select

from app.models.enums import RsvpStatus, StaffRole, TripDirection
from app.models.guest import Guest
from app.models.travel import GuestTrip
from app.models.venue import EventVenue, RoomAllocation, Venue, VenueRoom
from app.services.notifications.automation import trigger_pickup_driver_alert
from app.services.notifications.mock import MockWhatsAppProvider
from tests.conftest import bearer, guest_token, staff_token


def owner(world):
    return bearer(staff_token(world.owner_a, world.org_a, StaffRole.OWNER))


def coordinator(world):
    return bearer(staff_token(world.coordinator_a, world.org_a, StaffRole.COORDINATOR))


def hospitality(world):
    return bearer(staff_token(world.hospitality_a, world.org_a, StaffRole.HOSPITALITY))


def guest(world, attr="guest_a1"):
    return bearer(guest_token(getattr(world, attr), world.org_a, world.event_a))


# ---------------------------------------------------------------------------
# RSVP
# ---------------------------------------------------------------------------


async def test_rsvp_form_reopens_with_saved_answers(client, world):
    before = (await client.get("/api/v1/portal/rsvp", headers=guest(world))).json()
    assert before["function_rsvps"] == []
    assert before["responded_at"] is None

    await client.post(
        "/api/v1/portal/rsvp",
        json={
            "function_rsvps": [
                {"function_id": str(world.function_a), "status": "not_attending"}
            ],
            "dietary_preference": "Vegan",
        },
        headers=guest(world),
    )
    after = (await client.get("/api/v1/portal/rsvp", headers=guest(world))).json()
    assert after["function_rsvps"] == [
        {"function_id": str(world.function_a), "status": "not_attending", "confirmed_pax": 0, "note": None}
    ]
    assert after["dietary_preference"] == "Vegan"
    assert after["responded_at"] is not None

    # Another guest of the same wedding sees only their own (empty) answers.
    other = (await client.get("/api/v1/portal/rsvp", headers=guest(world, "guest_a2"))).json()
    assert other["function_rsvps"] == []


async def test_changing_rsvp_updates_rather_than_duplicates(client, world, session_factory):
    for status_value in ("attending", "not_attending", "attending"):
        resp = await client.post(
            "/api/v1/portal/rsvp",
            json={"function_rsvps": [{"function_id": str(world.function_a), "status": status_value, "confirmed_pax": 2}]},
            headers=guest(world),
        )
        assert resp.status_code == 200
    state = (await client.get("/api/v1/portal/rsvp", headers=guest(world))).json()
    assert len(state["function_rsvps"]) == 1
    assert state["function_rsvps"][0]["status"] == "attending"
    assert state["function_rsvps"][0]["confirmed_pax"] == 2


async def test_coordinator_sees_guest_rsvp_in_guest_list(client, world):
    await client.post(
        "/api/v1/portal/rsvp",
        json={"function_rsvps": [{"function_id": str(world.function_a), "status": "attending", "confirmed_pax": 3}]},
        headers=guest(world),
    )
    guests = (
        await client.get(f"/api/v1/admin/events/{world.event_a}/guests", headers=coordinator(world))
    ).json()
    a1 = next(g for g in guests if g["id"] == str(world.guest_a1))
    assert a1["overall_rsvp_status"] == "attending"
    assert a1["rsvp_confirmed_pax"] == 3


# ---------------------------------------------------------------------------
# Room allotment
# ---------------------------------------------------------------------------


@pytest.fixture
async def hotel(session_factory, world):
    """Hotel booked for wedding A with rooms 101 and 102, plus an unbooked hotel."""
    ids = {k: uuid.uuid4() for k in ("venue", "other_venue", "r101", "r102", "r_other")}
    async with session_factory() as db:
        db.add_all(
            [
                Venue(id=ids["venue"], organization_id=world.org_a, name="Lake Palace", slug="lake-palace"),
                Venue(id=ids["other_venue"], organization_id=world.org_a, name="Not Booked", slug="not-booked"),
            ]
        )
        await db.flush()
        db.add_all(
            [
                VenueRoom(id=ids["r101"], venue_id=ids["venue"], room_number="101", max_occupancy=4),
                VenueRoom(id=ids["r102"], venue_id=ids["venue"], room_number="102", max_occupancy=2),
                VenueRoom(id=ids["r_other"], venue_id=ids["other_venue"], room_number="101"),
                EventVenue(event_id=world.event_a, venue_id=ids["venue"]),
            ]
        )
        await db.commit()
    return ids


def rooms_url(world, suffix=""):
    return f"/api/v1/admin/events/{world.event_a}/rooms{suffix}"


async def assign(client, world, room_id, guest_id, **extra):
    return await client.post(
        rooms_url(world, "/assign"),
        json={"room_id": str(room_id), "guest_id": str(guest_id), **extra},
        headers=coordinator(world),
    )


async def allocations(session_factory):
    async with session_factory() as db:
        return (await db.execute(select(RoomAllocation))).scalars().all()


async def test_grid_shows_only_hotels_booked_for_the_wedding(client, world, hotel):
    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    assert [v["name"] for v in grid["venues"]] == ["Lake Palace"]
    assert {g["id"] for g in grid["unassignedGuests"]} == {str(world.guest_a1), str(world.guest_a2)}


async def test_unassigned_list_skips_declined_and_no_accommodation(client, world, hotel, session_factory):
    async with session_factory() as db:
        a1 = await db.get(Guest, world.guest_a1)
        a2 = await db.get(Guest, world.guest_a2)
        a1.overall_rsvp_status = RsvpStatus.NOT_ATTENDING
        a2.needs_accommodation = False
        await db.commit()
    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    assert grid["unassignedGuests"] == []


async def test_assign_then_guest_sees_room(client, world, hotel):
    resp = await assign(client, world, hotel["r101"], world.guest_a1)
    assert resp.status_code == 200, resp.text

    room = (await client.get("/api/v1/portal/room", headers=guest(world))).json()
    assert room["is_assigned"] is True
    assert room["room_number"] == "101"
    assert room["hotel_name"] == "Lake Palace"
    assert room["check_in_date"] == "Dec 01, 2026"  # event start date from the fixture

    other = (await client.get("/api/v1/portal/room", headers=guest(world, "guest_a2"))).json()
    assert other["is_assigned"] is False


async def test_occupied_room_is_not_double_booked(client, world, hotel, session_factory):
    assert (await assign(client, world, hotel["r101"], world.guest_a1)).status_code == 200
    clash = await assign(client, world, hotel["r101"], world.guest_a2)
    assert clash.status_code == 409
    assert "Guest A1" in clash.json()["detail"]
    allocs = await allocations(session_factory)
    assert [(a.room_label, a.guest_id) for a in allocs] == [("101", world.guest_a1)]


async def test_replace_moves_previous_guest_back_to_unassigned(client, world, hotel, session_factory):
    await assign(client, world, hotel["r101"], world.guest_a1)
    resp = await assign(client, world, hotel["r101"], world.guest_a2, replace_existing=True)
    assert resp.status_code == 200
    assert resp.json()["replaced_guest_name"] == "Guest A1"
    allocs = await allocations(session_factory)
    assert [(a.room_label, a.guest_id) for a in allocs] == [("101", world.guest_a2)]
    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    assert [g["id"] for g in grid["unassignedGuests"]] == [str(world.guest_a1)]


async def test_assigning_a_roomed_guest_moves_them(client, world, hotel, session_factory):
    await assign(client, world, hotel["r101"], world.guest_a1)
    resp = await assign(client, world, hotel["r102"], world.guest_a1)
    assert resp.status_code == 200
    assert resp.json()["moved_from_room"] == "101"
    allocs = await allocations(session_factory)
    assert [(a.room_label, a.guest_id) for a in allocs] == [("102", world.guest_a1)]


async def test_vacate_frees_room(client, world, hotel, session_factory):
    await assign(client, world, hotel["r101"], world.guest_a1)
    # Coordinator attempting to vacate must receive 403 Forbidden
    coord_resp = await client.post(
        rooms_url(world, "/vacate"), json={"room_id": str(hotel["r101"])}, headers=coordinator(world)
    )
    assert coord_resp.status_code == 403
    # Owner vacating succeeds
    resp = await client.post(
        rooms_url(world, "/vacate"), json={"room_id": str(hotel["r101"])}, headers=owner(world)
    )
    assert resp.status_code == 200
    assert resp.json()["released_guest_names"] == ["Guest A1"]
    assert await allocations(session_factory) == []
    again = await client.post(
        rooms_url(world, "/vacate"), json={"room_id": str(hotel["r101"])}, headers=owner(world)
    )
    assert again.status_code == 404


async def test_room_in_unbooked_hotel_rejected(client, world, hotel, session_factory):
    resp = await assign(client, world, hotel["r_other"], world.guest_a1)
    assert resp.status_code == 404
    assert await allocations(session_factory) == []


async def test_grid_allocation_matches_room_by_id_not_number(client, world, hotel):
    """Both hotels have a room 101; only the booked hotel's room may show the guest."""
    await assign(client, world, hotel["r101"], world.guest_a1)
    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    assert [(a["room_id"], a["guest_name"]) for a in grid["allocations"]] == [
        (str(hotel["r101"]), "Guest A1")
    ]


async def test_hotel_keeps_country_state_and_city(client, world):
    resp = await client.post(
        rooms_url(world, "/hotels"),
        json={
            "name": "Taj Lake Palace",
            "venue_type": "Palace / Heritage",
            "country": "in",
            "state": "Rajasthan",
            "city": "Udaipur",
            "address": "Pichola Lake",
        },
        headers=hospitality(world),
    )
    assert resp.status_code == 200, resp.text
    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    created = next(v for v in grid["venues"] if v["name"] == "Taj Lake Palace")
    assert (created["country"], created["state"], created["city"], created["address"]) == (
        "IN",
        "Rajasthan",
        "Udaipur",
        "Pichola Lake",
    )


async def test_hotel_rejects_country_that_is_not_an_iso_code(client, world):
    resp = await client.post(
        rooms_url(world, "/hotels"),
        json={"name": "X", "country": "India"},
        headers=hospitality(world),
    )
    assert resp.status_code == 422


async def test_bulk_rooms_are_numbered_and_placed(client, world, hotel):
    resp = await client.post(
        rooms_url(world, f"/hotels/{hotel['venue']}/rooms/bulk"),
        json={
            "count": 3,
            "start_number": 201,
            "prefix": "G-",
            "building": "Garden Wing",
            "floor": "2nd Floor",
            "room_type": "Suite",
            "max_occupancy": 3,
        },
        headers=hospitality(world),
    )
    assert resp.status_code == 200, resp.text
    created = resp.json()
    assert [r["room_number"] for r in created] == ["G-201", "G-202", "G-203"]
    assert {(r["building"], r["floor"], r["room_type"], r["max_occupancy"]) for r in created} == {
        ("Garden Wing", "2nd Floor", "Suite", 3)
    }
    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    venue = next(v for v in grid["venues"] if v["id"] == str(hotel["venue"]))
    assert len(venue["rooms"]) == 5
    assert venue["total_rooms"] >= 5


async def test_bulk_rooms_refuse_existing_numbers_and_add_none(client, world, hotel, session_factory):
    resp = await client.post(
        rooms_url(world, f"/hotels/{hotel['venue']}/rooms/bulk"),
        json={"count": 3, "start_number": 100},
        headers=hospitality(world),
    )
    assert resp.status_code == 409
    assert "101" in resp.json()["detail"]
    async with session_factory() as db:
        rooms = (await db.execute(select(VenueRoom).where(VenueRoom.venue_id == hotel["venue"]))).scalars().all()
    assert sorted(r.room_number for r in rooms) == ["101", "102"]


async def test_bulk_rooms_limit(client, world, hotel):
    resp = await client.post(
        rooms_url(world, f"/hotels/{hotel['venue']}/rooms/bulk"),
        json={"count": 201, "start_number": 1},
        headers=hospitality(world),
    )
    assert resp.status_code == 422


async def test_hotel_not_booked_for_wedding_cannot_be_edited(client, world, hotel):
    """A known venue id is not enough: it must be booked for the wedding in the URL."""
    other = hotel["other_venue"]
    patch = await client.patch(
        rooms_url(world, f"/hotels/{other}"), json={"name": "Hijacked"}, headers=hospitality(world)
    )
    add = await client.post(
        rooms_url(world, f"/hotels/{other}/rooms"), json={"room_number": "999"}, headers=hospitality(world)
    )
    bulk = await client.post(
        rooms_url(world, f"/hotels/{other}/rooms/bulk"),
        json={"count": 1, "start_number": 900},
        headers=hospitality(world),
    )
    room = await client.patch(
        rooms_url(world, f"/rooms/{hotel['r_other']}"), json={"room_type": "Hijacked"}, headers=hospitality(world)
    )
    assert [patch.status_code, add.status_code, bulk.status_code, room.status_code] == [404] * 4


# ---------------------------------------------------------------------------
# Travel
# ---------------------------------------------------------------------------


def pickups_url(world, suffix=""):
    return f"/api/v1/admin/events/{world.event_a}/travel/pickups{suffix}"


async def submit_travel(client, world, attr="guest_a1", drive_arrangement="company_pickup"):
    resp = await client.post(
        "/api/v1/portal/travel",
        json={
            "arrival_date": "2026-11-30",
            "arrival_time": "10:15",
            "mode": "train",
            "origin_city": "Pune",
            "service_number": "12015",
            "pax_travelling": 2,
            "elders_count": 1,
            "drive_arrangement": drive_arrangement,
        },
        headers=guest(world, attr),
    )
    assert resp.status_code == 200, resp.text


async def only_pickup(client, world):
    board = (await client.get(pickups_url(world), headers=coordinator(world))).json()
    assert len(board) == 1, board
    return board[0]


async def test_guest_travel_appears_on_board_unassigned(client, world, session_factory):
    await submit_travel(client, world)
    p = await only_pickup(client, world)
    assert (p["guest_name"], p["travel_date"], p["scheduled_time_text"], p["mode"], p["origin_city"]) == (
        "Guest A1", "2026-11-30", "10:15", "train", "Pune",
    )
    assert p["status"] == "unassigned"
    assert p["driver_name"] is None and p["vehicle_number"] is None
    assert [s["is_checked"] for s in p["sop_checklist"]] == [False] * 7
    async with session_factory() as db:
        assert (await db.get(Guest, world.guest_a1)).elders_count == 1


async def test_assign_chauffeur_then_alert_uses_real_details(client, world, session_factory):
    await submit_travel(client, world)
    p = await only_pickup(client, world)
    resp = await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"driver_name": "Suresh Kumar", "driver_phone": "98290 55555", "vehicle_number": "rj14 ab 1234", "pickup_point": "Gate 2"},
        headers=coordinator(world),
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["status"] == "assigned"
    assert (body["driver_name"], body["driver_phone"], body["vehicle_number"], body["pickup_point"]) == (
        "Suresh Kumar", "+919829055555", "RJ14 AB 1234", "Gate 2",
    )

    MockWhatsAppProvider.outbox.clear()
    async with session_factory() as db:
        await trigger_pickup_driver_alert(db, world.event_a, world.guest_a1)
    message = MockWhatsAppProvider.outbox[-1].message.body
    for expected in ("Suresh Kumar", "+919829055555", "RJ14 AB 1234", "Gate 2", "12015", "10:15"):
        assert expected in message, expected


async def test_assign_rejects_bad_driver_phone(client, world):
    await submit_travel(client, world)
    p = await only_pickup(client, world)
    resp = await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"driver_name": "Suresh", "driver_phone": "call me"},
        headers=coordinator(world),
    )
    assert resp.status_code == 422


async def test_sop_tick_persists_and_is_stamped_by_token_holder(client, world, session_factory):
    await submit_travel(client, world)
    p = await only_pickup(client, world)
    code = p["sop_checklist"][0]["code"]
    resp = await client.post(
        pickups_url(world, f"/{p['id']}/sop/{code}"),
        json={"is_checked": True, "staff_name": "Somebody Else"},
        headers=hospitality(world),
    )
    assert resp.status_code == 200, resp.text
    ticked = resp.json()["sop_checklist"][0]
    assert ticked["is_checked"] is True
    assert ticked["checked_by_staff_name"] == "hosp"  # the hospitality user's full_name, not the body's
    assert resp.json()["status"] == "en_route"

    # A fresh request (new session) still sees the tick: it is stored, not in memory.
    reloaded = await only_pickup(client, world)
    assert reloaded["sop_checklist"][0]["is_checked"] is True

    untick = await client.post(
        pickups_url(world, f"/{p['id']}/sop/{code}"), json={"is_checked": False}, headers=hospitality(world)
    )
    assert untick.json()["sop_checklist"][0]["is_checked"] is False
    assert untick.json()["sop_checklist"][0]["checked_by_staff_name"] is None


async def test_unknown_sop_step_and_foreign_trip_rejected(client, world, session_factory):
    await submit_travel(client, world)
    p = await only_pickup(client, world)
    bad_code = await client.post(pickups_url(world, f"/{p['id']}/sop/not_a_step"), json={"is_checked": True}, headers=hospitality(world))
    assert bad_code.status_code == 404

    async with session_factory() as db:
        foreign = GuestTrip(event_id=world.event_b, guest_id=world.guest_b1, direction=TripDirection.ARRIVAL, travel_date=date(2026, 12, 1))
        db.add(foreign)
        await db.commit()
        foreign_id = foreign.id
    resp = await client.post(
        pickups_url(world, f"/{foreign_id}/sop/{p['sop_checklist'][0]['code']}"), json={"is_checked": True}, headers=hospitality(world)
    )
    assert resp.status_code == 404


async def test_declined_guest_not_on_travel_board(client, world, session_factory):
    await submit_travel(client, world)
    async with session_factory() as db:
        (await db.get(Guest, world.guest_a1)).overall_rsvp_status = RsvpStatus.NOT_ATTENDING
        await db.commit()
    board = (await client.get(pickups_url(world), headers=coordinator(world))).json()
    assert board == []


async def test_travel_desk_lists_only_shadivyaha_vehicle_guests(client, world):
    await submit_travel(client, world, "guest_a1", "company_pickup")
    await submit_travel(client, world, "guest_a2", "self_drive")
    board = (await client.get(pickups_url(world), headers=coordinator(world))).json()
    assert [p["guest_name"] for p in board] == ["Guest A1"]

    everyone = (
        await client.get(pickups_url(world, "?include_own_transport=true"), headers=coordinator(world))
    ).json()
    assert sorted((p["guest_name"], p["drive_arrangement"]) for p in everyone) == [
        ("Guest A1", "company_pickup"),
        ("Guest A2", "self_drive"),
    ]


async def test_no_chauffeur_for_guest_on_own_transport(client, world):
    await submit_travel(client, world, "guest_a2", "self_drive")
    own = (
        await client.get(pickups_url(world, "?include_own_transport=true"), headers=coordinator(world))
    ).json()[0]
    resp = await client.post(
        pickups_url(world, f"/{own['id']}/assign"),
        json={"driver_name": "Suresh", "driver_phone": "98290 55555", "vehicle_number": "RJ14 AB 1234"},
        headers=coordinator(world),
    )
    assert resp.status_code == 409
    assert "own transport" in resp.json()["detail"]


async def test_coordinator_moves_guest_onto_and_off_the_travel_desk(client, world):
    await submit_travel(client, world, "guest_a2", "self_drive")
    own = (
        await client.get(pickups_url(world, "?include_own_transport=true"), headers=coordinator(world))
    ).json()[0]
    resp = await client.patch(
        pickups_url(world, f"/{own['id']}/trip"),
        json={"drive_arrangement": "company_pickup"},
        headers=hospitality(world),
    )
    assert resp.status_code == 200, resp.text
    assert [p["guest_name"] for p in (await client.get(pickups_url(world), headers=coordinator(world))).json()] == [
        "Guest A2"
    ]

    await client.patch(
        pickups_url(world, f"/{own['id']}/trip"), json={"drive_arrangement": "not_required"}, headers=hospitality(world)
    )
    assert (await client.get(pickups_url(world), headers=coordinator(world))).json() == []


# ---------------------------------------------------------------------------
# RSVP reminders actually go through the WhatsApp provider
# ---------------------------------------------------------------------------


async def test_single_reminder_is_sent_through_provider(client, world):
    MockWhatsAppProvider.outbox.clear()
    MockWhatsAppProvider.fail_for_phones = set()
    resp = await client.post(
        f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_a1}/remind", headers=coordinator(world)
    )
    assert resp.status_code == 200, resp.text
    assert [r.message.to_phone for r in MockWhatsAppProvider.outbox] == ["+919811111111"]
    assert "/signin?event=A-2026" in MockWhatsAppProvider.outbox[0].message.body


async def test_failed_single_reminder_is_reported_not_faked(client, world):
    MockWhatsAppProvider.outbox.clear()
    MockWhatsAppProvider.fail_for_phones = {"+919811111111"}
    try:
        resp = await client.post(
            f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_a1}/remind", headers=coordinator(world)
        )
    finally:
        MockWhatsAppProvider.fail_for_phones = set()
    assert resp.status_code == 502


async def test_bulk_reminder_counts_only_accepted_messages(client, world):
    MockWhatsAppProvider.fail_for_phones = {"+919822222222"}
    try:
        resp = await client.post(
            f"/api/v1/admin/events/{world.event_a}/whatsapp/trigger-rsvp-reminders", headers=coordinator(world)
        )
    finally:
        MockWhatsAppProvider.fail_for_phones = set()
    body = resp.json()
    assert (body["total_targeted"], body["dispatched_count"], body["failed_count"]) == (2, 1, 1)


# ---------------------------------------------------------------------------
# Guest login (needed before a guest can RSVP, see their room or add travel)
# ---------------------------------------------------------------------------


async def test_guest_otp_login_round_trip(client, world, monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "otp_dev_echo", True)
    req = await client.post(
        "/api/v1/auth/guest/otp/request",
        json={"event_id": str(world.event_a), "phone": "98111 11111"},  # same number, local format
    )
    assert req.status_code == 200, req.text
    code = req.json()["dev_code"]
    assert code and len(code) == 6

    wrong = await client.post(
        "/api/v1/auth/guest/otp/verify",
        json={"event_id": str(world.event_a), "phone": "+919811111111", "code": "000000" if code != "000000" else "111111"},
    )
    assert wrong.status_code == 401

    ok = await client.post(
        "/api/v1/auth/guest/otp/verify",
        json={"event_id": str(world.event_a), "phone": "+919811111111", "code": code},
    )
    assert ok.status_code == 200, ok.text
    token = ok.json()["access_token"]
    overview = await client.get("/api/v1/portal/overview", headers=bearer(token))
    assert overview.json()["guest"]["id"] == str(world.guest_a1)


async def test_guest_otp_for_unknown_number_reveals_nothing(client, world, monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "otp_dev_echo", True)
    known = await client.post("/api/v1/auth/guest/otp/request", json={"event_id": str(world.event_a), "phone": "+919811111111"})
    unknown = await client.post("/api/v1/auth/guest/otp/request", json={"event_id": str(world.event_a), "phone": "+919800099999"})
    assert unknown.status_code == known.status_code == 200
    assert unknown.json()["detail"] == known.json()["detail"]
    assert unknown.json().get("dev_code") is None


async def test_hotel_keeps_all_entries_and_wedding_stay(client, world):
    resp = await client.post(
        rooms_url(world, "/hotels"),
        json={
            "name": "ITC Rajputana",
            "venue_type": "Hotel",
            "city": "Jaipur",
            "state": "Rajasthan",
            "contact_name": "Neha Singh",
            "contact_designation": "Front Office Manager",
            "contact_email": "fom@itc.example",
            "contact_phone": "+91 141 510 0100",
            "star_rating": 5,
            "google_maps_url": "https://maps.google.com/?q=ITC+Rajputana",
            "distance_from_airport_km": 12.5,
            "amenities": ["Pool", "Spa"],
            "check_in_date": "2026-11-28",
            "check_out_date": "2026-12-01",
            "check_in_time": "14:00:00",
            "check_out_time": "11:00:00",
            "rooms_blocked": 40,
            "room_rate": 14500,
            "inclusions": "Breakfast, airport transfer",
        },
        headers=hospitality(world),
    )
    assert resp.status_code == 200, resp.text
    hotel = resp.json()
    assert (hotel["contact_designation"], hotel["star_rating"], hotel["distance_from_airport_km"]) == (
        "Front Office Manager", 5, 12.5,
    )
    assert hotel["stay"] == {
        "check_in_date": "2026-11-28",
        "check_out_date": "2026-12-01",
        "check_in_time": "14:00:00",
        "check_out_time": "11:00:00",
        "rooms_blocked": 40,
        "room_rate": 14500.0,
        "cancellation_policy": None,
        "inclusions": "Breakfast, airport transfer",
    }

    upd = await client.patch(
        rooms_url(world, f"/hotels/{hotel['id']}"),
        json={"rooms_blocked": 45, "cancellation_policy": "Free till 15 Nov", "notes": None},
        headers=hospitality(world),
    )
    assert (upd.json()["stay"]["rooms_blocked"], upd.json()["stay"]["cancellation_policy"]) == (45, "Free till 15 Nov")
    assert upd.json()["contact_email"] == "fom@itc.example"  # untouched fields keep their values

    grid = (await client.get(rooms_url(world), headers=coordinator(world))).json()
    listed = next(v for v in grid["venues"] if v["id"] == hotel["id"])
    assert listed["stay"]["check_out_time"] == "11:00:00"
