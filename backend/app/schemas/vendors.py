"""Vendor directory, per-wedding vendor selection and procurement."""

from __future__ import annotations

import uuid
from datetime import date, datetime

from pydantic import BaseModel, Field

from app.models.enums import BookingStatus, ProcurementStatus


class VendorCategoryOut(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    vendor_count: int = 0


class VendorCategoryIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)


class VendorOut(BaseModel):
    id: uuid.UUID
    business_name: str
    category_id: uuid.UUID | None = None
    category_name: str | None = None
    subcategory_name: str | None = None
    contact_name: str | None = None
    phone: str | None = None
    whatsapp: str | None = None
    email: str | None = None
    city: str | None = None
    service_cities: list[str] = []
    gstin: str | None = None
    typical_rate_min: float | None = None
    typical_rate_max: float | None = None
    pricing_unit: str | None = None
    rating: float | None = None
    is_preferred: bool = False
    is_active: bool = True
    internal_notes: str | None = None


class VendorIn(BaseModel):
    business_name: str = Field(min_length=2, max_length=200)
    category_id: uuid.UUID
    #: Optional finer grouping inside the category, e.g. "Mehendi artist" under Makeup.
    subcategory_name: str | None = Field(default=None, max_length=160)
    contact_name: str | None = Field(default=None, max_length=160)
    phone: str | None = Field(default=None, max_length=24)
    whatsapp: str | None = Field(default=None, max_length=24)
    email: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=120)
    service_cities: list[str] = Field(default_factory=list, max_length=40)
    gstin: str | None = Field(default=None, max_length=20)
    typical_rate_min: float | None = Field(default=None, ge=0)
    typical_rate_max: float | None = Field(default=None, ge=0)
    pricing_unit: str | None = Field(default=None, max_length=40)
    is_preferred: bool = False
    internal_notes: str | None = None


class VendorPatch(BaseModel):
    business_name: str | None = Field(default=None, min_length=2, max_length=200)
    category_id: uuid.UUID | None = None
    subcategory_name: str | None = Field(default=None, max_length=160)
    contact_name: str | None = Field(default=None, max_length=160)
    phone: str | None = Field(default=None, max_length=24)
    whatsapp: str | None = Field(default=None, max_length=24)
    email: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=120)
    service_cities: list[str] | None = Field(default=None, max_length=40)
    gstin: str | None = Field(default=None, max_length=20)
    typical_rate_min: float | None = Field(default=None, ge=0)
    typical_rate_max: float | None = Field(default=None, ge=0)
    pricing_unit: str | None = Field(default=None, max_length=40)
    is_preferred: bool | None = None
    is_active: bool | None = None
    internal_notes: str | None = None


class BookingOut(BaseModel):
    id: uuid.UUID
    vendor: VendorOut
    status: BookingStatus
    scope_of_work: str | None = None
    quoted_amount: float | None = None
    negotiated_amount: float | None = None
    final_amount: float | None = None
    advance_amount: float | None = None
    total_paid_amount: float = 0
    #: What is still owed: final, else negotiated, else quoted, minus paid.
    balance_due: float | None = None
    service_start: datetime | None = None
    service_end: datetime | None = None
    notes: str | None = None
    procurement_count: int = 0
    procurement_total: float = 0


class BookingIn(BaseModel):
    vendor_id: uuid.UUID
    status: BookingStatus = BookingStatus.ENQUIRY
    scope_of_work: str | None = None
    quoted_amount: float | None = Field(default=None, ge=0)
    service_start: datetime | None = None
    service_end: datetime | None = None
    notes: str | None = None


class BookingPatch(BaseModel):
    status: BookingStatus | None = None
    scope_of_work: str | None = None
    quoted_amount: float | None = Field(default=None, ge=0)
    negotiated_amount: float | None = Field(default=None, ge=0)
    final_amount: float | None = Field(default=None, ge=0)
    advance_amount: float | None = Field(default=None, ge=0)
    total_paid_amount: float | None = Field(default=None, ge=0)
    service_start: datetime | None = None
    service_end: datetime | None = None
    notes: str | None = None


class ProcurementOut(BaseModel):
    id: uuid.UUID
    booking_id: uuid.UUID
    item_name: str
    quantity: float
    unit: str | None = None
    unit_cost: float | None = None
    total_cost: float | None = None
    status: ProcurementStatus
    needed_by: date | None = None
    notes: str | None = None


class ProcurementIn(BaseModel):
    item_name: str = Field(min_length=1, max_length=200)
    quantity: float = Field(default=1, gt=0)
    unit: str | None = Field(default=None, max_length=40)
    unit_cost: float | None = Field(default=None, ge=0)
    status: ProcurementStatus = ProcurementStatus.REQUESTED
    needed_by: date | None = None
    notes: str | None = None


class ProcurementPatch(BaseModel):
    item_name: str | None = Field(default=None, min_length=1, max_length=200)
    quantity: float | None = Field(default=None, gt=0)
    unit: str | None = Field(default=None, max_length=40)
    unit_cost: float | None = Field(default=None, ge=0)
    status: ProcurementStatus | None = None
    needed_by: date | None = None
    notes: str | None = None
