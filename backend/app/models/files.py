"""Uploaded objects: guest ID proofs, tickets, contracts, invoices, receipts,
checklist attachments, import sheets, media originals.

Rows hold *metadata plus a storage key* — never the bytes. The key is resolved
by ``app/services/storage.py`` against whichever backend is configured (local
directory in development, S3-compatible bucket in production), and downloads are
served as short-lived presigned URLs so a leaked URL expires on its own.
"""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, JSONVariant, TimestampMixin, UUIDMixin, enum_type
from app.models.enums import FilePurpose

if TYPE_CHECKING:
    from app.models.guest import Guest
    from app.models.org import StaffUser


class FileAsset(Base, UUIDMixin, TimestampMixin):
    """A stored object.

    ``event_id`` is nullable rather than using ``EventScopedMixin``: a few
    uploads (an organisation logo, a blank template) are company-level. Every
    guest-supplied document, however, always carries both ``event_id`` and
    ``guest_id``, and the guest-facing routes filter on both.
    """

    __tablename__ = "file_asset"
    __table_args__ = (
        Index("ix_file_asset_event_purpose", "event_id", "purpose"),
        Index("ix_file_asset_guest", "guest_id"),
    )

    organization_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("organization.id", ondelete="CASCADE"), index=True
    )
    event_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event.id", ondelete="CASCADE"), index=True
    )
    guest_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), index=True
    )

    purpose: Mapped[FilePurpose] = mapped_column(
        enum_type(FilePurpose, "file_purpose"), nullable=False, default=FilePurpose.OTHER
    )
    original_filename: Mapped[str] = mapped_column(String(300), nullable=False)
    content_type: Mapped[str | None] = mapped_column(String(160))
    byte_size: Mapped[int | None] = mapped_column(BigInteger)
    checksum_sha256: Mapped[str | None] = mapped_column(String(64), index=True)

    #: Backend-relative key: "local" path or S3 object key. Bucket/root comes
    #: from config so the same row survives a storage migration.
    storage_backend: Mapped[str] = mapped_column(String(16), default="local", nullable=False)
    storage_key: Mapped[str] = mapped_column(String(600), nullable=False)

    #: Guest ID proofs are sensitive. This flag drives shorter presign TTLs and
    #: keeps the object out of any bulk export.
    is_sensitive: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Guests may only ever download files where this is true AND guest_id matches.
    guest_downloadable: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    uploaded_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )
    #: True when the guest themselves uploaded it through the portal.
    uploaded_by_guest: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Soft retention marker; a purge job removes bytes and keeps the audit row.
    purge_after: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    purged_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    notes: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    guest: Mapped[Guest | None] = relationship(back_populates="documents")
    uploaded_by: Mapped[StaffUser | None] = relationship()
