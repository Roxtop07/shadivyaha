"""Admin events endpoints."""

from __future__ import annotations

import uuid
from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.deps import DbSession
from app.models.event import Event
from app.schemas.event import EventOut

router = APIRouter(prefix="/api/v1/admin/events", tags=["admin_events"])

@router.get("", response_model=list[EventOut])
async def list_events(db: DbSession) -> list[EventOut]:
    """List all wedding events."""
    stmt = select(Event).options(selectinload(Event.functions)).order_by(Event.start_date)
    events = (await db.execute(stmt)).scalars().all()
    return events

@router.get("/{event_id}", response_model=EventOut)
async def get_event(event_id: uuid.UUID, db: DbSession) -> EventOut:
    """Get single wedding event by ID."""
    stmt = select(Event).options(selectinload(Event.functions)).where(Event.id == event_id)
    event = (await db.execute(stmt)).scalar_one_or_none()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    return event
