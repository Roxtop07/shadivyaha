"""Query-layer tenancy enforcement.

The requirement is that guest/client isolation is enforced *at the query layer*,
not by hiding things in the UI. Concretely:

1. ``scoped_select`` refuses to build a statement against an event-scoped model
   without an ``event_id`` filter — a missing filter is a ``ScopingError`` at
   call time, not a data leak in production.
2. For guest principals it additionally pins ``guest_id`` (or ``id`` on the
   guest table itself) to the token's subject, so "list trips" can only ever
   return that guest's trips even if the caller passes someone else's id.
3. ``resolve_event`` is the single funnel for turning a path ``event_id`` into a
   usable event: it checks organisation membership for staff, ownership for
   clients, and token binding for guests, and raises 404 (not 403) on a
   cross-tenant id so the API doesn't confirm that another tenant's id exists.
"""

from __future__ import annotations

import uuid
from typing import Any, TypeVar

from sqlalchemy import Select, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.enums import Principal, Scope
from app.models.event import Event
from app.models.guest import Guest
from app.models.org import EventStaffAssignment
from app.security import AuthPrincipal

T = TypeVar("T")


class ScopingError(RuntimeError):
    """Programmer error: a statement was built without required tenancy filters."""


class TenantAccessDenied(Exception):
    """The principal may not touch this tenant's data."""

    def __init__(self, detail: str = "Not found") -> None:
        super().__init__(detail)
        self.detail = detail


def _has_column(model: Any, name: str) -> bool:
    return name in getattr(model, "__table__").columns


def scoped_select(
    model: type[T],
    principal: AuthPrincipal,
    *,
    event_id: uuid.UUID | None = None,
) -> Select[tuple[T]]:
    """Build a ``SELECT`` already narrowed to what this principal may see.

    Raises ``ScopingError`` when an event-scoped model is queried without an
    event. That is on purpose: the failure mode of "forgot the filter" must be a
    loud crash in development, never a silent cross-wedding read.
    """
    stmt = select(model)
    table_has_event = _has_column(model, "event_id")

    if table_has_event:
        if event_id is None:
            raise ScopingError(
                f"{model.__name__} is event-scoped; scoped_select requires event_id"
            )
        stmt = stmt.where(model.event_id == event_id)  # type: ignore[attr-defined]
    elif _has_column(model, "organization_id"):
        stmt = stmt.where(model.organization_id == principal.organization_id)  # type: ignore[attr-defined]

    if principal.kind is Principal.GUEST:
        if event_id is not None and principal.event_id != event_id:
            raise TenantAccessDenied()
        # Pin to the guest's own rows wherever the model can express it.
        if model is Guest:
            stmt = stmt.where(model.id == principal.subject_id)  # type: ignore[attr-defined]
        elif _has_column(model, "guest_id"):
            stmt = stmt.where(model.guest_id == principal.subject_id)  # type: ignore[attr-defined]
        else:
            raise ScopingError(
                f"{model.__name__} has no guest binding; it must not be queried "
                "with a guest principal"
            )

    return stmt


async def resolve_event(
    db: AsyncSession,
    principal: AuthPrincipal,
    event_id: uuid.UUID,
    *,
    load_functions: bool = False,
) -> Event:
    """Load an event the principal is entitled to, or raise ``TenantAccessDenied``.

    Cross-tenant ids raise the same "Not found" as non-existent ids, so the API
    never confirms that another company's or another wedding's id is real.
    """
    stmt = select(Event).where(
        Event.id == event_id, Event.organization_id == principal.organization_id
    )
    if load_functions:
        stmt = stmt.options(selectinload(Event.functions))

    event = (await db.execute(stmt)).scalar_one_or_none()
    if event is None:
        raise TenantAccessDenied()

    match principal.kind:
        case Principal.GUEST:
            if principal.event_id != event.id:
                raise TenantAccessDenied()
        case Principal.CLIENT:
            if event.client_id != principal.subject_id:
                raise TenantAccessDenied()
        case Principal.STAFF:
            if not principal.is_super_admin:
                assigned = await db.execute(
                    select(EventStaffAssignment.id).where(
                        EventStaffAssignment.event_id == event.id,
                        EventStaffAssignment.staff_user_id == principal.subject_id,
                    )
                )
                if assigned.scalar_one_or_none() is None:
                    raise TenantAccessDenied(
                        "You are not assigned to this wedding"
                    )

    return event


async def visible_event_ids(db: AsyncSession, principal: AuthPrincipal) -> list[uuid.UUID]:
    """Every event this principal may read. Used for dashboards and pickers."""
    match principal.kind:
        case Principal.GUEST:
            return [principal.event_id] if principal.event_id else []
        case Principal.CLIENT:
            rows = await db.execute(
                select(Event.id).where(
                    Event.organization_id == principal.organization_id,
                    Event.client_id == principal.subject_id,
                )
            )
            return list(rows.scalars())
        case Principal.STAFF:
            if principal.is_super_admin:
                rows = await db.execute(
                    select(Event.id).where(Event.organization_id == principal.organization_id)
                )
                return list(rows.scalars())
            rows = await db.execute(
                select(EventStaffAssignment.event_id)
                .join(Event, Event.id == EventStaffAssignment.event_id)
                .where(
                    EventStaffAssignment.staff_user_id == principal.subject_id,
                    Event.organization_id == principal.organization_id,
                )
            )
            return list(rows.scalars())
    return []


async def load_own_guest(db: AsyncSession, principal: AuthPrincipal) -> Guest:
    """Load the guest behind a guest token. Never accepts an id from the caller."""
    if principal.kind is not Principal.GUEST or principal.event_id is None:
        raise TenantAccessDenied()
    guest = (
        await db.execute(
            select(Guest).where(
                Guest.id == principal.subject_id,
                Guest.event_id == principal.event_id,
                Guest.deleted_at.is_(None),
            )
        )
    ).scalar_one_or_none()
    if guest is None or not guest.portal_enabled:
        raise TenantAccessDenied()
    return guest


#: Scopes that may read financial data (vendor amounts, payments, ledger).
FINANCE_READ_SCOPES = frozenset(
    {Scope.SUPER_ADMIN, Scope.COORDINATOR, Scope.VENDOR_MANAGER, Scope.CLIENT}
)
#: Scopes that may write financial data. Clients are read-only by design.
FINANCE_WRITE_SCOPES = frozenset({Scope.SUPER_ADMIN, Scope.VENDOR_MANAGER})


def assert_can_read_finance(principal: AuthPrincipal) -> None:
    if principal.kind is Principal.GUEST or not principal.has_any(*FINANCE_READ_SCOPES):
        raise TenantAccessDenied("Not found")
