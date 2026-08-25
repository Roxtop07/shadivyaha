/**
 * TypeScript API Types for Shaddi Vivah Frontend
 * Mirroring backend FastAPI models & schemas
 */

export enum StaffRole {
  OWNER = 'owner',
  COORDINATOR = 'coordinator',
  HOSPITALITY = 'hospitality',
  VENDOR_MANAGER = 'vendor_manager',
}

export enum Principal {
  STAFF = 'staff',
  CLIENT = 'client',
  GUEST = 'guest',
}

export enum Scope {
  SUPER_ADMIN = 'super_admin',
  COORDINATOR = 'coordinator',
  HOSPITALITY = 'hospitality',
  VENDOR_MANAGER = 'vendor_manager',
  CLIENT = 'client',
  GUEST = 'guest',
}

export enum EventStatus {
  LEAD = 'lead',
  PLANNING = 'planning',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum RsvpStatus {
  PENDING = 'pending',
  ATTENDING = 'attending',
  NOT_ATTENDING = 'not_attending',
  DECLINED = 'not_attending',
  TENTATIVE = 'tentative',
}

export enum TransportMode {
  FLIGHT = 'flight',
  TRAIN = 'train',
  CAR = 'car',
  BUS = 'bus',
  CAB = 'cab',
  OTHER = 'other',
}

export enum DriveArrangement {
  SELF_DRIVE = 'self_drive',
  CHAUFFEUR = 'chauffeur',
  COMPANY_PICKUP = 'company_pickup',
  NOT_REQUIRED = 'not_required',
}

export enum TripDirection {
  ARRIVAL = 'arrival',
  DEPARTURE = 'departure',
  INTERCITY = 'intercity',
}

export enum PickupStatus {
  UNASSIGNED = 'unassigned',
  ASSIGNED = 'assigned',
  EN_ROUTE = 'en_route',
  GUEST_MET = 'guest_met',
  DROPPED = 'dropped',
  NO_SHOW = 'no_show',
  CANCELLED = 'cancelled',
}

export enum RoomAllocationStatus {
  HELD = 'held',
  ASSIGNED = 'assigned',
  CHECKED_IN = 'checked_in',
  CHECKED_OUT = 'checked_out',
  RELEASED = 'released',
}

export enum NotificationChannel {
  WHATSAPP = 'whatsapp',
  SMS = 'sms',
  EMAIL = 'email',
}

export enum MessageStatus {
  QUEUED = 'queued',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  RECEIVED = 'received',
}

export enum NotificationPurpose {
  RSVP_INVITE = 'rsvp_invite',
  RSVP_REMINDER = 'rsvp_reminder',
  TRAVEL_DETAILS_REQUEST = 'travel_details_request',
  PORTAL_INVITE = 'portal_invite',
  OTP = 'otp',
  ROOM_ALLOCATION = 'room_allocation',
  PICKUP_CONFIRMATION = 'pickup_confirmation',
  SCHEDULE_UPDATE = 'schedule_update',
  CUSTOM = 'custom',
}

// ---------------------------------------------------------------------------
// Auth & Principal Schemas
// ---------------------------------------------------------------------------

export interface PrincipalInfo {
  kind: Principal;
  id: string;
  label: string;
  organization_id: string;
  scopes: string[];
  event_id?: string | null;
  role?: StaffRole | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: 'bearer';
  expires_at: string;
  principal: PrincipalInfo;
}

export interface GuestSessionResponse extends TokenResponse {
  guest_name: string;
  event_name: string;
  event_code: string;
}

export interface OtpRequestResponse {
  detail: string;
  masked_phone: string;
  expires_at: string;
  resend_after_seconds: number;
  dev_code?: string;
}

// ---------------------------------------------------------------------------
// Domain Models: Event & Functions
// ---------------------------------------------------------------------------

export interface EventFunction {
  id: string;
  event_id: string;
  name: string;
  slug: string;
  description?: string | null;
  sequence: number;
  function_date: string;
  starts_at?: string | null;
  ends_at?: string | null;
  call_time?: string | null;
  venue_id?: string | null;
  venue_note?: string | null;
  dress_code?: string | null;
  theme?: string | null;
  rsvp_required: boolean;
  is_guest_visible: boolean;
  expected_pax?: number | null;
}

export interface Event {
  id: string;
  organization_id: string;
  client_id: string;
  name: string;
  code: string;
  bride_name?: string | null;
  groom_name?: string | null;
  hashtag?: string | null;
  status: EventStatus;
  start_date: string;
  end_date: string;
  rsvp_anchor_date?: string | null;
  primary_city?: string | null;
  timezone: string;
  default_language: string;
  currency: string;
  expected_guest_count?: number | null;
  hospitality_contact_phone?: string | null;
  welcome_message?: string | null;
  functions: EventFunction[];
}

// ---------------------------------------------------------------------------
// Domain Models: Guest, Trips, RSVP
// ---------------------------------------------------------------------------

export interface GuestMember {
  id: string;
  guest_id: string;
  full_name: string;
  age_years?: number | null;
  is_child: boolean;
  is_elder: boolean;
  id_proof_type?: string | null;
  dietary_preference?: string | null;
  notes?: string | null;
}

export interface GuestFunctionRsvp {
  id: string;
  guest_id: string;
  function_id: string;
  function_name?: string;
  status: RsvpStatus;
  confirmed_pax?: number | null;
  responded_at?: string | null;
  source?: string | null;
  note?: string | null;
}

export interface GuestTrip {
  id: string;
  guest_id: string;
  direction: TripDirection;
  travel_date?: string | null;
  scheduled_at?: string | null;
  scheduled_time_text?: string | null;
  mode: TransportMode;
  mode_detail?: string | null;
  origin_city?: string | null;
  destination_city?: string | null;
  arrival_point?: string | null;
  carrier?: string | null;
  service_number?: string | null;
  terminal?: string | null;
  pnr?: string | null;
  drive_arrangement: DriveArrangement;
  pax_travelling?: number | null;
  luggage_count?: number | null;
  luggage_details?: string | null;
  special_requirements?: string | null;
  notes?: string | null;
  self_reported: boolean;
  is_confirmed: boolean;
}

export interface Guest {
  id: string;
  event_id: string;
  group_id?: string | null;
  group_name?: string | null;
  full_name: string;
  pax: number;
  phone: string;
  alternate_phone?: string | null;
  email?: string | null;
  elders_count: number;
  children_count: number;
  infants_count: number;
  luggage_details?: string | null;
  preferences?: string | null;
  salutation?: string | null;
  side?: string | null;
  relationship_to_couple?: string | null;
  is_vip: boolean;
  vip_notes?: string | null;
  dietary_preference?: string | null;
  accessibility_needs?: string | null;
  city?: string | null;
  country: string;
  preferred_language?: string | null;
  needs_accommodation: boolean;
  needs_pickup: boolean;
  overall_rsvp_status: RsvpStatus;
  rsvp_confirmed_pax?: number | null;
  rsvp_responded_at?: string | null;
  rsvp_source?: string | null;
  portal_enabled: boolean;
  travel_self_reported_at?: string | null;
  primary_arrival_trip_id?: string | null;
  primary_arrival_trip?: GuestTrip | null;
  rsvps: GuestFunctionRsvp[];
  members: GuestMember[];
  assigned_room_number?: string | null;
  assigned_hotel_name?: string | null;
}

// ---------------------------------------------------------------------------
// Travel Ops Board & SOP Checklist
// ---------------------------------------------------------------------------

export interface PickupSopItem {
  code: string;
  question: string;
  helper_text?: string;
  is_checked: boolean;
  checked_at?: string | null;
  checked_by_staff_id?: string | null;
  checked_by_staff_name?: string | null;
}

export interface Pickup {
  id: string;
  trip_id: string;
  guest_id: string;
  guest_name: string;
  guest_phone: string;
  pax: number;
  travel_date: string;
  scheduled_at: string;
  scheduled_time_text?: string;
  mode: TransportMode;
  service_number?: string;
  origin_city: string;
  arrival_point?: string;
  terminal?: string;
  status: PickupStatus;
  driver_name?: string | null;
  driver_phone?: string | null;
  vehicle_number?: string | null;
  vehicle_type?: string | null;
  assigned_coordinator_id?: string | null;
  assigned_coordinator_name?: string | null;
  is_vip: boolean;
  special_requirements?: string | null;
  sop_checklist: PickupSopItem[];
  notes?: string | null;
}

// ---------------------------------------------------------------------------
// Room Allocation View
// ---------------------------------------------------------------------------

export interface VenueRoom {
  id: string;
  venue_id: string;
  room_number: string;
  room_type?: string | null;
  floor?: string | null;
  building?: string | null;
  max_occupancy: number;
  is_accessible: boolean;
  is_active: boolean;
}

export interface Venue {
  id: string;
  name: string;
  slug: string;
  venue_type?: string | null;
  city?: string | null;
  total_rooms?: number | null;
  rooms: VenueRoom[];
}

export interface RoomAllocation {
  id: string;
  event_id: string;
  event_venue_id: string;
  venue_name: string;
  room_id?: string | null;
  room_number?: string | null;
  room_type?: string | null;
  floor?: string | null;
  guest_id?: string | null;
  guest_name?: string | null;
  guest_pax?: number | null;
  guest_phone?: string | null;
  is_vip?: boolean;
  status: RoomAllocationStatus;
  check_in_date?: string | null;
  check_out_date?: string | null;
  occupancy: number;
  extra_bed_count: number;
  notes?: string | null;
}

// ---------------------------------------------------------------------------
// Notification Log
// ---------------------------------------------------------------------------

export interface NotificationMessage {
  id: string;
  guest_id?: string | null;
  guest_name?: string | null;
  to_phone: string;
  channel: NotificationChannel;
  purpose: NotificationPurpose;
  status: MessageStatus;
  template_name?: string;
  rendered_body?: string;
  body?: string | null;
  created_at: string;
  sent_at?: string | null;
  delivered_at?: string | null;
  read_at?: string | null;
}

// ---------------------------------------------------------------------------
// Guest Portal Isolation Schemas
// ---------------------------------------------------------------------------

export interface GuestPortalOverview {
  event: {
    id: string;
    name: string;
    code: string;
    bride_name?: string | null;
    groom_name?: string | null;
    hashtag?: string | null;
    start_date: string;
    end_date: string;
    primary_city?: string | null;
    welcome_message?: string | null;
    hospitality_contact_phone?: string | null;
  };
  functions: EventFunction[];
  guest: {
    id: string;
    full_name: string;
    phone: string;
    pax: number;
    elders_count: number;
    children_count: number;
    side?: string | null;
  };
}

export interface GuestTravelSubmission {
  arrival_date: string;
  arrival_time?: string;
  mode: TransportMode;
  origin_city: string;
  carrier?: string;
  service_number?: string;
  terminal?: string;
  pnr?: string;
  drive_arrangement: DriveArrangement;
  pax_travelling: number;
  elders_count: number;
  children_count: number;
  luggage_details?: string;
  special_requirements?: string;
}

export interface GuestRsvpSubmission {
  overall_status?: RsvpStatus;
  function_rsvps: {
    function_id: string;
    status: RsvpStatus;
    confirmed_pax?: number;
    note?: string;
  }[];
  dietary_preference?: string;
  personal_wishes?: string;
}

export interface GuestRoomView {
  is_assigned: boolean;
  hotel_name?: string;
  room_number?: string;
  room_type?: string;
  floor?: string;
  check_in_date?: string;
  check_out_date?: string;
  hospitality_phone?: string;
}

export interface GuestDocumentItem {
  id: string;
  file_name: string;
  file_type: string;
  purpose: 'guest_id_proof' | 'guest_travel_ticket';
  uploaded_at: string;
  file_size_kb: number;
  preview_url?: string;
}

// ---------------------------------------------------------------------------
// Departments & Staff Modules (v3)
// ---------------------------------------------------------------------------

export interface DepartmentMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  is_lead: boolean;
  avatar_initials?: string;
  tasks_assigned?: string[];
  open_tasks_count?: number;
}

export interface Department {
  id: string;
  event_id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  head_name: string;
  head_role: string;
  head_phone: string;
  head_avatar?: string;
  members_count: number;
  open_tasks_count: number;
  members: DepartmentMember[];
}

export interface BroadcastFunnel {
  id: string;
  event_id: string;
  title: string;
  purpose: string;
  channel: 'whatsapp' | 'sms';
  sent_at: string;
  sent_count: number;
  opened_count: number;
  responded_count: number;
  preview_text: string;
  non_responders: {
    id: string;
    name: string;
    phone: string;
    side: string;
    pax: number;
  }[];
}

