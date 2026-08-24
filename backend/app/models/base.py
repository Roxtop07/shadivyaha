"""Declarative base plus the mixins every table in the platform shares.

Design notes
------------
* **UUID primary keys** everywhere. Guest lists get handed around as
  spreadsheets and imported repeatedly; sequential integer ids would leak
  ordering and make cross-event merges error-prone.
* **Multi-tenancy** is expressed with two mixins:
  ``OrgScopedMixin`` for company-level catalogue rows (staff, vendors, venues,
  checklist templates) and ``EventScopedMixin`` for everything belonging to a
  single wedding. The query layer (``app/services/scoping.py``) refuses to
  build a statement against an event-scoped model without an event filter.
* **JSONB on Postgres, JSON on SQLite** so the test suite can run in-memory.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, Index, MetaData, Uuid, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, declared_attr, mapped_column
from sqlalchemy.types import JSON

# Explicit naming convention so Alembic autogenerate produces stable,
# human-readable constraint names instead of database-assigned ones.
NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

#: JSONB where the dialect supports it, plain JSON elsewhere (SQLite in tests).
JSONVariant = JSON().with_variant(JSONB(), "postgresql")


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)

    type_annotation_map = {
        dict[str, Any]: JSONVariant,
        list[str]: JSONVariant,
    }

    def __repr__(self) -> str:  # pragma: no cover - debugging aid
        pk = getattr(self, "id", None)
        return f"<{type(self).__name__} {pk}>"


class UUIDMixin:
    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class OrgScopedMixin:
    """Company-level tenancy. Catalogue data shared across that company's weddings."""

    @declared_attr
    def organization_id(cls) -> Mapped[uuid.UUID]:  # noqa: N805
        return mapped_column(
            Uuid(as_uuid=True),
            ForeignKey("organization.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )


class EventScopedMixin:
    """Wedding-level tenancy.

    Every row that belongs to one wedding carries ``event_id``. This is the
    hard boundary the scoping layer enforces — a guest token can only ever
    resolve to rows whose ``event_id`` matches the token's claim.
    """

    @declared_attr
    def event_id(cls) -> Mapped[uuid.UUID]:  # noqa: N805
        return mapped_column(
            Uuid(as_uuid=True),
            ForeignKey("event.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        )


class SoftDeleteMixin:
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)

    @property
    def is_deleted(self) -> bool:
        return self.deleted_at is not None


def event_index(table: str, *columns: str, name: str | None = None) -> Index:
    """Helper for the (event_id, <column>) composite indexes ops screens need."""
    idx_name = name or f"ix_{table}_event_{'_'.join(columns)}"
    return Index(idx_name, "event_id", *columns)


def enum_type(python_enum: type, name: str) -> SAEnum:
    """Store enums as VARCHAR + CHECK rather than a native Postgres ENUM type.

    Native PG enums require an ``ALTER TYPE`` migration to add a value, which
    turns "the client added a new transport mode" into a schema change. A
    checked VARCHAR keeps validation while letting a migration be a one-liner.
    """
    return SAEnum(
        python_enum,
        name=name,
        native_enum=False,
        length=48,
        validate_strings=True,
        values_callable=lambda e: [member.value for member in e],
    )
