"""Vehicle master and driver schemas (company-wide, shared by every wedding)."""

from __future__ import annotations

import uuid

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class DriverOut(ORMModel):
    id: uuid.UUID
    full_name: str
    phone: str
    alternate_phone: str | None = None
    licence_number: str | None = None
    languages: list[str] | None = None
    is_active: bool = True
    notes: str | None = None


class DriverIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=6, max_length=24)
    alternate_phone: str | None = Field(default=None, max_length=24)
    licence_number: str | None = Field(default=None, max_length=60)
    #: Languages the driver speaks, e.g. ["Hindi", "English", "Marwari"].
    languages: list[str] = Field(default_factory=list, max_length=12)
    notes: str | None = None


class DriverPatch(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    phone: str | None = Field(default=None, min_length=6, max_length=24)
    alternate_phone: str | None = Field(default=None, max_length=24)
    licence_number: str | None = Field(default=None, max_length=60)
    languages: list[str] | None = Field(default=None, max_length=12)
    is_active: bool | None = None
    notes: str | None = None


class VehicleOut(ORMModel):
    id: uuid.UUID
    registration_number: str
    make_model: str | None = None
    vehicle_class: str | None = None
    seat_capacity: int
    luggage_capacity: int | None = None
    has_ac: bool = True
    wheelchair_accessible: bool = False
    has_luggage_carrier: bool = False
    is_active: bool = True
    default_driver_id: uuid.UUID | None = None
    default_driver: DriverOut | None = None


class VehicleIn(BaseModel):
    registration_number: str = Field(min_length=4, max_length=24)
    #: Model name, e.g. "Toyota Innova Crysta".
    make_model: str | None = Field(default=None, max_length=120)
    vehicle_class: str | None = Field(default=None, max_length=60)
    #: Passengers the car can carry, excluding the driver.
    seat_capacity: int = Field(ge=1, le=60)
    luggage_capacity: int | None = Field(default=None, ge=0, le=60)
    has_ac: bool = True
    wheelchair_accessible: bool = False
    has_luggage_carrier: bool = False
    default_driver_id: uuid.UUID | None = None


class VehiclePatch(BaseModel):
    registration_number: str | None = Field(default=None, min_length=4, max_length=24)
    make_model: str | None = Field(default=None, max_length=120)
    vehicle_class: str | None = Field(default=None, max_length=60)
    seat_capacity: int | None = Field(default=None, ge=1, le=60)
    luggage_capacity: int | None = Field(default=None, ge=0, le=60)
    has_ac: bool | None = None
    wheelchair_accessible: bool | None = None
    has_luggage_carrier: bool | None = None
    default_driver_id: uuid.UUID | None = None
    is_active: bool | None = None
