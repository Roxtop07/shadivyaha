"""Standalone guest-denied assertions (redundant with the RBAC matrix on purpose).

Vendor, payment, venue-financial and media-admin data must never be reachable
with a guest token. Those Phase 2/3 routers are not mounted yet, so these
assert the transport-level guard: any guest token on any ``/api/v1/admin/*``
URL is refused before routing, whether or not a route exists there.
"""

from __future__ import annotations

import pytest

from tests.conftest import bearer, guest_token

SENSITIVE_ADMIN_PATHS = [
    "/api/v1/admin/events/{event_id}/vendors",
    "/api/v1/admin/events/{event_id}/vendors/contracts",
    "/api/v1/admin/events/{event_id}/payments",
    "/api/v1/admin/events/{event_id}/payments/ledger",
    "/api/v1/admin/events/{event_id}/venues/financials",
    "/api/v1/admin/events/{event_id}/media",
    "/api/v1/admin/media/admin",
]


@pytest.mark.parametrize("path", SENSITIVE_ADMIN_PATHS)
@pytest.mark.parametrize("method", ["GET", "POST", "PATCH", "DELETE"])
async def test_guest_token_denied_on_vendor_payment_venue_media(client, world, path, method):
    token = guest_token(world.guest_a1, world.org_a, world.event_a)
    resp = await client.request(
        method, path.format(event_id=world.event_a), headers=bearer(token)
    )
    assert resp.status_code == 403
    assert "vendor" not in resp.text.lower()
    assert "payment" not in resp.text.lower()


async def test_guest_portal_payload_has_no_staff_or_cost_fields(client, world):
    token = guest_token(world.guest_a1, world.org_a, world.event_a)
    resp = await client.get("/api/v1/portal/overview", headers=bearer(token))
    assert resp.status_code == 200
    body = resp.text.lower()
    for forbidden in ("vendor", "cost", "price", "amount", "internal_notes", "vip_notes"):
        assert forbidden not in body, forbidden
