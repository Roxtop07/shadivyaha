"""Vendor management and procurement.

* ``router`` — the company's vendor directory, grouped by category.
* ``event_router`` — vendors selected for one wedding (quote, payments) and the
  procurement list under each of them.

Every route carries money or bank-adjacent data, so only the owner and vendor
managers may use them.
"""

from __future__ import annotations

import re
import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from app.deps import (
    CurrentEvent,
    CurrentStaffUser,
    DbSession,
    StaffPrincipal,
    get_event_for_principal,
    require_owner,
    require_staff,
    require_vendor_manager,
)
from app.models.enums import BookingStatus, ProcurementStatus
from app.models.planning import ProcurementItem
from app.models.vendor import Vendor, VendorBooking, VendorCategory, VendorSubcategory
from app.schemas.vendors import (
    BookingIn,
    BookingOut,
    BookingPatch,
    ProcurementIn,
    ProcurementOut,
    ProcurementPatch,
    VendorCategoryIn,
    VendorCategoryOut,
    VendorIn,
    VendorOut,
    VendorPatch,
)
from app.services.phone import InvalidPhoneNumber, normalise_phone

router = APIRouter(
    prefix="/api/v1/admin/vendors",
    tags=["admin_vendors"],
    dependencies=[Depends(require_staff), Depends(require_vendor_manager)],
)
event_router = APIRouter(
    prefix="/api/v1/admin/events/{event_id}",
    tags=["admin_vendors"],
    # Wedding access first (404 for strangers), then the vendor-manager check (403).
    dependencies=[Depends(require_staff), Depends(get_event_for_principal), Depends(require_vendor_manager)],
)

#: Created for a company the first time its vendor directory is opened.
DEFAULT_CATEGORIES = [
    "Decor & Florist",
    "Catering",
    "Photography & Video",
    "Music & Entertainment",
    "Makeup & Mehendi",
    "Lighting & Sound",
    "Transport",
    "Hotels & Venues",
    "Invitations & Gifts",
    "Priest & Rituals",
    "Security & Staffing",
]

GENERAL = "General"


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:110] or "item"


def _num(value) -> float | None:
    return float(value) if value is not None else None


def _phone(raw: str | None) -> str | None:
    try:
        return normalise_phone(raw)
    except InvalidPhoneNumber as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid phone number") from exc


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------


async def _categories(db: DbSession, org_id: uuid.UUID) -> list[VendorCategory]:
    rows = list(
        (
            await db.execute(
                select(VendorCategory)
                .where(VendorCategory.organization_id == org_id, VendorCategory.is_active.is_(True))
                .order_by(VendorCategory.position, VendorCategory.name)
            )
        ).scalars()
    )
    if rows:
        return rows
    for position, name in enumerate(DEFAULT_CATEGORIES):
        db.add(VendorCategory(organization_id=org_id, name=name, slug=_slug(name), position=position))
    await db.commit()
    return await _categories(db, org_id)


async def _category(db: DbSession, org_id: uuid.UUID, category_id: uuid.UUID) -> VendorCategory:
    cat = (
        await db.execute(
            select(VendorCategory).where(VendorCategory.id == category_id, VendorCategory.organization_id == org_id)
        )
    ).scalar_one_or_none()
    if cat is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    return cat


async def _subcategory(db: DbSession, org_id: uuid.UUID, category: VendorCategory, name: str | None) -> VendorSubcategory:
    label = (name or "").strip() or GENERAL
    slug = _slug(label)
    sub = (
        await db.execute(
            select(VendorSubcategory).where(VendorSubcategory.category_id == category.id, VendorSubcategory.slug == slug)
        )
    ).scalar_one_or_none()
    if sub is None:
        sub = VendorSubcategory(category_id=category.id, organization_id=org_id, name=label, slug=slug)
        db.add(sub)
        await db.flush()
    return sub


@router.get("/categories", response_model=list[VendorCategoryOut])
async def list_categories(principal: StaffPrincipal, db: DbSession) -> list[VendorCategoryOut]:
    cats = await _categories(db, principal.organization_id)
    counts = dict(
        (
            await db.execute(
                select(VendorSubcategory.category_id, func.count(Vendor.id))
                .join(Vendor, Vendor.subcategory_id == VendorSubcategory.id)
                .where(Vendor.organization_id == principal.organization_id, Vendor.is_active.is_(True))
                .group_by(VendorSubcategory.category_id)
            )
        ).all()
    )
    return [VendorCategoryOut(id=c.id, name=c.name, slug=c.slug, vendor_count=counts.get(c.id, 0)) for c in cats]


@router.post("/categories", response_model=VendorCategoryOut, status_code=status.HTTP_201_CREATED)
async def create_category(body: VendorCategoryIn, principal: StaffPrincipal, db: DbSession) -> VendorCategoryOut:
    existing = await _categories(db, principal.organization_id)
    slug = _slug(body.name)
    if any(c.slug == slug for c in existing):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Category '{body.name}' already exists")
    cat = VendorCategory(
        organization_id=principal.organization_id, name=body.name.strip(), slug=slug, position=len(existing)
    )
    db.add(cat)
    await db.commit()
    return VendorCategoryOut(id=cat.id, name=cat.name, slug=cat.slug)


# ---------------------------------------------------------------------------
# Vendor directory
# ---------------------------------------------------------------------------


def _vendor_query(org_id: uuid.UUID):
    return (
        select(Vendor)
        .options(selectinload(Vendor.subcategory).selectinload(VendorSubcategory.category))
        .where(Vendor.organization_id == org_id)
        .execution_options(populate_existing=True)
    )


def _vendor_out(v: Vendor) -> VendorOut:
    sub = v.subcategory
    return VendorOut(
        id=v.id,
        business_name=v.business_name,
        category_id=sub.category_id if sub else None,
        category_name=sub.category.name if sub and sub.category else None,
        subcategory_name=sub.name if sub and sub.name != GENERAL else None,
        contact_name=v.contact_name,
        phone=v.phone,
        whatsapp=v.whatsapp,
        email=v.email,
        city=v.city,
        service_cities=v.service_cities or [],
        gstin=v.gstin,
        typical_rate_min=_num(v.typical_rate_min),
        typical_rate_max=_num(v.typical_rate_max),
        pricing_unit=v.pricing_unit,
        rating=_num(v.rating),
        is_preferred=v.is_preferred,
        is_active=v.is_active,
        internal_notes=v.internal_notes,
    )


async def _vendor(db: DbSession, org_id: uuid.UUID, vendor_id: uuid.UUID) -> Vendor:
    v = (await db.execute(_vendor_query(org_id).where(Vendor.id == vendor_id))).scalar_one_or_none()
    if v is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor not found")
    return v


@router.get("", response_model=list[VendorOut])
async def list_vendors(
    principal: StaffPrincipal, db: DbSession, category_id: uuid.UUID | None = None, include_inactive: bool = False
) -> list[VendorOut]:
    stmt = _vendor_query(principal.organization_id)
    if category_id:
        stmt = stmt.join(VendorSubcategory, VendorSubcategory.id == Vendor.subcategory_id).where(
            VendorSubcategory.category_id == category_id
        )
    if not include_inactive:
        stmt = stmt.where(Vendor.is_active.is_(True))
    vendors = (await db.execute(stmt.order_by(Vendor.is_preferred.desc(), Vendor.business_name))).scalars().all()
    return [_vendor_out(v) for v in vendors]


@router.post("", response_model=VendorOut, status_code=status.HTTP_201_CREATED)
async def create_vendor(body: VendorIn, principal: StaffPrincipal, db: DbSession) -> VendorOut:
    org = principal.organization_id
    category = await _category(db, org, body.category_id)
    sub = await _subcategory(db, org, category, body.subcategory_name)
    base = _slug(body.business_name)
    taken = set((await db.execute(select(Vendor.slug).where(Vendor.organization_id == org))).scalars())
    slug, n = base, 2
    while slug in taken:
        slug, n = f"{base}-{n}", n + 1
    data = body.model_dump(exclude={"category_id", "subcategory_name"})
    data["phone"] = _phone(data.get("phone"))
    data["whatsapp"] = _phone(data.get("whatsapp"))
    data["business_name"] = data["business_name"].strip()
    vendor = Vendor(organization_id=org, subcategory_id=sub.id, slug=slug, **data)
    db.add(vendor)
    await db.commit()
    return _vendor_out(await _vendor(db, org, vendor.id))


@router.patch("/{vendor_id}", response_model=VendorOut)
async def update_vendor(vendor_id: uuid.UUID, body: VendorPatch, principal: StaffPrincipal, db: DbSession) -> VendorOut:
    org = principal.organization_id
    vendor = await _vendor(db, org, vendor_id)
    data = body.model_dump(exclude_unset=True)
    category_id = data.pop("category_id", None)
    sub_name = data.pop("subcategory_name", None)
    if category_id or sub_name is not None:
        category = await _category(db, org, category_id or vendor.subcategory.category_id)
        vendor.subcategory_id = (await _subcategory(db, org, category, sub_name)).id
    for key in ("phone", "whatsapp"):
        if key in data:
            data[key] = _phone(data[key])
    for field, value in data.items():
        setattr(vendor, field, value)
    await db.commit()
    return _vendor_out(await _vendor(db, org, vendor_id))


# ---------------------------------------------------------------------------
# Vendors selected for one wedding
# ---------------------------------------------------------------------------


def _booking_query(event_id: uuid.UUID):
    return (
        select(VendorBooking)
        .options(selectinload(VendorBooking.vendor).selectinload(Vendor.subcategory).selectinload(VendorSubcategory.category))
        .where(VendorBooking.event_id == event_id)
        .execution_options(populate_existing=True)
    )


async def _items(db: DbSession, event_id: uuid.UUID, booking_ids: list[uuid.UUID]) -> dict[uuid.UUID, list[ProcurementItem]]:
    if not booking_ids:
        return {}
    rows = (
        await db.execute(
            select(ProcurementItem)
            .where(ProcurementItem.event_id == event_id, ProcurementItem.booking_id.in_(booking_ids))
            .order_by(ProcurementItem.created_at)
        )
    ).scalars().all()
    out: dict[uuid.UUID, list[ProcurementItem]] = {}
    for r in rows:
        out.setdefault(r.booking_id, []).append(r)
    return out


def _item_total(item: ProcurementItem) -> Decimal | None:
    if item.unit_cost is None:
        return None
    return Decimal(str(item.quantity)) * Decimal(str(item.unit_cost))


def _booking_out(b: VendorBooking, items: list[ProcurementItem]) -> BookingOut:
    agreed = b.final_amount if b.final_amount is not None else (
        b.negotiated_amount if b.negotiated_amount is not None else b.quoted_amount
    )
    paid = b.total_paid_amount or 0
    live = [i for i in items if i.status != ProcurementStatus.CANCELLED]
    return BookingOut(
        id=b.id,
        vendor=_vendor_out(b.vendor),
        status=b.status,
        scope_of_work=b.scope_of_work,
        quoted_amount=_num(b.quoted_amount),
        negotiated_amount=_num(b.negotiated_amount),
        final_amount=_num(b.final_amount),
        advance_amount=_num(b.advance_amount),
        total_paid_amount=float(paid),
        balance_due=float(Decimal(str(agreed)) - Decimal(str(paid))) if agreed is not None else None,
        service_start=b.service_start,
        service_end=b.service_end,
        notes=b.negotiation_notes,
        procurement_count=len(live),
        procurement_total=float(sum((_item_total(i) or Decimal(0)) for i in live)),
    )


async def _booking(db: DbSession, event_id: uuid.UUID, booking_id: uuid.UUID) -> VendorBooking:
    b = (await db.execute(_booking_query(event_id).where(VendorBooking.id == booking_id))).scalar_one_or_none()
    if b is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor booking not found")
    return b


@event_router.get("/vendor-bookings", response_model=list[BookingOut])
async def list_bookings(event_id: uuid.UUID, db: DbSession) -> list[BookingOut]:
    bookings = (await db.execute(_booking_query(event_id))).scalars().all()
    items = await _items(db, event_id, [b.id for b in bookings])
    bookings = sorted(bookings, key=lambda b: (b.status == BookingStatus.CANCELLED, b.vendor.business_name))
    return [_booking_out(b, items.get(b.id, [])) for b in bookings]


@event_router.post("/vendor-bookings", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
async def create_booking(
    event_id: uuid.UUID, body: BookingIn, event: CurrentEvent, me: CurrentStaffUser, db: DbSession
) -> BookingOut:
    vendor = await _vendor(db, event.organization_id, body.vendor_id)
    duplicate = (
        await db.execute(
            select(VendorBooking.id).where(
                VendorBooking.event_id == event_id,
                VendorBooking.vendor_id == vendor.id,
                VendorBooking.status != BookingStatus.CANCELLED,
            )
        )
    ).first()
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=f"{vendor.business_name} is already selected for this wedding."
        )
    booking = VendorBooking(
        event_id=event_id,
        vendor_id=vendor.id,
        status=body.status,
        scope_of_work=body.scope_of_work,
        quoted_amount=body.quoted_amount,
        service_start=body.service_start,
        service_end=body.service_end,
        negotiation_notes=body.notes,
        managed_by_staff_id=me.id,
    )
    db.add(booking)
    await db.commit()
    return _booking_out(await _booking(db, event_id, booking.id), [])


@event_router.patch("/vendor-bookings/{booking_id}", response_model=BookingOut)
async def update_booking(event_id: uuid.UUID, booking_id: uuid.UUID, body: BookingPatch, db: DbSession) -> BookingOut:
    booking = await _booking(db, event_id, booking_id)
    data = body.model_dump(exclude_unset=True)
    if "notes" in data:
        data["negotiation_notes"] = data.pop("notes")
    for field, value in data.items():
        if field == "total_paid_amount" and value is None:
            continue
        setattr(booking, field, value)
    await db.commit()
    booking = await _booking(db, event_id, booking_id)
    return _booking_out(booking, (await _items(db, event_id, [booking.id])).get(booking.id, []))


@event_router.delete(
    "/vendor-bookings/{booking_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_owner)]
)
async def delete_booking(event_id: uuid.UUID, booking_id: uuid.UUID, db: DbSession) -> Response:
    await db.delete(await _booking(db, event_id, booking_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------------------
# Procurement under a selected vendor
# ---------------------------------------------------------------------------


def _item_out(i: ProcurementItem) -> ProcurementOut:
    total = _item_total(i)
    return ProcurementOut(
        id=i.id,
        booking_id=i.booking_id,
        item_name=i.item_name,
        quantity=float(i.quantity),
        unit=i.unit,
        unit_cost=_num(i.unit_cost),
        total_cost=float(total) if total is not None else None,
        status=i.status,
        needed_by=i.needed_by,
        notes=i.notes,
    )


async def _item(db: DbSession, event_id: uuid.UUID, item_id: uuid.UUID) -> ProcurementItem:
    item = (
        await db.execute(
            select(ProcurementItem)
            .where(ProcurementItem.id == item_id, ProcurementItem.event_id == event_id)
            .execution_options(populate_existing=True)
        )
    ).scalar_one_or_none()
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Item not found")
    return item


@event_router.get("/vendor-bookings/{booking_id}/items", response_model=list[ProcurementOut])
async def list_items(event_id: uuid.UUID, booking_id: uuid.UUID, db: DbSession) -> list[ProcurementOut]:
    await _booking(db, event_id, booking_id)
    return [_item_out(i) for i in (await _items(db, event_id, [booking_id])).get(booking_id, [])]


@event_router.post(
    "/vendor-bookings/{booking_id}/items", response_model=ProcurementOut, status_code=status.HTTP_201_CREATED
)
async def create_item(event_id: uuid.UUID, booking_id: uuid.UUID, body: ProcurementIn, db: DbSession) -> ProcurementOut:
    await _booking(db, event_id, booking_id)
    item = ProcurementItem(event_id=event_id, booking_id=booking_id, **body.model_dump())
    item.item_name = item.item_name.strip()
    db.add(item)
    await db.commit()
    return _item_out(await _item(db, event_id, item.id))


@event_router.patch("/procurement/{item_id}", response_model=ProcurementOut)
async def update_item(event_id: uuid.UUID, item_id: uuid.UUID, body: ProcurementPatch, db: DbSession) -> ProcurementOut:
    item = await _item(db, event_id, item_id)
    for field, value in body.model_dump(exclude_unset=True).items():
        if value is not None or field in {"unit", "unit_cost", "needed_by", "notes"}:
            setattr(item, field, value)
    await db.commit()
    return _item_out(await _item(db, event_id, item_id))


@event_router.delete("/procurement/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(event_id: uuid.UUID, item_id: uuid.UUID, db: DbSession) -> Response:
    await db.delete(await _item(db, event_id, item_id))
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
