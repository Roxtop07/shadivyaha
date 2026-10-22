"""Vehicle master, assigning from it, placards, the travel sheet and the guest's pickup view."""

from __future__ import annotations

from io import BytesIO

from openpyxl import load_workbook

from app.models.enums import StaffRole
from tests.conftest import bearer, staff_token
from tests.test_flows import coordinator, guest, hospitality, pickups_url, submit_travel

FLEET = "/api/v1/admin/fleet"


async def add_driver(client, world, **extra):
    body = {"full_name": "Suresh Kumar", "phone": "98290 55555", "languages": ["hindi", " English ", "Hindi"], **extra}
    resp = await client.post(f"{FLEET}/drivers", json=body, headers=hospitality(world))
    assert resp.status_code == 200, resp.text
    return resp.json()


async def add_vehicle(client, world, **extra):
    body = {"registration_number": "rj14 ab-1234", "make_model": "Toyota Innova Crysta", "seat_capacity": 6, **extra}
    resp = await client.post(f"{FLEET}/vehicles", json=body, headers=hospitality(world))
    assert resp.status_code == 200, resp.text
    return resp.json()


async def the_pickup(client, world):
    return (await client.get(pickups_url(world), headers=coordinator(world))).json()[0]


async def test_driver_and_vehicle_are_normalised(client, world):
    driver = await add_driver(client, world)
    assert driver["phone"] == "+919829055555"
    assert driver["languages"] == ["Hindi", "English"]
    vehicle = await add_vehicle(client, world, default_driver_id=driver["id"])
    assert vehicle["registration_number"] == "RJ14 AB 1234"
    assert vehicle["default_driver"]["full_name"] == "Suresh Kumar"

    # Same plate typed differently ("rj14-ab 1234") is still a duplicate.
    dup = await client.post(
        f"{FLEET}/vehicles", json={"registration_number": "rj14-ab 1234", "seat_capacity": 4}, headers=hospitality(world)
    )
    assert dup.status_code == 409


async def test_assign_from_master_copies_car_driver_and_placard(client, world):
    driver = await add_driver(client, world)
    vehicle = await add_vehicle(client, world, default_driver_id=driver["id"])
    await submit_travel(client, world)  # Guest A1, 2 travelling
    p = await the_pickup(client, world)
    assert p["placard_text"] == "Guest A1"  # family name by default

    resp = await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"vehicle_id": vehicle["id"], "pickup_point": "Arrivals Gate 2", "placard_text": "Malhotra Family"},
        headers=coordinator(world),
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert (body["vehicle_number"], body["vehicle_model"], body["vehicle_capacity"]) == (
        "RJ14 AB 1234", "Toyota Innova Crysta", 6,
    )
    assert (body["driver_name"], body["driver_phone"], body["driver_languages"]) == (
        "Suresh Kumar", "+919829055555", ["Hindi", "English"],
    )
    assert body["placard_text"] == "Malhotra Family"
    assert body["status"] == "assigned"


async def test_vehicle_too_small_for_party_is_refused(client, world):
    small = await add_vehicle(client, world, registration_number="RJ14 CD 0001", make_model="Swift Dzire", seat_capacity=1)
    await submit_travel(client, world)  # 2 travelling
    p = await the_pickup(client, world)
    resp = await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"vehicle_id": small["id"], "driver_name": "Ravi", "driver_phone": "98290 11111"},
        headers=coordinator(world),
    )
    assert resp.status_code == 409
    assert "seats 1" in resp.json()["detail"]


async def test_other_companys_vehicle_cannot_be_used_or_seen(client, world):
    other = bearer(staff_token(world.owner_b, world.org_b, StaffRole.OWNER))
    resp = await client.post(f"{FLEET}/vehicles", json={"registration_number": "MH01 ZZ 9999", "seat_capacity": 7}, headers=other)
    foreign = resp.json()
    assert [v["id"] for v in (await client.get(f"{FLEET}/vehicles", headers=coordinator(world))).json()] == []

    await submit_travel(client, world)
    p = await the_pickup(client, world)
    resp = await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"vehicle_id": foreign["id"], "driver_name": "Ravi", "driver_phone": "98290 11111"},
        headers=coordinator(world),
    )
    assert resp.status_code == 404
    patch = await client.patch(f"{FLEET}/vehicles/{foreign['id']}", json={"seat_capacity": 2}, headers=hospitality(world))
    assert patch.status_code == 404


async def test_typed_driver_still_works_without_master(client, world):
    await submit_travel(client, world)
    p = await the_pickup(client, world)
    resp = await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"driver_name": "Ravi", "driver_phone": "98290 11111", "vehicle_number": "rj14 xy 1"},
        headers=coordinator(world),
    )
    assert resp.status_code == 200, resp.text
    assert (resp.json()["vehicle_number"], resp.json()["vehicle_model"]) == ("RJ14 XY 1", None)

    missing = await client.post(pickups_url(world, f"/{p['id']}/assign"), json={}, headers=coordinator(world))
    assert missing.status_code == 422


async def test_travel_sheet_downloads_with_assigned_car(client, world):
    driver = await add_driver(client, world)
    vehicle = await add_vehicle(client, world, default_driver_id=driver["id"])
    await submit_travel(client, world)
    p = await the_pickup(client, world)
    await client.post(pickups_url(world, f"/{p['id']}/assign"), json={"vehicle_id": vehicle["id"]}, headers=coordinator(world))

    resp = await client.get(f"/api/v1/admin/events/{world.event_a}/travel/sheet", headers=coordinator(world))
    assert resp.status_code == 200
    assert "attachment" in resp.headers["content-disposition"]
    ws = load_workbook(BytesIO(resp.content)).active
    header = [c.value for c in ws[3]]
    row = dict(zip(header, [c.value for c in ws[4]]))
    assert (row["Guest / family"], row["Placard name"], row["Vehicle reg. no."], row["Driver"]) == (
        "Guest A1", "Guest A1", "RJ14 AB 1234", "Suresh Kumar",
    )
    assert row["Driver languages"] == "Hindi, English"


async def test_guest_sees_assigned_car_driver_and_placard(client, world):
    before = (await client.get("/api/v1/portal/pickup", headers=guest(world))).json()
    assert before["is_assigned"] is False

    driver = await add_driver(client, world)
    vehicle = await add_vehicle(client, world, default_driver_id=driver["id"])
    await submit_travel(client, world)
    p = await the_pickup(client, world)
    await client.post(
        pickups_url(world, f"/{p['id']}/assign"),
        json={"vehicle_id": vehicle["id"], "pickup_point": "Gate 2", "placard_text": "A1 Family"},
        headers=coordinator(world),
    )
    view = (await client.get("/api/v1/portal/pickup", headers=guest(world))).json()
    assert view["is_assigned"] is True
    assert (view["vehicle_model"], view["vehicle_number"], view["driver_name"], view["placard_text"], view["pickup_point"]) == (
        "Toyota Innova Crysta", "RJ14 AB 1234", "Suresh Kumar", "A1 Family", "Gate 2",
    )
    # Another guest sees nothing of it.
    other = (await client.get("/api/v1/portal/pickup", headers=guest(world, "guest_a2"))).json()
    assert other["is_assigned"] is False


async def test_self_drive_guest_told_no_car(client, world):
    await submit_travel(client, world, drive_arrangement="self_drive")
    view = (await client.get("/api/v1/portal/pickup", headers=guest(world))).json()
    assert (view["is_assigned"], view["needs_vehicle"]) == (False, False)


async def test_change_vehicles_regular_driver(client, world):
    first = await add_driver(client, world)
    second = await add_driver(client, world, full_name="Mohan Lal", phone="98290 66666")
    vehicle = await add_vehicle(client, world, default_driver_id=first["id"])
    resp = await client.patch(
        f"{FLEET}/vehicles/{vehicle['id']}", json={"default_driver_id": second["id"], "seat_capacity": 7},
        headers=hospitality(world),
    )
    assert resp.status_code == 200, resp.text
    assert (resp.json()["default_driver"]["full_name"], resp.json()["seat_capacity"]) == ("Mohan Lal", 7)


async def test_luggage_carrier_is_recorded(client, world):
    vehicle = await add_vehicle(client, world, has_luggage_carrier=True)
    assert vehicle["has_luggage_carrier"] is True
    resp = await client.patch(f"{FLEET}/vehicles/{vehicle['id']}", json={"has_luggage_carrier": False}, headers=hospitality(world))
    assert resp.json()["has_luggage_carrier"] is False
