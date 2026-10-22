"""Enumerations shared across the domain.

Rule of thumb applied here: something is an ``Enum`` only when the platform's
*code* branches on it. Anything the wedding company will want to extend on
their own (vendor categories, ceremony names, checklist question groups,
languages) lives in a database table instead, so new values never need a
migration. See ``vendor_category`` / ``vendor_subcategory`` and
``event_function``.
"""

from __future__ import annotations

from enum import StrEnum


class StaffRole(StrEnum):
    """Internal team roles at the wedding planning company."""

    OWNER = "owner"  # maps to super_admin scope
    COORDINATOR = "coordinator"
    HOSPITALITY = "hospitality"
    VENDOR_MANAGER = "vendor_manager"
    #: A department team member (decor, catering, photo...): tasks and timeline only.
    DEPARTMENT_STAFF = "department_staff"


class Principal(StrEnum):
    """JWT audience. The hard access boundary — one token is one principal kind."""

    STAFF = "staff"
    CLIENT = "client"
    GUEST = "guest"


class Scope(StrEnum):
    """Authorisation scopes carried in the token's ``scopes`` claim."""

    SUPER_ADMIN = "super_admin"
    COORDINATOR = "coordinator"
    HOSPITALITY = "hospitality"
    VENDOR_MANAGER = "vendor_manager"
    CLIENT = "client"
    GUEST = "guest"


#: Which scopes each staff role receives at login.
ROLE_SCOPES: dict[StaffRole, list[Scope]] = {
    StaffRole.OWNER: [
        Scope.SUPER_ADMIN,
        Scope.COORDINATOR,
        Scope.HOSPITALITY,
        Scope.VENDOR_MANAGER,
    ],
    StaffRole.COORDINATOR: [Scope.COORDINATOR, Scope.HOSPITALITY],
    StaffRole.HOSPITALITY: [Scope.HOSPITALITY],
    StaffRole.VENDOR_MANAGER: [Scope.VENDOR_MANAGER],
    # No scopes: reads only what the principal guard lets through (tasks, timeline, departments).
    StaffRole.DEPARTMENT_STAFF: [],
}


class EventStatus(StrEnum):
    LEAD = "lead"
    PLANNING = "planning"
    CONFIRMED = "confirmed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class RsvpStatus(StrEnum):
    PENDING = "pending"
    ATTENDING = "attending"
    NOT_ATTENDING = "not_attending"
    TENTATIVE = "tentative"


class TransportMode(StrEnum):
    """Mode of transport as it appears on the client's travel list."""

    FLIGHT = "flight"
    TRAIN = "train"
    CAR = "car"
    BUS = "bus"
    CAB = "cab"
    OTHER = "other"


class DriveArrangement(StrEnum):
    """The travel list's "Self-drive / Chauffeur" column."""

    SELF_DRIVE = "self_drive"
    CHAUFFEUR = "chauffeur"
    COMPANY_PICKUP = "company_pickup"
    NOT_REQUIRED = "not_required"


class TripDirection(StrEnum):
    ARRIVAL = "arrival"
    DEPARTURE = "departure"
    INTERCITY = "intercity"


class PickupStatus(StrEnum):
    UNASSIGNED = "unassigned"
    ASSIGNED = "assigned"
    EN_ROUTE = "en_route"
    GUEST_MET = "guest_met"
    DROPPED = "dropped"
    NO_SHOW = "no_show"
    CANCELLED = "cancelled"


class RoomAllocationStatus(StrEnum):
    HELD = "held"
    ASSIGNED = "assigned"
    CHECKED_IN = "checked_in"
    CHECKED_OUT = "checked_out"
    RELEASED = "released"


class NotificationChannel(StrEnum):
    WHATSAPP = "whatsapp"
    SMS = "sms"
    EMAIL = "email"


class MessageDirection(StrEnum):
    OUTBOUND = "outbound"
    INBOUND = "inbound"


class MessageStatus(StrEnum):
    QUEUED = "queued"
    SENT = "sent"
    DELIVERED = "delivered"
    READ = "read"
    FAILED = "failed"
    RECEIVED = "received"  # inbound only


class NotificationPurpose(StrEnum):
    RSVP_INVITE = "rsvp_invite"
    RSVP_REMINDER = "rsvp_reminder"
    TRAVEL_DETAILS_REQUEST = "travel_details_request"
    PORTAL_INVITE = "portal_invite"
    OTP = "otp"
    ROOM_ALLOCATION = "room_allocation"
    PICKUP_CONFIRMATION = "pickup_confirmation"
    SCHEDULE_UPDATE = "schedule_update"
    CUSTOM = "custom"


class ChecklistKind(StrEnum):
    """Which workflow a checklist template belongs to."""

    PICKUP_SOP = "pickup_sop"  # Phase 1 — travel terms SOP, ticked per pickup
    HOTEL_NEGOTIATION = "hotel_negotiation"  # Phase 2 — ~60-point venue checklist
    VENDOR_ONBOARDING = "vendor_onboarding"
    EVENT_DAY_RUNSHEET = "event_day_runsheet"
    CUSTOM = "custom"


class ChecklistItemType(StrEnum):
    BOOLEAN = "boolean"
    TEXT = "text"
    NUMBER = "number"
    CURRENCY = "currency"
    DATE = "date"
    TIME = "time"
    SINGLE_CHOICE = "single_choice"
    MULTI_CHOICE = "multi_choice"


class ChecklistResponseStatus(StrEnum):
    PENDING = "pending"
    AGREED = "agreed"
    DECLINED = "declined"
    NOT_APPLICABLE = "not_applicable"
    NEEDS_FOLLOW_UP = "needs_follow_up"


class BookingStatus(StrEnum):
    ENQUIRY = "enquiry"
    QUOTED = "quoted"
    NEGOTIATING = "negotiating"
    CONFIRMED = "confirmed"
    CONTRACT_SIGNED = "contract_signed"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class PaymentDirection(StrEnum):
    OUTGOING = "outgoing"  # company/client -> vendor or venue
    INCOMING = "incoming"  # client -> company


class PaymentStatus(StrEnum):
    SCHEDULED = "scheduled"
    DUE = "due"
    PARTIALLY_PAID = "partially_paid"
    PAID = "paid"
    OVERDUE = "overdue"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class PaymentMethod(StrEnum):
    BANK_TRANSFER = "bank_transfer"
    UPI = "upi"
    CHEQUE = "cheque"
    CASH = "cash"
    CARD = "card"
    OTHER = "other"


class MediaType(StrEnum):
    PHOTO = "photo"
    VIDEO = "video"
    LIVE_STREAM = "live_stream"
    AUDIO = "audio"
    DOCUMENT = "document"


class MediaSource(StrEnum):
    CAMERA_FEED = "camera_feed"
    PHOTOGRAPHER_UPLOAD = "photographer_upload"
    STAFF_UPLOAD = "staff_upload"
    GUEST_UPLOAD = "guest_upload"
    CLIENT_UPLOAD = "client_upload"


class MediaVisibility(StrEnum):
    ADMIN_ONLY = "admin_only"
    CLIENT_ONLY = "client_only"
    GUEST_VISIBLE = "guest_visible"
    PUBLIC_HIGHLIGHT = "public_highlight"


class CameraProtocol(StrEnum):
    RTSP = "rtsp"
    HLS = "hls"
    WEBRTC = "webrtc"
    SRT = "srt"
    VENUE_CCTV = "venue_cctv"
    VENDOR_HOSTED = "vendor_hosted"


class CameraStatus(StrEnum):
    PLANNED = "planned"
    PROVISIONED = "provisioned"
    ONLINE = "online"
    OFFLINE = "offline"
    DECOMMISSIONED = "decommissioned"


class ConsentStatus(StrEnum):
    """Face-recognition tagging consent. Absent == no consent, never assumed."""

    NOT_ASKED = "not_asked"
    GRANTED = "granted"
    DENIED = "denied"
    WITHDRAWN = "withdrawn"


class FilePurpose(StrEnum):
    GUEST_ID_PROOF = "guest_id_proof"
    GUEST_TRAVEL_TICKET = "guest_travel_ticket"
    VENDOR_CONTRACT = "vendor_contract"
    VENDOR_INVOICE = "vendor_invoice"
    VENUE_CONTRACT = "venue_contract"
    CHECKLIST_ATTACHMENT = "checklist_attachment"
    PAYMENT_RECEIPT = "payment_receipt"
    GUEST_IMPORT_SHEET = "guest_import_sheet"
    MEDIA_ASSET = "media_asset"
    OTHER = "other"


class AuditAction(StrEnum):
    CREATE = "create"
    UPDATE = "update"
    DELETE = "delete"
    LOGIN = "login"
    LOGIN_FAILED = "login_failed"
    OTP_REQUESTED = "otp_requested"
    OTP_VERIFIED = "otp_verified"
    CHECKLIST_TICK = "checklist_tick"
    CHECKLIST_UNTICK = "checklist_untick"
    RSVP_CHANGE = "rsvp_change"
    PAYMENT_UPDATE = "payment_update"
    IMPORT = "import"
    EXPORT = "export"
    NOTIFICATION_SEND = "notification_send"
    NOTIFICATION_STATUS = "notification_status"
    ACCESS_DENIED = "access_denied"
    CONSENT_CHANGE = "consent_change"


class CustomFieldType(StrEnum):
    TEXT = "text"
    NUMBER = "number"
    BOOLEAN = "boolean"
    DATE = "date"
    SINGLE_CHOICE = "single_choice"
    MULTI_CHOICE = "multi_choice"


class TaskStatus(StrEnum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    BLOCKED = "blocked"
    DONE = "done"


class TaskPriority(StrEnum):
    """URGENT and HIGH tasks are "important": they show on the wedding timeline."""

    URGENT = "urgent"
    HIGH = "high"
    NORMAL = "normal"
    LOW = "low"


class ProcurementStatus(StrEnum):
    REQUESTED = "requested"
    QUOTED = "quoted"
    ORDERED = "ordered"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
