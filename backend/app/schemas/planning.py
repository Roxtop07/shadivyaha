"""Tasks, meeting minutes, ceremonies and the wedding timeline."""

from __future__ import annotations

import uuid
from datetime import date, datetime, time
from typing import Literal

from pydantic import BaseModel, Field

from app.models.enums import TaskPriority, TaskStatus
from app.schemas.common import ORMModel


class TaskOut(ORMModel):
    id: uuid.UUID
    title: str
    description: str | None = None
    department: str | None = None
    department_id: uuid.UUID | None = None
    status: TaskStatus
    priority: TaskPriority
    due_at: datetime | None = None
    function_id: uuid.UUID | None = None
    function_name: str | None = None
    assignee_staff_id: uuid.UUID | None = None
    assignee_name: str | None = None
    completed_at: datetime | None = None
    is_important: bool = False
    is_overdue: bool = False


class TaskIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    department: str | None = Field(default=None, max_length=60)
    department_id: uuid.UUID | None = None
    priority: TaskPriority = TaskPriority.NORMAL
    status: TaskStatus = TaskStatus.TODO
    due_at: datetime | None = None
    function_id: uuid.UUID | None = None
    assignee_staff_id: uuid.UUID | None = None
    assignee_name: str | None = Field(default=None, max_length=160)


class TaskPatch(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = None
    department: str | None = Field(default=None, max_length=60)
    department_id: uuid.UUID | None = None
    priority: TaskPriority | None = None
    status: TaskStatus | None = None
    due_at: datetime | None = None
    function_id: uuid.UUID | None = None
    assignee_staff_id: uuid.UUID | None = None
    assignee_name: str | None = Field(default=None, max_length=160)


class MinuteOut(ORMModel):
    id: uuid.UUID
    title: str
    held_at: datetime | None = None
    attendees: list[str] | None = None
    agenda: str | None = None
    decisions: str
    action_items: str | None = None
    recorded_by_name: str | None = None
    created_at: datetime


class MinuteIn(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    held_at: datetime | None = None
    attendees: list[str] = Field(default_factory=list, max_length=60)
    agenda: str | None = None
    decisions: str = Field(min_length=2)
    action_items: str | None = None


class MinutePatch(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    held_at: datetime | None = None
    attendees: list[str] | None = Field(default=None, max_length=60)
    agenda: str | None = None
    decisions: str | None = Field(default=None, min_length=2)
    action_items: str | None = None


class CeremonyIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    function_date: date
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    call_time: time | None = None
    venue_note: str | None = Field(default=None, max_length=300)
    dress_code: str | None = Field(default=None, max_length=200)
    description: str | None = None
    is_guest_visible: bool = True
    rsvp_required: bool = True


class CeremonyPatch(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    function_date: date | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    call_time: time | None = None
    venue_note: str | None = Field(default=None, max_length=300)
    dress_code: str | None = Field(default=None, max_length=200)
    description: str | None = None
    is_guest_visible: bool | None = None
    rsvp_required: bool | None = None


class TimelineEntry(BaseModel):
    """One line on the wedding timeline: a ceremony, or an important task."""

    kind: Literal["ceremony", "task"]
    id: uuid.UUID
    title: str
    #: Sort key: the ceremony start (or its date) / the task's due time.
    at: datetime | None = None
    day: date | None = None
    #: Ceremony only: the real start time, or None if not set (``at`` then falls back to the date).
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    venue: str | None = None
    dress_code: str | None = None
    is_guest_visible: bool | None = None
    # task-only
    department: str | None = None
    priority: TaskPriority | None = None
    status: TaskStatus | None = None
    assignee_name: str | None = None
    ceremony_name: str | None = None
    is_overdue: bool = False


class DepartmentPerson(BaseModel):
    id: uuid.UUID
    name: str
    email: str | None = None
    phone: str | None = None


class DepartmentOut(BaseModel):
    id: uuid.UUID
    name: str
    description: str | None = None
    head: DepartmentPerson | None = None
    members: list[DepartmentPerson] = []
    open_tasks: int = 0
    overdue_tasks: int = 0
    done_tasks: int = 0


class DepartmentIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    description: str | None = None
    head_staff_id: uuid.UUID | None = None
    member_ids: list[uuid.UUID] = Field(default_factory=list, max_length=200)


class DepartmentPatch(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=80)
    description: str | None = None
    head_staff_id: uuid.UUID | None = None
    member_ids: list[uuid.UUID] | None = Field(default=None, max_length=200)
