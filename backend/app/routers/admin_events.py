"""Admin events endpoints."""

from __future__ import annotations

import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import (
    CurrentEvent,
    DbSession,
    StaffPrincipal,
    get_event_for_principal,
    require_owner,
    require_staff,
)
from app.models.enums import EventStatus, StaffRole
from app.models.event import Client, Event
from app.models.org import EventStaffAssignment, StaffUser
from app.schemas.event import EventCreate, EventOut, EventUpdate
from app.services.scoping import visible_event_ids

router = APIRouter(
    prefix="/api/v1/admin/events",
    tags=["admin_events"],
    dependencies=[Depends(require_staff)],
)

@router.get("", response_model=list[EventOut])
async def list_events(principal: StaffPrincipal, db: DbSession) -> list[EventOut]:
    """List the wedding events this staff member may see."""
    event_ids = await visible_event_ids(db, principal)
    stmt = (
        select(Event)
        .options(selectinload(Event.functions))
        .where(Event.id.in_(event_ids))
        .order_by(Event.start_date)
    )
    events = (await db.execute(stmt)).scalars().all()
    return events

@router.post(
    "",
    response_model=EventOut,
    status_code=status.HTTP_201_CREATED,
    # Weddings, departments and team accounts are created and edited by the master only.
    dependencies=[Depends(require_owner)],
)
async def create_event(
    body: EventCreate,
    principal: StaffPrincipal,
    db: DbSession,
) -> EventOut:
    """Create a new wedding event.

    organization_id is derived strictly from the authenticated staff JWT.
    """
    if body.end_date < body.start_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="End date cannot be earlier than start date",
        )

    code = body.code.strip().upper()
    if not code:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Event code is required",
        )

    # Check for duplicate event code in this organization
    existing = (
        await db.execute(
            select(Event).where(
                Event.organization_id == principal.organization_id,
                Event.code == code,
            )
        )
    ).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A wedding with event code '{code}' already exists.",
        )

    # Resolve or create a client for this organization
    client = (
        await db.execute(
            select(Client).where(Client.organization_id == principal.organization_id)
        )
    ).scalars().first()
    if not client:
        client_display = (
            f"{body.bride_name or 'Wedding'} & {body.groom_name or 'Family'}".strip()
            or body.name
        )
        client = Client(
            organization_id=principal.organization_id,
            display_name=client_display,
            primary_contact_name=body.bride_name or body.name,
            email=f"client-{code.lower()}@shadivyaha.com",
            phone="+919999999999",
            is_active=True,
        )
        db.add(client)
        await db.flush()

    event = Event(
        organization_id=principal.organization_id,
        client_id=client.id,
        name=body.name.strip(),
        code=code,
        bride_name=body.bride_name.strip() if body.bride_name else None,
        groom_name=body.groom_name.strip() if body.groom_name else None,
        hashtag=body.hashtag.strip() if body.hashtag else None,
        status=body.status,
        start_date=body.start_date,
        end_date=body.end_date,
        primary_city=body.primary_city.strip() if body.primary_city else None,
        expected_guest_count=body.expected_guest_count,
        timezone="Asia/Kolkata",
        default_language="en",
        currency="INR",
        settings={},
    )
    db.add(event)
    await db.flush()

    # Assign creating staff member as lead coordinator
    staff_user = await db.get(StaffUser, principal.subject_id)
    role_on_event = staff_user.role if staff_user else StaffRole.COORDINATOR
    assignment = EventStaffAssignment(
        event_id=event.id,
        staff_user_id=principal.subject_id,
        role_on_event=role_on_event,
        is_lead=True,
    )
    db.add(assignment)
    await db.commit()

    # Re-fetch event with eager loaded functions
    stmt = (
        select(Event)
        .options(selectinload(Event.functions))
        .where(Event.id == event.id)
    )
    created_event = (await db.execute(stmt)).scalar_one()
    return created_event

@router.get("/{event_id}", response_model=EventOut)
async def get_event(event: CurrentEvent, db: DbSession) -> EventOut:
    """Get single wedding event by ID."""
    stmt = select(Event).options(selectinload(Event.functions)).where(Event.id == event.id)
    return (await db.execute(stmt)).scalar_one()


@router.patch(
    "/{event_id}",
    response_model=EventOut,
    dependencies=[Depends(get_event_for_principal), Depends(require_owner)],
)
async def update_event(
    event: CurrentEvent,
    body: EventUpdate,
    db: DbSession,
) -> EventOut:
    """Update wedding event details."""
    data = body.model_dump(exclude_unset=True)
    if "code" in data and data["code"]:
        data["code"] = data["code"].strip().upper()
    for field, val in data.items():
        if val is not None:
            setattr(event, field, val)
    await db.commit()
    stmt = select(Event).options(selectinload(Event.functions)).where(Event.id == event.id)
    return (await db.execute(stmt)).scalar_one()


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(get_event_for_principal), Depends(require_owner)],
)
async def delete_event(
    event: CurrentEvent,
    db: DbSession,
) -> dict:
    """Delete a wedding event and all cascading data. Super Admin (owner) only."""
    deleted_id = str(event.id)
    deleted_name = event.name
    await db.delete(event)
    await db.commit()
    return {"success": True, "deleted_event_id": deleted_id, "event_name": deleted_name}


class AssignStaffRoleRequest(BaseModel):
    staff_user_id: uuid.UUID
    role: StaffRole


@router.get("/staff/list", dependencies=[Depends(require_staff)])
async def list_staff(principal: StaffPrincipal, db: DbSession) -> list[dict]:
    """List staff users for this organization."""
    users = (
        await db.execute(
            select(StaffUser).where(StaffUser.organization_id == principal.organization_id)
        )
    ).scalars().all()
    return [
        {
            "id": str(u.id),
            "name": u.full_name,
            "email": u.email,
            "role": u.role.value,
            "is_active": u.is_active,
        }
        for u in users
    ]


@router.post("/staff/assign-role", dependencies=[Depends(require_owner)])
async def assign_staff_role(
    body: AssignStaffRoleRequest,
    principal: StaffPrincipal,
    db: DbSession,
) -> dict:
    """Super Admin: change a staff user's role across the organization."""
    user = await db.get(StaffUser, body.staff_user_id)
    if not user or user.organization_id != principal.organization_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Staff user not found")

    user.role = body.role
    await db.commit()
    return {
        "success": True,
        "staff_user_id": str(user.id),
        "name": user.full_name,
        "new_role": user.role.value,
    }


