"""Team & roles: the master adds staff, sets their role, weddings and departments.

New members get a temporary password that is returned once and never stored in
clear. Deactivating a member or changing their role ends their open sessions:
``get_principal`` checks every staff token against the account.
"""

from __future__ import annotations

import secrets
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.deps import DbSession, OwnerPrincipal, require_owner, require_staff
from app.models.enums import StaffRole
from app.models.event import Event
from app.models.org import EventStaffAssignment, StaffUser
from app.models.planning import DepartmentMember, WeddingDepartment
from app.schemas.team import (
    PasswordReset,
    TeamDepartment,
    TeamMemberCreated,
    TeamMemberIn,
    TeamMemberOut,
    TeamMemberPatch,
    TeamWedding,
)
from app.security import hash_password
from app.services.phone import normalise_phone

router = APIRouter(
    prefix="/api/v1/admin/team",
    tags=["admin_team"],
    dependencies=[Depends(require_staff), Depends(require_owner)],
)

# No look-alike characters, so it can be read out over the phone.
_ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def _temporary_password() -> str:
    body = "".join(secrets.choice(_ALPHABET) for _ in range(10))
    return f"Sv-{body}-{secrets.randbelow(90) + 10}"


def _phone(raw: str | None) -> str | None:
    if not raw or not raw.strip():
        return None
    try:
        return normalise_phone(raw, region="IN")
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc


async def _member(db: DbSession, principal: OwnerPrincipal, staff_id: uuid.UUID) -> StaffUser:
    user = (
        await db.execute(
            select(StaffUser)
            .options(selectinload(StaffUser.event_assignments))
            .where(StaffUser.id == staff_id, StaffUser.organization_id == principal.organization_id)
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")
    return user


async def _org_events(db: DbSession, principal: OwnerPrincipal, ids: list[uuid.UUID]) -> set[uuid.UUID]:
    if not ids:
        return set()
    found = set(
        (
            await db.execute(
                select(Event.id).where(Event.id.in_(ids), Event.organization_id == principal.organization_id)
            )
        ).scalars()
    )
    if found != set(ids):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Wedding not found")
    return found


async def _org_departments(
    db: DbSession, principal: OwnerPrincipal, ids: list[uuid.UUID]
) -> list[WeddingDepartment]:
    if not ids:
        return []
    deps = list(
        (
            await db.execute(
                select(WeddingDepartment)
                .join(Event, Event.id == WeddingDepartment.event_id)
                .where(WeddingDepartment.id.in_(ids), Event.organization_id == principal.organization_id)
            )
        ).scalars()
    )
    if len(deps) != len(set(ids)):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found")
    return deps


async def _set_weddings(db: DbSession, user: StaffUser, event_ids: set[uuid.UUID]) -> None:
    for a in list(user.event_assignments):
        if a.event_id not in event_ids:
            user.event_assignments.remove(a)
        else:
            a.role_on_event = user.role
    have = {a.event_id for a in user.event_assignments}
    for eid in event_ids - have:
        user.event_assignments.append(EventStaffAssignment(event_id=eid, role_on_event=user.role))


async def _set_departments(db: DbSession, user: StaffUser, deps: list[WeddingDepartment]) -> None:
    wanted = {d.id for d in deps}
    rows = (await db.execute(select(DepartmentMember).where(DepartmentMember.staff_user_id == user.id))).scalars()
    have = set()
    for row in rows:
        if row.department_id in wanted:
            have.add(row.department_id)
        else:
            await db.delete(row)
    for did in wanted - have:
        db.add(DepartmentMember(department_id=did, staff_user_id=user.id))


async def _out(db: DbSession, user: StaffUser) -> TeamMemberOut:
    weddings = (
        await db.execute(
            select(Event.id, Event.name)
            .join(EventStaffAssignment, EventStaffAssignment.event_id == Event.id)
            .where(EventStaffAssignment.staff_user_id == user.id)
            .order_by(Event.start_date)
        )
    ).all()
    member_of = set(
        (await db.execute(select(DepartmentMember.department_id).where(DepartmentMember.staff_user_id == user.id)))
        .scalars()
    )
    deps = (
        await db.execute(
            select(WeddingDepartment)
            .where((WeddingDepartment.id.in_(member_of)) | (WeddingDepartment.head_staff_id == user.id))
            .order_by(WeddingDepartment.name)
        )
    ).scalars()
    return TeamMemberOut(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        role=user.role,
        is_active=user.is_active,
        last_login_at=user.last_login_at,
        weddings=[TeamWedding(id=i, name=n) for i, n in weddings],
        departments=[
            TeamDepartment(id=d.id, name=d.name, event_id=d.event_id, is_head=d.head_staff_id == user.id)
            for d in deps
        ],
    )


@router.get("", response_model=list[TeamMemberOut])
async def list_team(principal: OwnerPrincipal, db: DbSession) -> list[TeamMemberOut]:
    users = (
        await db.execute(
            select(StaffUser)
            .where(StaffUser.organization_id == principal.organization_id)
            .order_by(StaffUser.is_active.desc(), StaffUser.full_name)
        )
    ).scalars().all()
    return [await _out(db, u) for u in users]


@router.post("", response_model=TeamMemberCreated, status_code=status.HTTP_201_CREATED)
async def add_member(body: TeamMemberIn, principal: OwnerPrincipal, db: DbSession) -> TeamMemberCreated:
    email = body.email.strip().lower()
    # Login looks staff up by email alone, so an email may exist only once.
    clash = (await db.execute(select(StaffUser.id).where(func.lower(StaffUser.email) == email))).first()
    if clash:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"{email} is already on the team")
    deps = await _org_departments(db, principal, body.department_ids)
    # Department members must be able to open their department's wedding.
    event_ids = await _org_events(db, principal, body.event_ids) | {d.event_id for d in deps}
    password = _temporary_password()
    user = StaffUser(
        organization_id=principal.organization_id,
        full_name=body.full_name.strip(),
        email=email,
        phone=_phone(body.phone),
        role=body.role,
        password_hash=hash_password(password),
        is_active=True,
        event_assignments=[],
    )
    db.add(user)
    await db.flush()
    await _set_weddings(db, user, event_ids)
    await _set_departments(db, user, deps)
    await db.commit()
    out = await _out(db, await _member(db, principal, user.id))
    return TeamMemberCreated(**out.model_dump(), temporary_password=password)


@router.patch("/{staff_id}", response_model=TeamMemberOut)
async def update_member(
    staff_id: uuid.UUID, body: TeamMemberPatch, principal: OwnerPrincipal, db: DbSession
) -> TeamMemberOut:
    user = await _member(db, principal, staff_id)
    data = body.model_dump(exclude_unset=True)
    if user.id == principal.subject_id:
        if data.get("is_active") is False:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You cannot deactivate yourself")
        if data.get("role") not in (None, StaffRole.OWNER):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You cannot remove your own master role")
    if data.get("full_name"):
        user.full_name = data["full_name"].strip()
    if "phone" in data:
        user.phone = _phone(data["phone"])
    if data.get("role"):
        user.role = data["role"]
    if data.get("is_active") is not None:
        user.is_active = data["is_active"]
        if user.is_active:
            user.failed_login_count = 0
            user.locked_until = None
    deps = None
    if data.get("department_ids") is not None:
        deps = await _org_departments(db, principal, data["department_ids"])
        await _set_departments(db, user, deps)
    if data.get("event_ids") is not None:
        event_ids = await _org_events(db, principal, data["event_ids"])
        if deps is not None:
            event_ids |= {d.event_id for d in deps}
        await _set_weddings(db, user, event_ids)
    elif deps is not None or data.get("role"):
        await _set_weddings(db, user, {a.event_id for a in user.event_assignments} | {d.event_id for d in deps or []})
    await db.commit()
    return await _out(db, await _member(db, principal, user.id))


@router.post("/{staff_id}/reset-password", response_model=PasswordReset)
async def reset_password(staff_id: uuid.UUID, principal: OwnerPrincipal, db: DbSession) -> PasswordReset:
    user = await _member(db, principal, staff_id)
    password = _temporary_password()
    user.password_hash = hash_password(password)
    user.failed_login_count = 0
    user.locked_until = None
    await db.commit()
    return PasswordReset(temporary_password=password)
