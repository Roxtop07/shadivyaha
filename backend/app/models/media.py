"""Phase 3 schema, present now so no redesign is needed to switch it on.

Nothing here is exposed by a built UI yet; the router at
``app/routers/media.py`` is mounted and returns 503 until
``ENABLE_PHASE3_MEDIA`` is set. What the schema commits to:

* ``media_asset`` — one row per photo/video/live-stream, with an explicit
  ``visibility`` so a highlight reel and an admin-only proof sheet can coexist.
* ``event_camera`` — the event-to-camera mapping. Protocol is a field
  (RTSP / HLS / WebRTC / SRT / venue CCTV / vendor-hosted) because the ingestion
  path differs per venue: some hand over an RTSP URL, some only a vendor's HLS
  player, some nothing at all.
* ``guest_media_consent`` — face-recognition tagging is gated on an explicit,
  per-guest, revocable consent record. Absence of a row means *no consent*, and
  the feature is additionally gated behind ``ENABLE_FACE_RECOGNITION``, which
  must stay off until a privacy review is signed off. See
  ``docs/PHASE3_MEDIA.md``.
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
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import (
    Base,
    EventScopedMixin,
    JSONVariant,
    TimestampMixin,
    UUIDMixin,
    enum_type,
)
from app.models.enums import (
    CameraProtocol,
    CameraStatus,
    ConsentStatus,
    MediaSource,
    MediaType,
    MediaVisibility,
)

if TYPE_CHECKING:
    from app.models.event import Event, EventFunction
    from app.models.files import FileAsset
    from app.models.guest import Guest
    from app.models.vendor import VendorBooking
    from app.models.venue import Venue


class MediaAsset(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A photo, video, live stream handle or audio clip belonging to a wedding."""

    __tablename__ = "media_asset"
    __table_args__ = (
        Index("ix_media_asset_event_captured", "event_id", "captured_at"),
        Index("ix_media_asset_event_visibility", "event_id", "visibility"),
        Index("ix_media_asset_function", "function_id"),
    )

    function_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_function.id", ondelete="SET NULL"), index=True
    )
    camera_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_camera.id", ondelete="SET NULL"), index=True
    )
    #: Photographer/videographer vendor booking that delivered this asset.
    vendor_booking_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_booking.id", ondelete="SET NULL"), index=True
    )
    #: Underlying stored object, when the asset is a file rather than a stream.
    file_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("file_asset.id", ondelete="SET NULL")
    )

    media_type: Mapped[MediaType] = mapped_column(
        enum_type(MediaType, "media_type"), nullable=False, default=MediaType.PHOTO
    )
    source: Mapped[MediaSource] = mapped_column(
        enum_type(MediaSource, "media_source"),
        nullable=False,
        default=MediaSource.PHOTOGRAPHER_UPLOAD,
    )
    visibility: Mapped[MediaVisibility] = mapped_column(
        enum_type(MediaVisibility, "media_visibility"),
        nullable=False,
        default=MediaVisibility.ADMIN_ONLY,
    )

    title: Mapped[str | None] = mapped_column(String(200))
    caption: Mapped[str | None] = mapped_column(Text)
    #: When the moment happened (not when it was uploaded).
    captured_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    duration_seconds: Mapped[int | None] = mapped_column(Integer)
    width: Mapped[int | None] = mapped_column(Integer)
    height: Mapped[int | None] = mapped_column(Integer)
    byte_size: Mapped[int | None] = mapped_column(BigInteger)
    content_type: Mapped[str | None] = mapped_column(String(120))
    checksum_sha256: Mapped[str | None] = mapped_column(String(64), index=True)

    #: Live stream playback handle (HLS manifest / WebRTC room), never the
    #: credentialed source URL — that stays on ``event_camera``.
    playback_url: Mapped[str | None] = mapped_column(String(600))
    thumbnail_url: Mapped[str | None] = mapped_column(String(600))
    storage_key: Mapped[str | None] = mapped_column(String(600))

    is_highlight: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_client_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    processing_state: Mapped[str] = mapped_column(String(24), default="ready", nullable=False)
    tags: Mapped[list[str] | None] = mapped_column(JSONVariant)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    event: Mapped[Event] = relationship(back_populates="media_assets")
    function: Mapped[EventFunction | None] = relationship()
    camera: Mapped[EventCamera | None] = relationship(back_populates="media_assets")
    file: Mapped[FileAsset | None] = relationship()
    guest_tags: Mapped[list[MediaGuestTag]] = relationship(
        back_populates="asset", cascade="all, delete-orphan"
    )


class EventCamera(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A camera or stream mapped to a wedding, and optionally to one function.

    The API contract for ingestion is deliberately captured as data rather than
    code so Phase 3 is "write the worker", not "design the schema":
    ``protocol`` + ``source_uri`` + ``credentials_ref`` describe where the feed
    comes from, ``playback_url`` what a browser can actually play.
    ``credentials_ref`` is a *pointer* into a secret store — camera passwords
    are never stored in this table.
    """

    __tablename__ = "event_camera"
    __table_args__ = (UniqueConstraint("event_id", "code", name="uq_event_camera_code"),)

    code: Mapped[str] = mapped_column(String(60), nullable=False)
    label: Mapped[str] = mapped_column(String(160), nullable=False)
    function_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("event_function.id", ondelete="SET NULL"), index=True
    )
    venue_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("venue.id", ondelete="SET NULL"), index=True
    )
    #: Where in the venue: "mandap", "entrance", "stage", "buffet".
    position_label: Mapped[str | None] = mapped_column(String(120))

    protocol: Mapped[CameraProtocol] = mapped_column(
        enum_type(CameraProtocol, "camera_protocol"), nullable=False, default=CameraProtocol.RTSP
    )
    status: Mapped[CameraStatus] = mapped_column(
        enum_type(CameraStatus, "camera_status"), nullable=False, default=CameraStatus.PLANNED
    )
    #: e.g. rtsp://host/stream1 — reachable only from the ingestion worker.
    source_uri: Mapped[str | None] = mapped_column(String(600))
    #: Key in the secret manager holding this camera's credentials. Never the
    #: credentials themselves.
    credentials_ref: Mapped[str | None] = mapped_column(String(200))
    playback_url: Mapped[str | None] = mapped_column(String(600))
    #: Who owns the hardware: "venue_cctv" | "vendor" | "company".
    owner_type: Mapped[str | None] = mapped_column(String(24))
    vendor_booking_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("vendor_booking.id", ondelete="SET NULL")
    )

    is_recording_enabled: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_client_visible: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Guests are never shown a raw venue CCTV feed by default.
    is_guest_visible: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    retention_days: Mapped[int | None] = mapped_column(Integer)
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    notes: Mapped[str | None] = mapped_column(Text)
    extra: Mapped[dict[str, Any]] = mapped_column(JSONVariant, default=dict, nullable=False)

    event: Mapped[Event] = relationship(back_populates="cameras")
    function: Mapped[EventFunction | None] = relationship()
    venue: Mapped[Venue | None] = relationship()
    vendor_booking: Mapped[VendorBooking | None] = relationship()
    media_assets: Mapped[list[MediaAsset]] = relationship(back_populates="camera")


class GuestMediaConsent(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """Explicit, revocable consent for automated face-recognition tagging.

    Deliberately a separate table from ``guest`` so that:
    * absence of a row is unambiguously "no consent" (never a default true);
    * withdrawal is recorded with a timestamp rather than overwriting history;
    * the purpose is narrow — this row authorises *photo delivery tagging only*,
      not surveillance, and not sharing with third parties.

    No code path may derive consent from anything else (RSVP, portal login,
    terms acceptance). See ``docs/PHASE3_MEDIA.md``.
    """

    __tablename__ = "guest_media_consent"
    __table_args__ = (
        UniqueConstraint("guest_id", "purpose", name="uq_guest_media_consent_purpose"),
    )

    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    #: "face_recognition_tagging" today; kept open for future narrow purposes.
    purpose: Mapped[str] = mapped_column(
        String(60), default="face_recognition_tagging", nullable=False
    )
    status: Mapped[ConsentStatus] = mapped_column(
        enum_type(ConsentStatus, "consent_status"), nullable=False, default=ConsentStatus.NOT_ASKED
    )
    #: Exact wording the guest agreed to, snapshotted.
    consent_text: Mapped[str | None] = mapped_column(Text)
    consent_version: Mapped[str | None] = mapped_column(String(24))
    granted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    denied_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    withdrawn_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    #: "portal" | "whatsapp" | "paper" | "admin"
    captured_via: Mapped[str | None] = mapped_column(String(24))
    captured_ip: Mapped[str | None] = mapped_column(String(64))

    guest: Mapped[Guest] = relationship()

    @property
    def is_active_consent(self) -> bool:
        return self.status == ConsentStatus.GRANTED and self.withdrawn_at is None


class MediaGuestTag(Base, UUIDMixin, EventScopedMixin, TimestampMixin):
    """A guest identified in a media asset.

    ``method`` records how the tag was produced — ``manual`` (a person tagged
    it) or ``face_recognition``. A face-recognition tag is only ever written for
    a guest with active consent, and always as ``is_confirmed=False`` until a
    human agrees, so an automated guess never becomes a fact on its own.
    """

    __tablename__ = "media_guest_tag"
    __table_args__ = (UniqueConstraint("asset_id", "guest_id", name="uq_media_guest_tag"),)

    asset_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("media_asset.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    guest_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("guest.id", ondelete="CASCADE"), nullable=False, index=True
    )
    method: Mapped[str] = mapped_column(String(24), default="manual", nullable=False)
    confidence: Mapped[float | None] = mapped_column(Numeric(5, 4))
    is_confirmed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    #: Bounding box, only retained while a tag is unconfirmed.
    region: Mapped[dict[str, Any] | None] = mapped_column(JSONVariant)
    created_by_staff_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("staff_user.id", ondelete="SET NULL")
    )

    asset: Mapped[MediaAsset] = relationship(back_populates="guest_tags")
    guest: Mapped[Guest] = relationship()
