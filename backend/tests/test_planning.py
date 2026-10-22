"""Tasks, meeting minutes (with Excel export), ceremonies and the wedding timeline."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from io import BytesIO

from openpyxl import load_workbook

from app.models.enums import StaffRole
from tests.conftest import bearer, staff_token
from tests.test_flows import coordinator, hospitality, owner


def url(world, suffix):
    return f"/api/v1/admin/events/{world.event_a}{suffix}"


async def new_task(client, world, headers=None, **body):
    payload = {"title": "Confirm mehendi artists", **body}
    resp = await client.post(url(world, "/tasks"), json=payload, headers=headers or hospitality(world))
    assert resp.status_code == 201, resp.text
    return resp.json()


async def test_tasks_are_saved_and_ordered_by_urgency(client, world):
    soon = (datetime.now(UTC) + timedelta(days=1)).isoformat()
    later = (datetime.now(UTC) + timedelta(days=5)).isoformat()
    await new_task(client, world, title="Print menus", priority="low", due_at=soon)
    await new_task(client, world, title="Book dhol", priority="urgent", due_at=later, department="Entertainment")
    await new_task(client, world, title="Florist call", priority="urgent", due_at=soon, department="Decor")
    done = await new_task(client, world, title="Send invites", priority="urgent", status="done")
    assert done["completed_at"] is not None

    tasks = (await client.get(url(world, "/tasks"), headers=coordinator(world))).json()
    assert [t["title"] for t in tasks] == ["Florist call", "Book dhol", "Print menus", "Send invites"]
    assert tasks[0]["is_important"] is True and tasks[2]["is_important"] is False

    decor = (await client.get(url(world, "/tasks?department=Decor"), headers=coordinator(world))).json()
    assert [t["title"] for t in decor] == ["Florist call"]


async def test_overdue_and_completion(client, world):
    past = (datetime.now(UTC) - timedelta(hours=2)).isoformat()
    task = await new_task(client, world, due_at=past, priority="high")
    assert task["is_overdue"] is True
    resp = await client.patch(url(world, f"/tasks/{task['id']}"), json={"status": "done"}, headers=hospitality(world))
    assert resp.json()["is_overdue"] is False and resp.json()["completed_at"] is not None
    reopened = await client.patch(url(world, f"/tasks/{task['id']}"), json={"status": "todo"}, headers=hospitality(world))
    assert reopened.json()["completed_at"] is None


async def test_task_links_must_belong_to_the_wedding(client, world):
    bad_fn = await client.post(
        url(world, "/tasks"), json={"title": "X task", "function_id": str(world.function_b)}, headers=hospitality(world)
    )
    assert bad_fn.status_code == 404
    bad_staff = await client.post(
        url(world, "/tasks"), json={"title": "X task", "assignee_staff_id": str(world.owner_b)}, headers=hospitality(world)
    )
    assert bad_staff.status_code == 404


async def test_other_company_cannot_touch_tasks(client, world):
    task = await new_task(client, world)
    other = bearer(staff_token(world.owner_b, world.org_b, StaffRole.OWNER))
    assert (await client.get(url(world, "/tasks"), headers=other)).status_code == 404
    assert (
        await client.patch(url(world, f"/tasks/{task['id']}"), json={"status": "done"}, headers=other)
    ).status_code == 404


async def test_minutes_round_trip_and_excel_export(client, world):
    resp = await client.post(
        url(world, "/minutes"),
        json={
            "title": "Sangeet planning call",
            "attendees": ["Ananya's mother", " Karan ", ""],
            "decisions": "Stage moves to the lawn. Dinner at 9.",
            "action_items": "Decor to resend layout",
        },
        headers=coordinator(world),
    )
    assert resp.status_code == 201, resp.text
    minute = resp.json()
    assert minute["attendees"] == ["Ananya's mother", "Karan"]

    export = await client.get(url(world, "/minutes/export"), headers=hospitality(world))
    assert export.status_code == 200
    assert export.headers["content-disposition"].startswith("attachment")
    ws = load_workbook(BytesIO(export.content)).active
    header = [c.value for c in ws[3]]
    row = dict(zip(header, [c.value for c in ws[4]]))
    assert (row["Meeting"], row["Decisions"], row["Attendees"]) == (
        "Sangeet planning call", "Stage moves to the lawn. Dinner at 9.", "Ananya's mother, Karan",
    )

    one = await client.get(url(world, f"/minutes/export?minute_id={minute['id']}"), headers=hospitality(world))
    assert one.status_code == 200


async def test_hospitality_cannot_write_minutes(client, world):
    resp = await client.post(
        url(world, "/minutes"), json={"title": "X meeting", "decisions": "Something"}, headers=hospitality(world)
    )
    assert resp.status_code == 403


async def test_timeline_merges_ceremonies_and_important_tasks(client, world):
    cer = await client.post(
        url(world, "/ceremonies"),
        json={
            "name": "Sangeet Night",
            "function_date": "2026-11-29",
            "starts_at": "2026-11-29T19:00:00+05:30",
            "venue_note": "Palace lawns",
        },
        headers=coordinator(world),
    )
    assert cer.status_code == 201, cer.text
    sangeet = cer.json()
    await new_task(
        client, world, title="Sound check", priority="urgent", due_at="2026-11-29T16:00:00+05:30", function_id=sangeet["id"]
    )
    await new_task(client, world, title="Minor errand", priority="low", due_at="2026-11-29T10:00:00+05:30")
    await new_task(client, world, title="Done thing", priority="urgent", status="done", due_at="2026-11-29T09:00:00+05:30")

    timeline = (await client.get(url(world, "/timeline"), headers=hospitality(world))).json()
    titles = [e["title"] for e in timeline if e["day"] == "2026-11-29"]
    assert titles == ["Sound check", "Sangeet Night"]  # important open task first, before the evening
    task_entry = next(e for e in timeline if e["title"] == "Sound check")
    assert (task_entry["kind"], task_entry["ceremony_name"]) == ("task", "Sangeet Night")

    renamed = await client.patch(
        url(world, f"/ceremonies/{sangeet['id']}"), json={"name": "Sangeet & Cocktails"}, headers=coordinator(world)
    )
    assert renamed.json()["name"] == "Sangeet & Cocktails"
    assert (await client.delete(url(world, f"/ceremonies/{sangeet['id']}"), headers=coordinator(world))).status_code == 403
    assert (await client.delete(url(world, f"/ceremonies/{sangeet['id']}"), headers=owner(world))).status_code == 204
