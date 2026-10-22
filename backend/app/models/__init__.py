"""Model registry.

Importing this package imports every mapped class, which is what Alembic's
autogenerate and ``Base.metadata.create_all`` rely on. Keep every new model
re-exported here.
"""

from __future__ import annotations

from app.models.audit import AuditLog
from app.models.base import Base
from app.models.checklist import (
    ChecklistInstance,
    ChecklistResponse,
    ChecklistTemplate,
    ChecklistTemplateItem,
)
from app.models.event import Client, Event, EventCustomField, EventFunction
from app.models.files import FileAsset
from app.models.guest import (
    Guest,
    GuestCustomValue,
    GuestFunctionRsvp,
    GuestGroup,
    GuestMember,
    GuestOtp,
)
from app.models.media import EventCamera, GuestMediaConsent, MediaAsset, MediaGuestTag
from app.models.notification import (
    NotificationMessage,
    NotificationTemplate,
    ReminderSchedule,
)
from app.models.org import EventStaffAssignment, Organization, StaffUser
from app.models.payment import LedgerEntry, Payment
from app.models.planning import DepartmentMember, MeetingMinute, ProcurementItem, Task, WeddingDepartment
from app.models.travel import Driver, GuestTrip, Pickup, PickupChecklistItem, Vehicle
from app.models.vendor import (
    Vendor,
    VendorBooking,
    VendorBookingFunction,
    VendorCategory,
    VendorPaymentMilestone,
    VendorSubcategory,
)
from app.models.venue import EventVenue, RoomAllocation, Venue, VenueRoom

__all__ = [
    "AuditLog",
    "Base",
    "ChecklistInstance",
    "ChecklistResponse",
    "ChecklistTemplate",
    "ChecklistTemplateItem",
    "Client",
    "Driver",
    "Event",
    "EventCamera",
    "EventCustomField",
    "EventFunction",
    "EventStaffAssignment",
    "EventVenue",
    "FileAsset",
    "Guest",
    "GuestCustomValue",
    "GuestFunctionRsvp",
    "GuestGroup",
    "GuestMediaConsent",
    "GuestMember",
    "GuestOtp",
    "GuestTrip",
    "LedgerEntry",
    "MeetingMinute",
    "MediaAsset",
    "MediaGuestTag",
    "NotificationMessage",
    "NotificationTemplate",
    "Organization",
    "Payment",
    "Pickup",
    "PickupChecklistItem",
    "ProcurementItem",
    "ReminderSchedule",
    "RoomAllocation",
    "StaffUser",
    "Task",
    "WeddingDepartment",
    "DepartmentMember",
    "Vehicle",
    "Vendor",
    "VendorBooking",
    "VendorBookingFunction",
    "VendorCategory",
    "VendorPaymentMilestone",
    "VendorSubcategory",
    "Venue",
    "VenueRoom",
]
