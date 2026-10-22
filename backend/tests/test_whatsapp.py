"""WhatsApp: webhook authenticity, reply parsing, and outbound message content."""

from __future__ import annotations

import hashlib
import hmac

import pytest
from sqlalchemy import select

from app.config import settings
from app.models.enums import RsvpStatus
from app.models.guest import Guest
from app.routers import webhook_whatsapp
from app.services.notifications.automation import (
    process_inbound_guest_whatsapp,
    trigger_bulk_rsvp_reminders,
    trigger_pickup_driver_alert,
    trigger_room_allocation_alert,
)
from app.services.notifications.mock import MockWhatsAppProvider

WEBHOOK = "/api/v1/whatsapp/webhook"


def reply(phone: str, text: str) -> dict:
    return {"messages": [{"from": phone, "text": text}]}


# -- webhook authenticity -------------------------------------------------


async def test_unsigned_webhook_rejected(client, world, session_factory):
    resp = await client.post(WEBHOOK, json=reply("+919811111111", "NO"))
    assert resp.status_code == 403
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
    assert guest.overall_rsvp_status == RsvpStatus.PENDING


async def test_wrong_token_rejected(client, world):
    resp = await client.post(f"{WEBHOOK}?token=guess", json=reply("+919811111111", "NO"))
    assert resp.status_code == 403


async def test_valid_token_processes_reply(client, world, session_factory):
    resp = await client.post(f"{WEBHOOK}?token=test-webhook-token", json=reply("+919811111111", "Yes"))
    assert resp.status_code == 200, resp.text
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
    assert guest.overall_rsvp_status == RsvpStatus.ATTENDING


def test_meta_signature_verification(monkeypatch):
    monkeypatch.setattr(settings, "whatsapp_provider", "cloud_api")
    monkeypatch.setattr(settings, "whatsapp_app_secret", "app-secret")
    body = b'{"entry": []}'
    good = "sha256=" + hmac.new(b"app-secret", body, hashlib.sha256).hexdigest()
    assert webhook_whatsapp.verify_webhook_request(body, good, None)
    assert not webhook_whatsapp.verify_webhook_request(body, "sha256=" + "0" * 64, None)
    assert not webhook_whatsapp.verify_webhook_request(body + b" ", good, None)
    assert not webhook_whatsapp.verify_webhook_request(body, None, None)
    # With Meta signing configured, the URL token alone is not enough.
    assert not webhook_whatsapp.verify_webhook_request(body, None, settings.notification_webhook_token)


def test_meta_verify_challenge_uses_verify_token(monkeypatch):
    monkeypatch.setattr(settings, "whatsapp_webhook_verify_token", "verify-me")
    assert webhook_whatsapp.constant_time_equals("verify-me", settings.whatsapp_webhook_verify_token)


# -- reply parsing -------------------------------------------------------


@pytest.mark.parametrize(
    "text,expected",
    [
        ("Yes", RsvpStatus.ATTENDING),
        ("YES, coming now", RsvpStatus.ATTENDING),  # "NOW" contains "NO"
        ("haan ji 3 log aa rahe", RsvpStatus.ATTENDING),
        ("Sorry, cannot make it", RsvpStatus.NOT_ATTENDING),
        ("No", RsvpStatus.NOT_ATTENDING),
        ("nahi aa payenge", RsvpStatus.NOT_ATTENDING),
        ("Yes, no problem", RsvpStatus.PENDING),  # ambiguous: left for a coordinator
        ("I know the venue, thanks", RsvpStatus.PENDING),  # "KNOW" contains "NO"
        ("What time is the sangeet?", RsvpStatus.PENDING),
        ("Yes, attending", RsvpStatus.ATTENDING),  # RSVP template's buttons
        ("Can't attend", RsvpStatus.NOT_ATTENDING),
        ("RSVP_YES", RsvpStatus.ATTENDING),  # tap-to-reply button ids
        ("RSVP_NO", RsvpStatus.NOT_ATTENDING),
    ],
)
async def test_reply_intent(session_factory, world, text, expected):
    async with session_factory() as db:
        await process_inbound_guest_whatsapp(db, "+91 98111 11111", text)
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
    assert guest.overall_rsvp_status == expected


async def test_reply_headcount_capped_at_invited_pax(session_factory, world):
    async with session_factory() as db:
        await process_inbound_guest_whatsapp(db, "+919811111111", "Yes 9 of us")
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
    assert guest.rsvp_confirmed_pax == 4


@pytest.mark.parametrize("phone", ["1111", "+1", ""])
async def test_short_sender_number_matches_nobody(session_factory, world, phone):
    async with session_factory() as db:
        result = await process_inbound_guest_whatsapp(db, phone, "NO")
        statuses = (await db.execute(select(Guest.overall_rsvp_status))).scalars().all()
    assert result["status"] == "unmatched_phone"
    assert set(statuses) == {RsvpStatus.PENDING}


async def test_number_shared_across_weddings_is_not_guessed(session_factory, world):
    async with session_factory() as db:
        db.add(Guest(event_id=world.event_b, full_name="Same Phone", phone="+919811111111", pax=1))
        await db.commit()
    async with session_factory() as db:
        result = await process_inbound_guest_whatsapp(db, "+919811111111", "NO")
    assert result["status"] == "ambiguous_phone"


# -- outbound content ----------------------------------------------------


async def test_room_alert_refuses_without_allocation(session_factory, world):
    async with session_factory() as db:
        with pytest.raises(ValueError, match="No room"):
            await trigger_room_allocation_alert(db, world.event_a, world.guest_a1)


async def test_pickup_alert_refuses_without_assigned_chauffeur(session_factory, world):
    async with session_factory() as db:
        with pytest.raises(ValueError, match="No chauffeur"):
            await trigger_pickup_driver_alert(db, world.event_a, world.guest_a1)


async def test_alerts_refuse_guest_from_another_wedding(session_factory, world):
    async with session_factory() as db:
        with pytest.raises(ValueError, match="not found"):
            await trigger_room_allocation_alert(db, world.event_a, world.guest_b1)


async def test_reminders_use_configured_url_and_real_names(session_factory, world):
    MockWhatsAppProvider.outbox.clear()
    async with session_factory() as db:
        result = await trigger_bulk_rsvp_reminders(db, world.event_a)
    assert result["dispatched_count"] == 2
    bodies = [r.message.body for r in MockWhatsAppProvider.outbox]
    for body in bodies:
        assert "https://app.example.test/signin?event=A-2026" in body
        assert "Bride & Groom" in body
        for leftover in ("shadivyaha.app", "Ananya", "Aarav", "Jaipur", "98290 12345"):
            assert leftover not in body


# ---------------------------------------------------------------------------
# Real Meta Cloud API path: approved templates, honest failures, status
# ---------------------------------------------------------------------------

import json as _json

import respx
from httpx import Response as _Response

from app.services.notifications import registry as _registry
from tests.test_flows import coordinator as _coordinator

GRAPH = "https://graph.facebook.com/v25.0"


@pytest.fixture
def cloud_api(monkeypatch):
    def configure(**overrides):
        values = {
            "whatsapp_provider": "cloud_api",
            "whatsapp_cloud_api_token": "test-token",
            "whatsapp_cloud_phone_number_id": "1112223334",
            "whatsapp_rsvp_template": "rsvp_reminder_v1",
            "whatsapp_otp_template": "login_code_v1",
            "whatsapp_template_language": "en",
            "whatsapp_app_secret": "app-secret",
            **overrides,
        }
        for key, value in values.items():
            monkeypatch.setattr(settings, key, value)
        monkeypatch.setattr(_registry, "_instance", None)
        monkeypatch.setattr(_registry, "_instance_name", None)

    yield configure
    _registry._instance = None
    _registry._instance_name = None


async def test_rsvp_reminder_goes_out_as_approved_template(client, world, cloud_api):
    cloud_api()
    with respx.mock(assert_all_called=True) as mock:
        route = mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.REAL1"}]})
        )
        resp = await client.post(
            f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_a1}/remind", headers=_coordinator(world)
        )
    assert resp.status_code == 200, resp.text
    sent = _json.loads(route.calls.last.request.content)
    assert sent["type"] == "template"
    assert sent["template"]["name"] == "rsvp_reminder_v1"
    assert sent["template"]["language"] == {"code": "en"}
    params = [p["text"] for p in sent["template"]["components"][0]["parameters"]]
    assert params[0] == "Guest A1" and params[3].endswith("/signin?event=A-2026")
    assert route.calls.last.request.headers["authorization"] == "Bearer test-token"


async def test_whatsapp_rejection_is_reported_not_faked(client, world, cloud_api):
    cloud_api()
    with respx.mock() as mock:
        mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(400, json={"error": {"code": 132001, "message": "Template name does not exist"}})
        )
        resp = await client.post(
            f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_a1}/remind", headers=_coordinator(world)
        )
    assert resp.status_code == 502
    assert "Template name does not exist" in resp.json()["detail"]


async def test_unconfigured_cloud_api_never_counts_as_sent(client, world, cloud_api):
    cloud_api(whatsapp_cloud_api_token="")
    resp = await client.post(
        f"/api/v1/admin/events/{world.event_a}/whatsapp/trigger-rsvp-reminders", headers=_coordinator(world)
    )
    body = resp.json()
    assert body["dispatched_count"] == 0
    assert body["failed_count"] == body["total_targeted"] > 0
    assert "not configured" in body["messages"][0]["error"]


async def test_status_explains_what_is_missing(client, world, cloud_api, monkeypatch):
    cloud_api(whatsapp_rsvp_template="")
    monkeypatch.setattr(settings, "public_api_url", "https://api.example.test/")
    status_ = (await client.get(f"/api/v1/admin/events/{world.event_a}/whatsapp/status", headers=_coordinator(world))).json()
    assert status_["ready"] is False
    assert any("WHATSAPP_RSVP_TEMPLATE" in p for p in status_["problems"])
    assert status_["webhook_url"] == "https://api.example.test/api/v1/whatsapp/webhook"

    cloud_api()
    ready = (await client.get(f"/api/v1/admin/events/{world.event_a}/whatsapp/status", headers=_coordinator(world))).json()
    assert (ready["ready"], ready["templates"]["rsvp"]) == (True, "rsvp_reminder_v1")


async def test_login_codes_never_shown_in_message_log(client, world, monkeypatch, session_factory):
    from app.models.enums import MessageDirection, MessageStatus, NotificationChannel, NotificationPurpose
    from app.models.notification import NotificationMessage

    async with session_factory() as db:
        db.add(
            NotificationMessage(
                event_id=world.event_a, guest_id=world.guest_a1, to_phone="+919811111111",
                direction=MessageDirection.OUTBOUND, channel=NotificationChannel.WHATSAPP,
                purpose=NotificationPurpose.OTP, status=MessageStatus.SENT,
                body="482913 is your login code", provider="mock",
            )
        )
        await db.commit()
    url = f"/api/v1/admin/events/{world.event_a}/notifications"
    rows = (await client.get(url, headers=_coordinator(world))).json()
    assert all("482913" not in (r["body"] or "") for r in rows)
    assert any("code is hidden" in (r["body"] or "") for r in rows)
    assert (await client.get(f"{url}?search=482913", headers=_coordinator(world))).json() == []


async def test_login_code_uses_authentication_template_with_copy_button(client, world, cloud_api, monkeypatch):
    cloud_api(whatsapp_otp_template="login_code_v1")
    monkeypatch.setattr(settings, "otp_dev_echo", False)
    with respx.mock(assert_all_called=True) as mock:
        route = mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.OTP1"}]})
        )
        resp = await client.post(
            "/api/v1/auth/guest/otp/request", json={"event_id": "A-2026", "phone": "+919811111111"}
        )
    assert resp.status_code == 200, resp.text
    sent = _json.loads(route.calls.last.request.content)
    assert sent["template"]["name"] == "login_code_v1"
    body, button = sent["template"]["components"]
    code = body["parameters"][0]["text"]
    assert code.isdigit() and len(code) == 6
    assert button == {"type": "button", "sub_type": "url", "index": "0", "parameters": [{"type": "text", "text": code}]}


async def test_production_login_code_is_delivered_but_never_echoed(client, world, cloud_api, monkeypatch):
    """Regression: with dev echo off the WhatsApp message used to carry an empty code."""
    cloud_api()
    monkeypatch.setattr(settings, "otp_dev_echo", False)
    with respx.mock() as mock:
        route = mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.OTP2"}]})
        )
        resp = await client.post("/api/v1/auth/guest/otp/request", json={"event_id": "A-2026", "phone": "+919811111111"})
    assert resp.json().get("dev_code") is None
    code = _json.loads(route.calls.last.request.content)["template"]["components"][0]["parameters"][0]["text"]
    assert len(code) == 6
    verify = await client.post(
        "/api/v1/auth/guest/otp/verify", json={"event_id": "A-2026", "phone": "+919811111111", "code": code}
    )
    assert verify.status_code == 200, verify.text


# -- Meta webhook: receipts, retries, reply buttons, read receipts --------


def meta_payload(*, messages=None, statuses=None) -> dict:
    value = {"messaging_product": "whatsapp", "metadata": {"phone_number_id": "1112223334"}}
    if messages:
        value["messages"] = messages
    if statuses:
        value["statuses"] = statuses
    return {"object": "whatsapp_business_account", "entry": [{"id": "WABA", "changes": [{"field": "messages", "value": value}]}]}


async def post_signed(client, payload: dict):
    raw = _json.dumps(payload).encode()
    sig = "sha256=" + hmac.new(b"app-secret", raw, hashlib.sha256).hexdigest()
    return await client.post(WEBHOOK, content=raw, headers={"x-hub-signature-256": sig, "content-type": "application/json"})


def text_msg(wamid: str, text: str, phone: str = "919811111111") -> dict:
    return {"from": phone, "id": wamid, "timestamp": "1790000000", "type": "text", "text": {"body": text}}


def sent_bodies(route) -> list[dict]:
    return [_json.loads(c.request.content) for c in route.calls]


async def test_read_receipt_reaches_the_message_log(client, world, cloud_api, session_factory):
    from app.models.notification import NotificationMessage

    cloud_api()
    with respx.mock() as mock:
        mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.REMIND1"}]})
        )
        await client.post(
            f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_a1}/remind", headers=_coordinator(world)
        )
    for st in ("delivered", "read", "sent"):  # a late "sent" must not undo "read"
        resp = await post_signed(client, meta_payload(statuses=[{"id": "wamid.REMIND1", "status": st, "recipient_id": "919811111111"}]))
        assert resp.status_code == 200, resp.text
    async with session_factory() as db:
        row = (await db.execute(select(NotificationMessage).where(NotificationMessage.provider_message_id == "wamid.REMIND1"))).scalar_one()
    assert row.status.value == "read" and row.read_at is not None and row.delivered_at is not None


async def test_failed_delivery_keeps_metas_reason(client, world, cloud_api, session_factory):
    from app.models.notification import NotificationMessage

    cloud_api()
    with respx.mock() as mock:
        mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.REMIND2"}]})
        )
        await client.post(
            f"/api/v1/admin/events/{world.event_a}/guests/{world.guest_a1}/remind", headers=_coordinator(world)
        )
    failed = {"id": "wamid.REMIND2", "status": "failed", "recipient_id": "919811111111",
              "errors": [{"code": 131026, "title": "Message undeliverable"}]}
    await post_signed(client, meta_payload(statuses=[failed]))
    async with session_factory() as db:
        row = (await db.execute(select(NotificationMessage).where(NotificationMessage.provider_message_id == "wamid.REMIND2"))).scalar_one()
    assert row.status.value == "failed" and row.error_code == "131026" and row.error_message == "Message undeliverable"


async def test_retried_webhook_is_handled_once(client, world, cloud_api, session_factory):
    from app.models.notification import NotificationMessage

    cloud_api()
    with respx.mock() as mock:
        route = mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.OUT"}]})
        )
        for _ in range(2):
            resp = await post_signed(client, meta_payload(messages=[text_msg("wamid.IN1", "Yes")]))
            assert resp.status_code == 200
    async with session_factory() as db:
        inbound = (await db.execute(select(NotificationMessage).where(NotificationMessage.provider_message_id == "wamid.IN1"))).scalars().all()
    assert len(inbound) == 1 and inbound[0].status.value == "received"
    replies = [b for b in sent_bodies(route) if b.get("type") == "text"]
    assert len(replies) == 1 and "confirmed" in replies[0]["text"]["body"]
    # The guest's message is marked read, with "typing…" while the reply goes out.
    read = [b for b in sent_bodies(route) if b.get("status") == "read"]
    assert read == [{"messaging_product": "whatsapp", "status": "read", "message_id": "wamid.IN1", "typing_indicator": {"type": "text"}}]


async def test_unclear_reply_gets_rsvp_buttons_once_and_a_tap_counts(client, world, cloud_api, session_factory):
    cloud_api()
    with respx.mock() as mock:
        route = mock.post(f"{GRAPH}/1112223334/messages").mock(
            return_value=_Response(200, json={"messages": [{"id": "wamid.OUT"}]})
        )
        await post_signed(client, meta_payload(messages=[text_msg("wamid.Q1", "Which hotel are we in?")]))
        await post_signed(client, meta_payload(messages=[text_msg("wamid.Q2", "And the sangeet time?")]))
        buttons = [b for b in sent_bodies(route) if b.get("type") == "interactive"]
        assert len(buttons) == 1  # not again within a day
        ids = [btn["reply"]["id"] for btn in buttons[0]["interactive"]["action"]["buttons"]]
        assert ids == ["RSVP_YES", "RSVP_NO"]

        tap = {"from": "919811111111", "id": "wamid.TAP", "type": "interactive",
               "context": {"id": "wamid.OUT"},
               "interactive": {"type": "button_reply", "button_reply": {"id": "RSVP_NO", "title": "Can't attend"}}}
        await post_signed(client, meta_payload(messages=[tap]))
    async with session_factory() as db:
        guest = await db.get(Guest, world.guest_a1)
    assert guest.overall_rsvp_status == RsvpStatus.NOT_ATTENDING


async def test_reply_from_unknown_number_is_ignored(client, world, cloud_api):
    cloud_api()
    with respx.mock(assert_all_called=False) as mock:
        route = mock.post(f"{GRAPH}/1112223334/messages").mock(return_value=_Response(200, json={}))
        resp = await post_signed(client, meta_payload(messages=[text_msg("wamid.X", "Yes", phone="447700900123")]))
    assert resp.status_code == 200 and route.call_count == 0


def test_template_script_creates_all_four(cloud_api, monkeypatch, capsys):
    import re as _re

    from scripts import whatsapp_templates

    cloud_api(whatsapp_cloud_business_account_id="9988776655")
    with respx.mock(assert_all_called=True) as mock:
        route = mock.post(f"{GRAPH}/9988776655/message_templates").mock(
            return_value=_Response(200, json={"id": "1", "status": "PENDING"})
        )
        monkeypatch.setattr("sys.argv", ["whatsapp_templates", "--create"])
        assert whatsapp_templates.main() == 0
    sent = sent_bodies(route)
    assert [t["name"] for t in sent] == [
        "shadivyaha_rsvp_reminder", "shadivyaha_room_confirmed", "shadivyaha_pickup_assigned", "shadivyaha_login_code"
    ]
    assert {t["language"] for t in sent} == {"en"}
    # Each body has exactly as many {{n}} as the code passes, with an example for each.
    for t, count in zip(sent[:3], (4, 5, 6)):
        body = next(c for c in t["components"] if c["type"] == "BODY")
        assert sorted(set(_re.findall(r"\{\{(\d+)\}\}", body["text"]))) == [str(i) for i in range(1, count + 1)]
        assert len(body["example"]["body_text"][0]) == count
    assert "WHATSAPP_RSVP_TEMPLATE=shadivyaha_rsvp_reminder" in capsys.readouterr().out
