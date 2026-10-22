"""Planning desk: tasks, meeting minutes, ceremonies and the wedding timeline."""

from __future__ import annotations

import re
import uuid
from datetime import UTC, datetime, time
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.deps import (
    CurrentEvent,
    CurrentStaffUser,
    DbSession,
    StaffPrincipal,
    get_event_for_principal,
    require_coordinator,
    require_owner,
    require_staff,
)
from app.models.enums import StaffRole, TaskPriority, TaskStatus
from app.models.event import EventFunction
from app.models.org import EventStaffAssignment, StaffUser
from app.models.planning import DepartmentMember, MeetingMinute, Task, WeddingDepartment
from app.schemas.event import EventFunctionOut
from app.schemas.planning import (
    DepartmentIn,
    DepartmentOut,
    DepartmentPatch,
    DepartmentPerson,
    CeremonyIn,
    CeremonyPatch,
    MinuteIn,
    MinuteOut,
    MinutePatch,
    TaskIn,
    TaskOut,
    TaskPatch,
    TimelineEntry,
)

router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}",
    tags=["admin_planning"],
    dependencies=[Depends(require_staff), Depends(get_event_for_principal)],
)

IMPORTANT = (TaskPriority.URGENT, TaskPriority.HIGH)


def _now() -> datetime:
    return datetime.now(UTC)


def _aware(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt if dt.tzinfo else dt.replace(tzinfo=UTC)


# ---------------------------------------------------------------------------
# Tasks
# ---------------------------------------------------------------------------


def _task_out(t: Task) -> TaskOut:
    due = _aware(t.due_at)
    return TaskOut(
        id=t.id,
        title=t.title,
        description=t.description,
        department=t.department,
        department_id=t.department_id,
        status=t.status,
        priority=t.priority,
        due_at=due,
        function_id=t.function_id,
        function_name=t.function.name if t.function else None,
        assignee_staff_id=t.assignee_staff_id,
        assignee_name=(t.assignee.full_name if t.assignee else None) or t.assignee_name,
        completed_at=t.completed_at,
        is_important=t.priority in IMPORTANT,
        is_overdue=bool(due and t.status != TaskStatus.DONE and due < _now()),
    )


def _tasks_query(event_id: uuid.UUID):
    return (
        select(Task)
        .options(selectinload(Task.function), selectinload(Task.assignee))
        .where(Task.event_id == event_id)
        # Reloads after a write must not reuse expired instances.
        .execution_options(populate_existing=True)
    )


async def _department(db: DbSession, event_id: uuid.UUID, department_id: uuid.UUID) -> WeddingDepartment:
    dep = (
        await db.execute(
            select(WeddingDepartment)
            .options(
                selectinload(WeddingDepartment.head),
                selectinload(WeddingDepartment.members).selectinload(DepartmentMember.staff),
            )
            .where(WeddingDepartment.id == department_id, WeddingDepartment.event_id == event_id)
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if dep is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found")
    return dep


async def _my_department_ids(db: DbSession, event_id: uuid.UUID, staff_id: uuid.UUID) -> set[uuid.UUID]:
    rows = (
        await db.execute(
            select(WeddingDepartment.id)
            .outerjoin(DepartmentMember, DepartmentMember.department_id == WeddingDepartment.id)
            .where(
                WeddingDepartment.event_id == event_id,
                (DepartmentMember.staff_user_id == staff_id) | (WeddingDepartment.head_staff_id == staff_id),
            )
        )
    ).scalars()
    return set(rows)


async def _visible_to(db: DbSession, event_id: uuid.UUID, principal: StaffPrincipal, tasks: list[Task]) -> list[Task]:
    """Department staff see only their departments' tasks and tasks given to them."""
    if principal.role is not StaffRole.DEPARTMENT_STAFF:
        return tasks
    mine = await _my_department_ids(db, event_id, principal.subject_id)
    return [t for t in tasks if t.department_id in mine or t.assignee_staff_id == principal.subject_id]


async def _check_links(db: DbSession, event: CurrentEvent, function_id, assignee_staff_id) -> None:
    if function_id:
        fn = (
            await db.execute(
                select(EventFunction).where(EventFunction.id == function_id, EventFunction.event_id == event.id)
            )
        ).scalar_one_or_none()
        if fn is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ceremony not found")
    if assignee_staff_id:
        staff = (
            await db.execute(
                select(StaffUser).where(
                    StaffUser.id == assignee_staff_id, StaffUser.organization_id == event.organization_id
                )
            )
        ).scalar_one_or_none()
        if staff is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")


async def _load_task(db: DbSession, event_id: uuid.UUID, task_id: uuid.UUID) -> Task:
    task = (await db.execute(_tasks_query(event_id).where(Task.id == task_id))).scalar_one_or_none()
    if task is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


_PRIORITY_ORDER = {TaskPriority.URGENT: 0, TaskPriority.HIGH: 1, TaskPriority.NORMAL: 2, TaskPriority.LOW: 3}


@router.get("/tasks", response_model=list[TaskOut])
async def list_tasks(
    event_id: uuid.UUID,
    db: DbSession,
    principal: StaffPrincipal,
    department: str | None = None,
    department_id: uuid.UUID | None = None,
    important_only: bool = False,
    include_done: bool = True,
) -> list[TaskOut]:
    """Tasks, most pressing first: open before done, then by priority and due time."""
    stmt = _tasks_query(event_id)
    if department:
        stmt = stmt.where(Task.department == department)
    if department_id:
        stmt = stmt.where(Task.department_id == department_id)
    if important_only:
        stmt = stmt.where(Task.priority.in_(IMPORTANT))
    if not include_done:
        stmt = stmt.where(Task.status != TaskStatus.DONE)
    tasks = await _visible_to(db, event_id, principal, list((await db.execute(stmt)).scalars().all()))
    far = datetime.max.replace(tzinfo=UTC)
    tasks = sorted(
        tasks,
        key=lambda t: (t.status == TaskStatus.DONE, _PRIORITY_ORDER[t.priority], _aware(t.due_at) or far, t.title),
    )
    return [_task_out(t) for t in tasks]


@router.post("/tasks", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
async def create_task(
    event_id: uuid.UUID, body: TaskIn, event: CurrentEvent, me: CurrentStaffUser, db: DbSession
) -> TaskOut:
    if me.role is StaffRole.DEPARTMENT_STAFF:
        # Department staff add tasks only to their own departments, or for themselves.
        if body.department_id and body.department_id not in await _my_department_ids(db, event.id, me.id):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your department")
        if not body.department_id:
            body.assignee_staff_id = me.id
    await _check_links(db, event, body.function_id, body.assignee_staff_id)
    dep_name = (body.department or "").strip() or None
    if body.department_id:
        dep_name = (await _department(db, event.id, body.department_id)).name
    task = Task(
        event_id=event.id,
        title=body.title.strip(),
        description=body.description,
        department=dep_name,
        department_id=body.department_id,
        priority=body.priority,
        status=body.status,
        due_at=body.due_at,
        function_id=body.function_id,
        assignee_staff_id=body.assignee_staff_id,
        assignee_name=(body.assignee_name or "").strip() or None,
        created_by_staff_id=me.id,
        completed_at=_now() if body.status == TaskStatus.DONE else None,
    )
    db.add(task)
    await db.commit()
    return _task_out(await _load_task(db, event.id, task.id))


@router.patch("/tasks/{task_id}", response_model=TaskOut)
async def update_task(
    event_id: uuid.UUID,
    task_id: uuid.UUID,
    body: TaskPatch,
    event: CurrentEvent,
    principal: StaffPrincipal,
    db: DbSession,
) -> TaskOut:
    task = await _load_task(db, event.id, task_id)
    data = body.model_dump(exclude_unset=True)
    if principal.role is StaffRole.DEPARTMENT_STAFF:
        if not await _visible_to(db, event.id, principal, [task]):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
        # They move their work along; reassigning or re-filing is for coordinators.
        data = {k: v for k, v in data.items() if k in {"status", "description"}}
    await _check_links(db, event, data.get("function_id"), data.get("assignee_staff_id"))
    if data.get("department_id"):
        data["department"] = (await _department(db, event.id, data["department_id"])).name
    elif "department_id" in data:
        data.setdefault("department", None)
    for field, value in data.items():
        setattr(task, field, value)
    if "status" in data:
        task.completed_at = _now() if task.status == TaskStatus.DONE else None
    await db.commit()
    return _task_out(await _load_task(db, event_id, task_id))


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_coordinator)])
async def delete_task(event_id: uuid.UUID, task_id: uuid.UUID, db: DbSession) -> Response:
    task = await _load_task(db, event_id, task_id)
    await db.delete(task)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# Meeting minutes
# ---------------------------------------------------------------------------


def _minute_out(m: MeetingMinute) -> MinuteOut:
    return MinuteOut(
        id=m.id,
        title=m.title,
        held_at=_aware(m.held_at),
        attendees=m.attendees or [],
        agenda=m.agenda,
        decisions=m.decisions,
        action_items=m.action_items,
        recorded_by_name=m.recorded_by.full_name if m.recorded_by else None,
        created_at=m.created_at,
    )


async def _minutes(db: DbSession, event_id: uuid.UUID) -> list[MeetingMinute]:
    rows = (
        await db.execute(
            select(MeetingMinute)
            .options(selectinload(MeetingMinute.recorded_by))
            .where(MeetingMinute.event_id == event_id)
        )
    ).scalars().all()
    return sorted(rows, key=lambda m: _aware(m.held_at) or _aware(m.created_at), reverse=True)


async def _load_minute(db: DbSession, event_id: uuid.UUID, minute_id: uuid.UUID) -> MeetingMinute:
    m = (
        await db.execute(
            select(MeetingMinute)
            .options(selectinload(MeetingMinute.recorded_by))
            .where(MeetingMinute.id == minute_id, MeetingMinute.event_id == event_id)
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if m is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Minutes not found")
    return m


def _clean_names(names: list[str]) -> list[str]:
    return [n.strip() for n in names if n and n.strip()]


@router.get("/minutes", response_model=list[MinuteOut])
async def list_minutes(event_id: uuid.UUID, db: DbSession) -> list[MinuteOut]:
    return [_minute_out(m) for m in await _minutes(db, event_id)]


@router.get("/minutes/export")
async def export_minutes(
    event_id: uuid.UUID, event: CurrentEvent, db: DbSession, minute_id: uuid.UUID | None = Query(default=None)
) -> Response:
    """Excel download of all minutes, or one meeting with ``minute_id``."""
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font

    rows = [await _load_minute(db, event_id, minute_id)] if minute_id else await _minutes(db, event_id)
    wb = Workbook()
    ws = wb.active
    ws.title = "Minutes"
    ws.append([f"{event.name} — meeting minutes"])
    ws["A1"].font = Font(bold=True, size=13)
    ws.append([])
    header = ["Date", "Meeting", "Attendees", "Agenda", "Decisions", "Action items", "Recorded by"]
    ws.append(header)
    for cell in ws[3]:
        cell.font = Font(bold=True)
    for m in rows:
        held = _aware(m.held_at) or _aware(m.created_at)
        ws.append([
            held.strftime("%d %b %Y %H:%M") if held else "",
            m.title,
            ", ".join(m.attendees or []),
            m.agenda or "",
            m.decisions,
            m.action_items or "",
            m.recorded_by.full_name if m.recorded_by else "",
        ])
    for col, width in zip("ABCDEFG", (18, 28, 30, 40, 60, 50, 18)):
        ws.column_dimensions[col].width = width
    for row in ws.iter_rows(min_row=4):
        for cell in row:
            cell.alignment = Alignment(wrap_text=True, vertical="top")
    buf = BytesIO()
    wb.save(buf)
    slug = re.sub(r"[^A-Za-z0-9-]+", "-", event.code or str(event_id)).strip("-")
    return Response(
        content=buf.getvalue(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="minutes-{slug}.xlsx"'},
    )


@router.post(
    "/minutes",
    response_model=MinuteOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_coordinator)],
)
async def create_minute(
    event_id: uuid.UUID, body: MinuteIn, event: CurrentEvent, me: CurrentStaffUser, db: DbSession
) -> MinuteOut:
    m = MeetingMinute(
        event_id=event.id,
        title=body.title.strip(),
        held_at=body.held_at or _now(),
        attendees=_clean_names(body.attendees),
        agenda=body.agenda,
        decisions=body.decisions.strip(),
        action_items=body.action_items,
        recorded_by_staff_id=me.id,
    )
    db.add(m)
    await db.commit()
    return _minute_out(await _load_minute(db, event.id, m.id))


@router.patch("/minutes/{minute_id}", response_model=MinuteOut, dependencies=[Depends(require_coordinator)])
async def update_minute(event_id: uuid.UUID, minute_id: uuid.UUID, body: MinutePatch, db: DbSession) -> MinuteOut:
    m = await _load_minute(db, event_id, minute_id)
    data = body.model_dump(exclude_unset=True)
    if "attendees" in data and data["attendees"] is not None:
        data["attendees"] = _clean_names(data["attendees"])
    for field, value in data.items():
        if value is not None or field in {"agenda", "action_items", "held_at"}:
            setattr(m, field, value)
    await db.commit()
    return _minute_out(await _load_minute(db, event_id, minute_id))


@router.delete("/minutes/{minute_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_owner)])
async def delete_minute(event_id: uuid.UUID, minute_id: uuid.UUID, db: DbSession) -> Response:
    await db.delete(await _load_minute(db, event_id, minute_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# Ceremonies (the timeline's backbone)
# ---------------------------------------------------------------------------


async def _load_ceremony(db: DbSession, event_id: uuid.UUID, function_id: uuid.UUID) -> EventFunction:
    fn = (
        await db.execute(
            select(EventFunction).where(EventFunction.id == function_id, EventFunction.event_id == event_id)
        )
    ).scalar_one_or_none()
    if fn is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ceremony not found")
    return fn


@router.post(
    "/ceremonies",
    response_model=EventFunctionOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_coordinator)],
)
async def create_ceremony(event_id: uuid.UUID, body: CeremonyIn, event: CurrentEvent, db: DbSession) -> EventFunction:
    base = re.sub(r"[^a-z0-9]+", "-", body.name.lower()).strip("-")[:50] or "ceremony"
    existing = set(
        (await db.execute(select(EventFunction.slug).where(EventFunction.event_id == event.id))).scalars()
    )
    slug, n = base, 2
    while slug in existing:
        slug, n = f"{base}-{n}", n + 1
    count = len(existing)
    fn = EventFunction(event_id=event.id, slug=slug, sequence=count + 1, **body.model_dump())
    db.add(fn)
    await db.commit()
    await db.refresh(fn)
    return fn


@router.patch("/ceremonies/{function_id}", response_model=EventFunctionOut, dependencies=[Depends(require_coordinator)])
async def update_ceremony(
    event_id: uuid.UUID, function_id: uuid.UUID, body: CeremonyPatch, db: DbSession
) -> EventFunction:
    fn = await _load_ceremony(db, event_id, function_id)
    for field, value in body.model_dump(exclude_unset=True).items():
        if value is not None or field in {"starts_at", "ends_at", "call_time", "venue_note", "dress_code", "description"}:
            setattr(fn, field, value)
    await db.commit()
    await db.refresh(fn)
    return fn


@router.delete(
    "/ceremonies/{function_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_owner)]
)
async def delete_ceremony(event_id: uuid.UUID, function_id: uuid.UUID, db: DbSession) -> Response:
    await db.delete(await _load_ceremony(db, event_id, function_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# Timeline
# ---------------------------------------------------------------------------


@router.get("/timeline", response_model=list[TimelineEntry])
async def wedding_timeline(
    event_id: uuid.UUID, db: DbSession, principal: StaffPrincipal, include_tasks: bool = True
) -> list[TimelineEntry]:
    """Ceremonies plus important (urgent / high) open tasks, in time order."""
    entries: list[TimelineEntry] = []
    functions = (
        await db.execute(select(EventFunction).where(EventFunction.event_id == event_id))
    ).scalars().all()
    for fn in functions:
        start = _aware(fn.starts_at) or datetime.combine(fn.function_date, fn.call_time or time(0, 0), tzinfo=UTC)
        entries.append(
            TimelineEntry(
                kind="ceremony",
                id=fn.id,
                title=fn.name,
                at=start,
                day=fn.function_date,
                starts_at=_aware(fn.starts_at),
                ends_at=_aware(fn.ends_at),
                venue=fn.venue_note,
                dress_code=fn.dress_code,
                is_guest_visible=fn.is_guest_visible,
            )
        )
    if include_tasks:
        tasks = await _visible_to(
            db,
            event_id,
            principal,
            list(
                (
                    await db.execute(
                        _tasks_query(event_id).where(Task.priority.in_(IMPORTANT), Task.status != TaskStatus.DONE)
                    )
                ).scalars()
            ),
        )
        for t in tasks:
            out = _task_out(t)
            entries.append(
                TimelineEntry(
                    kind="task",
                    id=t.id,
                    title=t.title,
                    at=out.due_at,
                    day=out.due_at.date() if out.due_at else None,
                    department=t.department,
                    priority=t.priority,
                    status=t.status,
                    assignee_name=out.assignee_name,
                    ceremony_name=out.function_name,
                    is_overdue=out.is_overdue,
                )
            )
    far = datetime.max.replace(tzinfo=UTC)
    entries.sort(key=lambda e: (e.at or far, e.kind != "ceremony", e.title))
    return entries


# ---------------------------------------------------------------------------
# Departments
# ---------------------------------------------------------------------------


def _person(staff) -> DepartmentPerson:
    return DepartmentPerson(id=staff.id, name=staff.full_name, email=staff.email, phone=staff.phone)


async def _staff_of_org(db: DbSession, event: CurrentEvent, ids: list[uuid.UUID]) -> list[StaffUser]:
    if not ids:
        return []
    staff = list(
        (
            await db.execute(
                select(StaffUser).where(StaffUser.id.in_(ids), StaffUser.organization_id == event.organization_id)
            )
        ).scalars()
    )
    if len(staff) != len(set(ids)):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")
    return staff


async def _assign_to_wedding(db: DbSession, event: CurrentEvent, staff_ids: list[uuid.UUID | None]) -> None:
    """Department people must be on the wedding to open it."""
    ids = {i for i in staff_ids if i}
    if not ids:
        return
    have = set(
        (
            await db.execute(
                select(EventStaffAssignment.staff_user_id).where(
                    EventStaffAssignment.event_id == event.id, EventStaffAssignment.staff_user_id.in_(ids)
                )
            )
        ).scalars()
    )
    for staff in (await db.execute(select(StaffUser).where(StaffUser.id.in_(ids - have)))).scalars():
        db.add(EventStaffAssignment(event_id=event.id, staff_user_id=staff.id, role_on_event=staff.role))


async def _department_out(db: DbSession, dep: WeddingDepartment) -> DepartmentOut:
    tasks = (
        await db.execute(select(Task).where(Task.event_id == dep.event_id, Task.department_id == dep.id))
    ).scalars().all()
    now = _now()
    open_tasks = [t for t in tasks if t.status != TaskStatus.DONE]
    return DepartmentOut(
        id=dep.id,
        name=dep.name,
        description=dep.description,
        head=_person(dep.head) if dep.head else None,
        members=sorted((_person(m.staff) for m in dep.members), key=lambda p: p.name),
        open_tasks=len(open_tasks),
        overdue_tasks=sum(1 for t in open_tasks if t.due_at and _aware(t.due_at) < now),
        done_tasks=len(tasks) - len(open_tasks),
    )


@router.get("/departments", response_model=list[DepartmentOut])
async def list_departments(event_id: uuid.UUID, db: DbSession, principal: StaffPrincipal) -> list[DepartmentOut]:
    stmt = (
        select(WeddingDepartment)
        .options(
            selectinload(WeddingDepartment.head),
            selectinload(WeddingDepartment.members).selectinload(DepartmentMember.staff),
        )
        .where(WeddingDepartment.event_id == event_id)
        .order_by(WeddingDepartment.name)
    )
    if principal.role is StaffRole.DEPARTMENT_STAFF:
        stmt = stmt.where(WeddingDepartment.id.in_(await _my_department_ids(db, event_id, principal.subject_id)))
    deps = (await db.execute(stmt)).scalars().all()
    return [await _department_out(db, d) for d in deps]


@router.post(
    "/departments",
    response_model=DepartmentOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_owner)],
)
async def create_department(event_id: uuid.UUID, body: DepartmentIn, event: CurrentEvent, db: DbSession) -> DepartmentOut:
    name = body.name.strip()
    clash = (
        await db.execute(
            select(WeddingDepartment.id).where(
                WeddingDepartment.event_id == event.id, func.lower(WeddingDepartment.name) == name.lower()
            )
        )
    ).first()
    if clash:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"A department called {name} already exists")
    if body.head_staff_id:
        await _staff_of_org(db, event, [body.head_staff_id])
    members = await _staff_of_org(db, event, list(dict.fromkeys(body.member_ids)))
    dep = WeddingDepartment(event_id=event.id, name=name, description=body.description, head_staff_id=body.head_staff_id)
    db.add(dep)
    await db.flush()
    for m in members:
        db.add(DepartmentMember(department_id=dep.id, staff_user_id=m.id))
    await _assign_to_wedding(db, event, [body.head_staff_id, *(m.id for m in members)])
    await db.commit()
    return await _department_out(db, await _department(db, event.id, dep.id))


@router.patch("/departments/{department_id}", response_model=DepartmentOut, dependencies=[Depends(require_owner)])
async def update_department(
    event_id: uuid.UUID, department_id: uuid.UUID, body: DepartmentPatch, event: CurrentEvent, db: DbSession
) -> DepartmentOut:
    dep = await _department(db, event.id, department_id)
    data = body.model_dump(exclude_unset=True)
    if data.get("name"):
        dep.name = data["name"].strip()
        # Keep the label on this department's tasks in step with the rename.
        for t in (await db.execute(select(Task).where(Task.department_id == dep.id))).scalars():
            t.department = dep.name
    if "description" in data:
        dep.description = data["description"]
    if "head_staff_id" in data:
        if data["head_staff_id"]:
            await _staff_of_org(db, event, [data["head_staff_id"]])
        dep.head_staff_id = data["head_staff_id"]
    if data.get("member_ids") is not None:
        wanted = await _staff_of_org(db, event, list(dict.fromkeys(data["member_ids"])))
        wanted_ids = {m.id for m in wanted}
        for m in list(dep.members):
            if m.staff_user_id not in wanted_ids:
                dep.members.remove(m)
        have = {m.staff_user_id for m in dep.members}
        for sid in wanted_ids - have:
            db.add(DepartmentMember(department_id=dep.id, staff_user_id=sid))
        await _assign_to_wedding(db, event, list(wanted_ids))
    if data.get("head_staff_id"):
        await _assign_to_wedding(db, event, [data["head_staff_id"]])
    await db.commit()
    return await _department_out(db, await _department(db, event.id, dep.id))


@router.delete(
    "/departments/{department_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_owner)]
)
async def delete_department(event_id: uuid.UUID, department_id: uuid.UUID, db: DbSession) -> Response:
    """Tasks of the department keep their label but lose the link."""
    await db.delete(await _department(db, event_id, department_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
