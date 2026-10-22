"""Vendor directory, selecting vendors for a wedding, payments and procurement."""

from __future__ import annotations

from app.models.enums import StaffRole
from tests.conftest import bearer, staff_token

V = "/api/v1/admin/vendors"


def vm(world):
    return bearer(staff_token(world.vendor_manager_a, world.org_a, StaffRole.VENDOR_MANAGER))


def owner(world):
    return bearer(staff_token(world.owner_a, world.org_a, StaffRole.OWNER))


def ev(world, suffix):
    return f"/api/v1/admin/events/{world.event_a}{suffix}"


async def category(client, world, name="Decor & Florist"):
    cats = (await client.get(f"{V}/categories", headers=vm(world))).json()
    return next(c for c in cats if c["name"] == name)


async def add_vendor(client, world, **extra):
    cat = await category(client, world)
    body = {"business_name": "Marigold Decor", "category_id": cat["id"], "phone": "98290 12121", "city": "Jaipur", **extra}
    resp = await client.post(V, json=body, headers=vm(world))
    assert resp.status_code == 201, resp.text
    return resp.json()


async def test_default_categories_and_vendor_directory(client, world):
    cats = (await client.get(f"{V}/categories", headers=vm(world))).json()
    assert {"Decor & Florist", "Catering", "Transport", "Photography & Video"} <= {c["name"] for c in cats}

    vendor = await add_vendor(client, world, subcategory_name="Stage design")
    assert (vendor["category_name"], vendor["subcategory_name"], vendor["phone"]) == (
        "Decor & Florist", "Stage design", "+919829012121",
    )
    decor = await category(client, world)
    assert decor["vendor_count"] == 1
    only_decor = (await client.get(f"{V}?category_id={decor['id']}", headers=vm(world))).json()
    assert [v["business_name"] for v in only_decor] == ["Marigold Decor"]
    catering = await category(client, world, "Catering")
    assert (await client.get(f"{V}?category_id={catering['id']}", headers=vm(world))).json() == []


async def test_other_company_cannot_see_or_use_vendors(client, world):
    vendor = await add_vendor(client, world)
    other = bearer(staff_token(world.owner_b, world.org_b, StaffRole.OWNER))
    assert all(v["id"] != vendor["id"] for v in (await client.get(V, headers=other)).json())
    assert (await client.patch(f"{V}/{vendor['id']}", json={"city": "X"}, headers=other)).status_code == 404


async def test_select_vendor_for_wedding_with_payments(client, world):
    vendor = await add_vendor(client, world)
    resp = await client.post(
        ev(world, "/vendor-bookings"),
        json={"vendor_id": vendor["id"], "quoted_amount": 500000, "scope_of_work": "Mandap + sangeet stage"},
        headers=vm(world),
    )
    assert resp.status_code == 201, resp.text
    booking = resp.json()
    assert (booking["status"], booking["balance_due"]) == ("enquiry", 500000)

    dup = await client.post(ev(world, "/vendor-bookings"), json={"vendor_id": vendor["id"]}, headers=vm(world))
    assert dup.status_code == 409

    upd = await client.patch(
        ev(world, f"/vendor-bookings/{booking['id']}"),
        json={"status": "confirmed", "negotiated_amount": 450000, "total_paid_amount": 150000},
        headers=vm(world),
    )
    assert (upd.json()["status"], upd.json()["balance_due"]) == ("confirmed", 300000)

    listed = (await client.get(ev(world, "/vendor-bookings"), headers=owner(world))).json()
    assert [b["vendor"]["business_name"] for b in listed] == ["Marigold Decor"]


async def test_procurement_items_under_a_selected_vendor(client, world):
    vendor = await add_vendor(client, world)
    booking = (
        await client.post(ev(world, "/vendor-bookings"), json={"vendor_id": vendor["id"]}, headers=vm(world))
    ).json()
    items_url = ev(world, f"/vendor-bookings/{booking['id']}/items")
    a = await client.post(items_url, json={"item_name": "Marigold strings", "quantity": 200, "unit": "metre", "unit_cost": 45}, headers=vm(world))
    b = await client.post(items_url, json={"item_name": "Brass urli", "quantity": 4, "unit_cost": 1200}, headers=vm(world))
    assert a.status_code == 201 and b.status_code == 201
    assert a.json()["total_cost"] == 9000

    upd = await client.patch(ev(world, f"/procurement/{a.json()['id']}"), json={"status": "ordered"}, headers=vm(world))
    assert upd.json()["status"] == "ordered"
    await client.patch(ev(world, f"/procurement/{b.json()['id']}"), json={"status": "cancelled"}, headers=vm(world))

    listed = (await client.get(ev(world, "/vendor-bookings"), headers=vm(world))).json()[0]
    assert (listed["procurement_count"], listed["procurement_total"]) == (1, 9000)  # cancelled item not counted

    assert (await client.delete(ev(world, f"/procurement/{b.json()['id']}"), headers=vm(world))).status_code == 204
    assert len((await client.get(items_url, headers=vm(world))).json()) == 1


async def test_booking_of_other_wedding_not_reachable(client, world):
    vendor = await add_vendor(client, world)
    booking = (
        await client.post(ev(world, "/vendor-bookings"), json={"vendor_id": vendor["id"]}, headers=vm(world))
    ).json()
    other = bearer(staff_token(world.owner_b, world.org_b, StaffRole.OWNER))
    resp = await client.patch(
        f"/api/v1/admin/events/{world.event_b}/vendor-bookings/{booking['id']}", json={"status": "cancelled"}, headers=other
    )
    assert resp.status_code == 404
