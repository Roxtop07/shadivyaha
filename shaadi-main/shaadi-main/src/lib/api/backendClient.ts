/**
 * ShadiVyaha Unified Backend API Client
 *
 * Talks to the FastAPI backend through the same-origin /api/v1 proxy.
 * The session token is an httpOnly cookie; this module never touches it.
 */

/** Login response as the page sees it: the proxy keeps the token in a cookie. */
export interface TokenResponse {
  token_type?: string
  expires_at: string
  principal: PrincipalInfo
}

export interface PrincipalInfo {
  kind: 'staff' | 'client' | 'guest'
  id: string
  label: string
  email?: string | null
  organization_id: string
  scopes: string[]
  role?: string
  event_id?: string
}

export interface GuestPortalOverview {
  event: {
    id: string
    name: string
    code: string
    bride_name?: string | null
    groom_name?: string | null
    hashtag?: string | null
    start_date: string
    end_date: string
    primary_city?: string | null
    welcome_message?: string | null
    hospitality_contact_phone?: string | null
  }
  functions: Array<{
    id: string
    name: string
    ceremony_type: string
    function_date: string
    start_time: string
    end_time: string
    venue_name: string
    venue_note?: string | null
    dress_code?: string | null
    is_guest_visible: boolean
  }>
  guest: {
    id: string
    full_name: string
    phone: string
    pax: number
    elders_count: number
    children_count: number
    side?: string | null
    overall_rsvp_status: 'attending' | 'not_attending' | 'pending' | 'maybe'
    rsvp_confirmed_pax?: number | null
  }
}

export interface FunctionRsvpItem {
  function_id: string
  status: 'attending' | 'not_attending' | 'maybe'
  confirmed_pax?: number | null
  note?: string | null
}

export interface GuestRsvpState {
  function_rsvps: FunctionRsvpItem[]
  dietary_preference?: string | null
  responded_at?: string | null
}

export interface GuestRsvpSubmission {
  function_rsvps: FunctionRsvpItem[]
  dietary_preference?: string | null
  personal_wishes?: string | null
}

export interface GuestTravelSubmission {
  arrival_date: string
  arrival_time?: string | null
  mode: 'flight' | 'train' | 'car' | 'bus'
  origin_city: string
  carrier?: string | null
  service_number?: string | null
  terminal?: string | null
  pnr?: string | null
  drive_arrangement: 'company_pickup' | 'self_drive'
  pax_travelling: number
  elders_count: number
  children_count: number
  luggage_details?: string | null
  special_requirements?: string | null
}

export interface GuestRoomView {
  is_assigned: boolean
  hotel_name?: string | null
  room_number?: string | null
  room_type?: string | null
  floor?: string | null
  check_in_date?: string | null
  check_out_date?: string | null
  hospitality_phone?: string | null
}

export interface PickupSopItem {
  code: string
  question: string
  helper_text?: string | null
  is_checked: boolean
  checked_at?: string | null
  checked_by_staff_id?: string | null
  checked_by_staff_name?: string | null
}

export interface TravelPickup {
  id: string
  trip_id: string
  guest_id: string
  guest_name: string
  guest_phone: string
  pax: number
  travel_date: string
  scheduled_at: string
  scheduled_time_text?: string | null
  mode: string
  service_number?: string | null
  origin_city: string
  arrival_point?: string | null
  terminal?: string | null
  status: 'unassigned' | 'assigned' | 'en_route' | 'at_venue' | 'dropped' | 'no_show' | 'cancelled'
  driver_name?: string | null
  driver_phone?: string | null
  vehicle_number?: string | null
  vehicle_type?: string | null
  assigned_coordinator_id?: string | null
  assigned_coordinator_name?: string | null
  is_vip: boolean
  special_requirements?: string | null
  drive_arrangement?: string | null
  pickup_point?: string | null
  placard_text?: string
  vehicle_id?: string | null
  driver_id?: string | null
  vehicle_model?: string | null
  vehicle_capacity?: number | null
  driver_languages?: string[]
  sop_checklist: PickupSopItem[]
}

export interface WhatsAppStatus {
  provider: string
  ready: boolean
  problems: string[]
  webhook_url?: string | null
  templates: { rsvp?: string | null; room?: string | null; pickup?: string | null; language: string }
  phone_number_id_set: boolean
}

export interface NotificationLogItem {
  id: string
  event_id: string
  guest_id?: string | null
  guest_name?: string | null
  recipient_phone: string
  direction: 'inbound' | 'outbound' | string
  from_phone?: string | null
  to_phone?: string | null
  error_message?: string | null
  purpose: string
  provider: string
  body: string
  status: 'queued' | 'sent' | 'delivered' | 'read' | 'failed'
  sent_at: string
  delivered_at?: string | null
  error_detail?: string | null
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
    public data?: any
  ) {
    super(detail)
    this.name = 'ApiError'
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  // Same-origin call to the proxy in src/app/api/v1/[...path]/route.ts, which
  // adds the session token from the httpOnly cookie. The page never sees it.
  const cleanPath = path.startsWith('/api/v1') ? path : `/api/v1${path.startsWith('/') ? '' : '/'}${path}`

  const headers = new Headers(options.headers || {})
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(cleanPath, {
    ...options,
    headers,
    credentials: 'same-origin',
  })

  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    let data: any = null
    try {
      data = await response.json()
      if (typeof data.detail === 'string') {
        detail = data.detail
      } else if (typeof data.error === 'string') {
        detail = data.error
      } else if (Array.isArray(data.detail)) {
        detail = data.detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ')
      }
    } catch {
      // not json
    }
    throw new ApiError(response.status, detail, data)
  }

  if (response.status === 204) {
    return {} as T
  }

  return response.json()
}

// ── Vehicle master ──────────────────────────────────────────────────────────
export interface Driver {
  id: string
  full_name: string
  phone: string
  alternate_phone?: string | null
  licence_number?: string | null
  languages?: string[] | null
  is_active: boolean
  notes?: string | null
}

export interface Vehicle {
  id: string
  registration_number: string
  make_model?: string | null
  vehicle_class?: string | null
  seat_capacity: number
  luggage_capacity?: number | null
  has_ac: boolean
  wheelchair_accessible: boolean
  has_luggage_carrier?: boolean
  is_active: boolean
  default_driver_id?: string | null
  default_driver?: Driver | null
}

// ── Planning ────────────────────────────────────────────────────────────────
export type TaskPriority = 'urgent' | 'high' | 'normal' | 'low'
export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done'

export interface Task {
  id: string
  title: string
  description?: string | null
  department?: string | null
  department_id?: string | null
  status: TaskStatus
  priority: TaskPriority
  due_at?: string | null
  function_id?: string | null
  function_name?: string | null
  assignee_staff_id?: string | null
  assignee_name?: string | null
  completed_at?: string | null
  is_important: boolean
  is_overdue: boolean
}

export interface DepartmentPerson {
  id: string
  name: string
  email?: string | null
  phone?: string | null
}

export interface Department {
  id: string
  name: string
  description?: string | null
  head?: DepartmentPerson | null
  members: DepartmentPerson[]
  open_tasks: number
  overdue_tasks: number
  done_tasks: number
}

export interface DepartmentInput {
  name?: string
  description?: string | null
  head_staff_id?: string | null
  member_ids?: string[]
}

// ── Team & roles ────────────────────────────────────────────────────────────
export type StaffRoleKey = 'owner' | 'coordinator' | 'hospitality' | 'vendor_manager' | 'department_staff'

export interface TeamMember {
  id: string
  full_name: string
  email: string
  phone?: string | null
  role: StaffRoleKey
  is_active: boolean
  last_login_at?: string | null
  weddings: Array<{ id: string; name: string }>
  departments: Array<{ id: string; name: string; event_id: string; is_head: boolean }>
}

export interface TeamMemberInput {
  full_name?: string
  email?: string
  phone?: string | null
  role?: StaffRoleKey
  is_active?: boolean
  event_ids?: string[]
  department_ids?: string[]
}

export interface Minute {
  id: string
  title: string
  held_at?: string | null
  attendees?: string[] | null
  agenda?: string | null
  decisions: string
  action_items?: string | null
  recorded_by_name?: string | null
  created_at: string
}

export interface Ceremony {
  id: string
  name: string
  function_date: string
  starts_at?: string | null
  ends_at?: string | null
  venue_note?: string | null
  dress_code?: string | null
  description?: string | null
  is_guest_visible: boolean
}

export interface TimelineEntry {
  kind: 'ceremony' | 'task'
  id: string
  title: string
  at?: string | null
  day?: string | null
  starts_at?: string | null
  ends_at?: string | null
  venue?: string | null
  dress_code?: string | null
  is_guest_visible?: boolean | null
  department?: string | null
  priority?: TaskPriority | null
  status?: TaskStatus | null
  assignee_name?: string | null
  ceremony_name?: string | null
  is_overdue: boolean
}

// ── Vendors ─────────────────────────────────────────────────────────────────
export interface VendorCategory {
  id: string
  name: string
  slug: string
  vendor_count: number
}

export interface VendorRecord {
  id: string
  business_name: string
  category_id?: string | null
  category_name?: string | null
  subcategory_name?: string | null
  contact_name?: string | null
  phone?: string | null
  whatsapp?: string | null
  email?: string | null
  city?: string | null
  service_cities: string[]
  gstin?: string | null
  typical_rate_min?: number | null
  typical_rate_max?: number | null
  pricing_unit?: string | null
  rating?: number | null
  is_preferred: boolean
  is_active: boolean
  internal_notes?: string | null
}

export type BookingStatus = 'enquiry' | 'quoted' | 'negotiating' | 'confirmed' | 'contract_signed' | 'delivered' | 'cancelled'

export interface VendorBooking {
  id: string
  vendor: VendorRecord
  status: BookingStatus
  scope_of_work?: string | null
  quoted_amount?: number | null
  negotiated_amount?: number | null
  final_amount?: number | null
  advance_amount?: number | null
  total_paid_amount: number
  balance_due?: number | null
  service_start?: string | null
  service_end?: string | null
  notes?: string | null
  procurement_count: number
  procurement_total: number
}

export type ProcurementStatus = 'requested' | 'quoted' | 'ordered' | 'delivered' | 'cancelled'

export interface ProcurementItem {
  id: string
  booking_id: string
  item_name: string
  quantity: number
  unit?: string | null
  unit_cost?: number | null
  total_cost?: number | null
  status: ProcurementStatus
  needed_by?: string | null
  notes?: string | null
}

export interface GuestPickupView {
  is_assigned: boolean
  needs_vehicle: boolean
  driver_name?: string | null
  driver_phone?: string | null
  driver_languages: string[]
  vehicle_number?: string | null
  vehicle_model?: string | null
  pickup_point?: string | null
  placard_text?: string | null
  arrival_date?: string | null
  arrival_time?: string | null
}

/** Download a file from the backend (Excel sheets) through the same-origin proxy. */
export async function downloadFile(path: string, fallbackName: string): Promise<void> {
  const cleanPath = path.startsWith('/api/v1') ? path : `/api/v1${path}`
  const res = await fetch(cleanPath, { credentials: 'same-origin' })
  if (!res.ok) {
    let detail = `Download failed (${res.status})`
    try {
      const data = await res.json()
      if (typeof data.detail === 'string') detail = data.detail
    } catch {
      // not json
    }
    throw new ApiError(res.status, detail)
  }
  const disposition = res.headers.get('content-disposition') || ''
  const name = /filename="?([^"]+)"?/.exec(disposition)?.[1] || fallbackName
  const url = URL.createObjectURL(await res.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const backendClient = {
  auth: {
    async staffLogin(email: string, password: string): Promise<TokenResponse> {
      return apiRequest<TokenResponse>('/auth/staff/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      })
    },

    async clientLogin(email: string, password: string): Promise<TokenResponse> {
      return apiRequest<TokenResponse>('/auth/client/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.toLowerCase().trim(), password }),
      })
    },

    async guestRequestOtp(eventId: string, phone: string): Promise<{
      detail: string
      masked_phone: string
      expires_at: string
      resend_after_seconds: number
      dev_code?: string | null
    }> {
      return apiRequest('/auth/guest/otp/request', {
        method: 'POST',
        body: JSON.stringify({ event_id: eventId, phone: phone.trim() }),
      })
    },

    async guestVerifyOtp(eventId: string, phone: string, code: string): Promise<{
      expires_at: string
      guest_name: string
      event_name: string
      event_code: string
      principal: PrincipalInfo
    }> {
      return apiRequest('/auth/guest/otp/verify', {
        method: 'POST',
        body: JSON.stringify({ event_id: eventId, phone: phone.trim(), code: code.trim() }),
      })
    },

    async getMe(): Promise<PrincipalInfo> {
      return apiRequest<PrincipalInfo>('/auth/me')
    },
  },

  portal: {
    async getOverview(): Promise<GuestPortalOverview> {
      return apiRequest<GuestPortalOverview>('/portal/overview')
    },

    async getRsvp(): Promise<GuestRsvpState> {
      return apiRequest<GuestRsvpState>('/portal/rsvp')
    },

    async submitRsvp(body: GuestRsvpSubmission): Promise<{ success: boolean; saved_at: string }> {
      return apiRequest<{ success: boolean; saved_at: string }>('/portal/rsvp', {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async getTravel(): Promise<GuestTravelSubmission> {
      return apiRequest<GuestTravelSubmission>('/portal/travel')
    },

    async submitTravel(body: GuestTravelSubmission): Promise<{ success: boolean; saved_at: string }> {
      return apiRequest<{ success: boolean; saved_at: string }>('/portal/travel', {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async getRoom(): Promise<GuestRoomView> {
      return apiRequest<GuestRoomView>('/portal/room')
    },

    /** The car, driver and placard the travel desk assigned. */
    async getPickup(): Promise<GuestPickupView> {
      return apiRequest<GuestPickupView>('/portal/pickup')
    },

    async getDocuments(): Promise<any[]> {
      return apiRequest<any[]>('/portal/documents')
    },

    async uploadDocument(body: { file_name: string; file_type: string; purpose: string }): Promise<any> {
      return apiRequest('/portal/documents', {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },
  },

  admin: {
    async getEvents(): Promise<any[]> {
      return apiRequest<any[]>('/admin/events')
    },

    async getEvent(eventId: string): Promise<any> {
      return apiRequest<any>(`/admin/events/${eventId}`)
    },

    async createEvent(body: {
      name: string
      code: string
      bride_name?: string | null
      groom_name?: string | null
      hashtag?: string | null
      status?: string
      start_date: string
      end_date: string
      primary_city?: string | null
      expected_guest_count?: number
    }): Promise<any> {
      return apiRequest('/admin/events', {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async updateEvent(eventId: string, body: {
      name?: string
      code?: string
      bride_name?: string | null
      groom_name?: string | null
      hashtag?: string | null
      status?: string
      start_date?: string
      end_date?: string
      primary_city?: string | null
      expected_guest_count?: number | null
      hospitality_contact_phone?: string | null
    }): Promise<any> {
      return apiRequest(`/admin/events/${eventId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },

    async deleteEvent(eventId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}`, {
        method: 'DELETE',
      })
    },

    async listStaff(): Promise<Array<{ id: string; name: string; email: string; role: string; is_active: boolean }>> {
      return apiRequest('/admin/events/staff/list')
    },

    async assignStaffRole(staffUserId: string, role: string): Promise<any> {
      return apiRequest('/admin/events/staff/assign-role', {
        method: 'POST',
        body: JSON.stringify({ staff_user_id: staffUserId, role }),
      })
    },

    async getGuests(
      eventId: string,
      params?: { search?: string; rsvp_status?: string }
    ): Promise<any[]> {
      const sp = new URLSearchParams()
      if (params?.search) sp.set('search', params.search)
      if (params?.rsvp_status) sp.set('rsvp_status', params.rsvp_status)
      const q = sp.toString()
      return apiRequest<any[]>(`/admin/events/${eventId}/guests${q ? `?${q}` : ''}`)
    },

    async createGuest(eventId: string, body: any): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/guests`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async updateGuest(eventId: string, guestId: string, body: any): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/guests/${guestId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },

    async deleteGuest(eventId: string, guestId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/guests/${guestId}`, {
        method: 'DELETE',
      })
    },

    async sendGuestReminder(eventId: string, guestId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/guests/${guestId}/remind`, {
        method: 'POST',
      })
    },

    async importGuests(eventId: string, rows: any[]): Promise<{ imported: number; errors: string[] }> {
      return apiRequest(`/admin/events/${eventId}/guests/import`, {
        method: 'POST',
        body: JSON.stringify({ rows }),
      })
    },

    /** Guests in ShadiVyaha vehicles; with includeOwnTransport, also those making their own way. */
    async getTravelPickups(eventId: string, includeOwnTransport = false): Promise<TravelPickup[]> {
      const qs = includeOwnTransport ? '?include_own_transport=true' : ''
      return apiRequest<TravelPickup[]>(`/admin/events/${eventId}/travel/pickups${qs}`)
    },

    async assignChauffeur(
      eventId: string,
      pickupId: string,
      body: {
        /** From the vehicle master; its regular driver is used unless one is given. */
        vehicle_id?: string | null
        driver_id?: string | null
        driver_name?: string | null
        driver_phone?: string | null
        vehicle_number?: string | null
        pickup_point?: string | null
        /** Name on the welcome placard; defaults to the couple / family name. */
        placard_text?: string | null
      }
    ): Promise<TravelPickup> {
      return apiRequest<TravelPickup>(`/admin/events/${eventId}/travel/pickups/${pickupId}/assign`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async toggleSop(
      eventId: string,
      pickupId: string,
      sopCode: string,
      isChecked: boolean
    ): Promise<TravelPickup> {
      return apiRequest<TravelPickup>(`/admin/events/${eventId}/travel/pickups/${pickupId}/sop/${sopCode}`, {
        method: 'POST',
        body: JSON.stringify({ is_checked: isChecked }),
      })
    },

    async updatePickupStatus(
      eventId: string,
      pickupId: string,
      status: string
    ): Promise<TravelPickup> {
      return apiRequest<TravelPickup>(`/admin/events/${eventId}/travel/pickups/${pickupId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      })
    },

    async updateTrip(
      eventId: string,
      pickupId: string,
      body: {
        mode?: string | null
        carrier?: string | null
        service_number?: string | null
        travel_date?: string | null
        scheduled_time_text?: string | null
        origin_city?: string | null
        destination_city?: string | null
        terminal?: string | null
        pickup_point?: string | null
        pax?: number | null
        luggage_details?: string | null
        special_requirements?: string | null
        notes?: string | null
        is_confirmed?: boolean | null
        drive_arrangement?: 'company_pickup' | 'chauffeur' | 'self_drive' | 'not_required'
      }
    ): Promise<TravelPickup> {
      return apiRequest<TravelPickup>(`/admin/events/${eventId}/travel/pickups/${pickupId}/trip`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },

    async createHotel(
      eventId: string,
      body: {
        name: string
        venue_type?: string
        country?: string
        state?: string
        city?: string
        address?: string
        contact_name?: string
        contact_phone?: string
        total_rooms?: number
      }
    ): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/rooms/hotels`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async updateHotel(
      eventId: string,
      venueId: string,
      body: {
        name?: string
        venue_type?: string
        country?: string
        state?: string
        city?: string
        address?: string
        contact_name?: string
        contact_phone?: string
        total_rooms?: number
      }
    ): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/rooms/hotels/${venueId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },

    async createRoom(
      eventId: string,
      venueId: string,
      body: {
        room_number: string
        floor?: string
        room_type?: string
        building?: string
        max_occupancy?: number
        is_accessible?: boolean
      }
    ): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/rooms/hotels/${venueId}/rooms`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    /** Add `count` numbered rooms in one building/floor; all or nothing (409 on clashes). */
    async bulkCreateRooms(
      eventId: string,
      venueId: string,
      body: {
        count: number
        start_number: number
        prefix?: string
        floor?: string
        building?: string
        room_type?: string
        max_occupancy?: number
        is_accessible?: boolean
      }
    ): Promise<any[]> {
      return apiRequest(`/admin/events/${eventId}/rooms/hotels/${venueId}/rooms/bulk`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async updateRoom(
      eventId: string,
      roomId: string,
      body: {
        room_number?: string
        floor?: string
        room_type?: string
        building?: string
        max_occupancy?: number
        is_accessible?: boolean
      }
    ): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/rooms/rooms/${roomId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
    },

    async getRooms(eventId: string): Promise<{
      venues: any[]
      allocations: any[]
      unassigned_guests?: any[]
      unassignedGuests?: any[]
      inventory_summary?: any
    }> {
      return apiRequest(`/admin/events/${eventId}/rooms`)
    },

    async assignRoom(eventId: string, body: {
      room_id?: string
      room_inventory_id?: string
      guest_id: string
      check_in_date?: string | null
      check_out_date?: string | null
      special_requests?: string | null
      replace_existing?: boolean
    }): Promise<any> {
      const payload: any = {
        guest_id: body.guest_id,
        room_id: body.room_id || body.room_inventory_id,
        check_in_date: body.check_in_date,
        check_out_date: body.check_out_date,
        special_requests: body.special_requests,
        replace_existing: body.replace_existing,
      }
      return apiRequest(`/admin/events/${eventId}/rooms/assign`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },

    async vacateRoom(eventId: string, body: { room_id?: string; allocation_id?: string }): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/rooms/vacate`, {
        method: 'POST',
        body: JSON.stringify(body),
      })
    },

    async getNotifications(eventId: string, search?: string): Promise<NotificationLogItem[]> {
      const q = search ? `?search=${encodeURIComponent(search)}` : ''
      return apiRequest<NotificationLogItem[]>(`/admin/events/${eventId}/notifications${q}`)
    },

    async markNotificationRead(eventId: string, notificationId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/notifications/${notificationId}/read`, {
        method: 'POST',
      })
    },

    async markAllNotificationsRead(eventId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/notifications/mark-all-read`, {
        method: 'POST',
      })
    },

    async triggerBulkRsvpReminders(eventId: string): Promise<{
      total_targeted: number
      dispatched_count: number
      failed_count: number
    }> {
      return apiRequest(`/admin/events/${eventId}/whatsapp/trigger-rsvp-reminders`, {
        method: 'POST',
      })
    },

    async triggerRoomAlert(eventId: string, guestId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/whatsapp/trigger-room-alert/${guestId}`, {
        method: 'POST',
      })
    },

    async triggerPickupAlert(eventId: string, guestId: string): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/whatsapp/trigger-pickup-alert/${guestId}`, {
        method: 'POST',
      })
    },

    async sendToGuest(eventId: string, body: { guest_id: string; message: string; purpose?: string }): Promise<any> {
      return apiRequest(`/admin/events/${eventId}/whatsapp/send-to-guest`, {
        method: 'POST',
        body: JSON.stringify({
          guest_id: body.guest_id,
          message: body.message,
          purpose: (body.purpose || 'custom').toLowerCase(),
        }),
      })
    },

    /** Is WhatsApp ready to reach guests, and what is missing if not. */
    async getWhatsAppStatus(eventId: string): Promise<WhatsAppStatus> {
      return apiRequest<WhatsAppStatus>(`/admin/events/${eventId}/whatsapp/status`)
    },

    async getAuditLogs(eventId: string, limit = 100): Promise<any[]> {
      return apiRequest<any[]>(`/admin/events/${eventId}/audit?limit=${limit}`)
    },

    // ── Vehicle master ──
    async listVehicles(): Promise<Vehicle[]> {
      return apiRequest<Vehicle[]>('/admin/fleet/vehicles')
    },
    async createVehicle(body: Partial<Vehicle> & { registration_number: string; seat_capacity: number }): Promise<Vehicle> {
      return apiRequest<Vehicle>('/admin/fleet/vehicles', { method: 'POST', body: JSON.stringify(body) })
    },
    async updateVehicle(id: string, body: Partial<Vehicle>): Promise<Vehicle> {
      return apiRequest<Vehicle>(`/admin/fleet/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async listDrivers(): Promise<Driver[]> {
      return apiRequest<Driver[]>('/admin/fleet/drivers')
    },
    async createDriver(body: Partial<Driver> & { full_name: string; phone: string }): Promise<Driver> {
      return apiRequest<Driver>('/admin/fleet/drivers', { method: 'POST', body: JSON.stringify(body) })
    },
    async updateDriver(id: string, body: Partial<Driver>): Promise<Driver> {
      return apiRequest<Driver>(`/admin/fleet/drivers/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async downloadTravelSheet(eventId: string): Promise<void> {
      return downloadFile(`/admin/events/${eventId}/travel/sheet`, 'travel-sheet.xlsx')
    },

    // ── Tasks, minutes, ceremonies, timeline ──
    async listTasks(eventId: string, params: { department?: string; department_id?: string; important_only?: boolean } = {}): Promise<Task[]> {
      const q = new URLSearchParams()
      if (params.department) q.set('department', params.department)
      if (params.department_id) q.set('department_id', params.department_id)
      if (params.important_only) q.set('important_only', 'true')
      const qs = q.toString()
      return apiRequest<Task[]>(`/admin/events/${eventId}/tasks${qs ? `?${qs}` : ''}`)
    },
    async createTask(eventId: string, body: Partial<Task> & { title: string }): Promise<Task> {
      return apiRequest<Task>(`/admin/events/${eventId}/tasks`, { method: 'POST', body: JSON.stringify(body) })
    },
    async updateTask(eventId: string, taskId: string, body: Partial<Task>): Promise<Task> {
      return apiRequest<Task>(`/admin/events/${eventId}/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async deleteTask(eventId: string, taskId: string): Promise<void> {
      await apiRequest(`/admin/events/${eventId}/tasks/${taskId}`, { method: 'DELETE' })
    },
    // ── Departments ──
    async listDepartments(eventId: string): Promise<Department[]> {
      return apiRequest<Department[]>(`/admin/events/${eventId}/departments`)
    },
    async createDepartment(eventId: string, body: DepartmentInput & { name: string }): Promise<Department> {
      return apiRequest<Department>(`/admin/events/${eventId}/departments`, { method: 'POST', body: JSON.stringify(body) })
    },
    async updateDepartment(eventId: string, departmentId: string, body: DepartmentInput): Promise<Department> {
      return apiRequest<Department>(`/admin/events/${eventId}/departments/${departmentId}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async deleteDepartment(eventId: string, departmentId: string): Promise<void> {
      await apiRequest(`/admin/events/${eventId}/departments/${departmentId}`, { method: 'DELETE' })
    },

    // ── Team & roles (master only) ──
    async listTeam(): Promise<TeamMember[]> {
      return apiRequest<TeamMember[]>('/admin/team')
    },
    async addTeamMember(body: TeamMemberInput & { full_name: string; email: string; role: StaffRoleKey }): Promise<TeamMember & { temporary_password: string }> {
      return apiRequest('/admin/team', { method: 'POST', body: JSON.stringify(body) })
    },
    async updateTeamMember(staffId: string, body: TeamMemberInput): Promise<TeamMember> {
      return apiRequest<TeamMember>(`/admin/team/${staffId}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async resetTeamPassword(staffId: string): Promise<{ temporary_password: string }> {
      return apiRequest(`/admin/team/${staffId}/reset-password`, { method: 'POST' })
    },

    async listMinutes(eventId: string): Promise<Minute[]> {
      return apiRequest<Minute[]>(`/admin/events/${eventId}/minutes`)
    },
    async createMinute(eventId: string, body: { title: string; decisions: string; held_at?: string | null; attendees?: string[]; agenda?: string | null; action_items?: string | null }): Promise<Minute> {
      return apiRequest<Minute>(`/admin/events/${eventId}/minutes`, { method: 'POST', body: JSON.stringify(body) })
    },
    async updateMinute(eventId: string, minuteId: string, body: Partial<Minute>): Promise<Minute> {
      return apiRequest<Minute>(`/admin/events/${eventId}/minutes/${minuteId}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async downloadMinutes(eventId: string, minuteId?: string): Promise<void> {
      const qs = minuteId ? `?minute_id=${minuteId}` : ''
      return downloadFile(`/admin/events/${eventId}/minutes/export${qs}`, 'minutes.xlsx')
    },
    async createCeremony(eventId: string, body: Partial<Ceremony> & { name: string; function_date: string }): Promise<Ceremony> {
      return apiRequest<Ceremony>(`/admin/events/${eventId}/ceremonies`, { method: 'POST', body: JSON.stringify(body) })
    },
    async updateCeremony(eventId: string, id: string, body: Partial<Ceremony>): Promise<Ceremony> {
      return apiRequest<Ceremony>(`/admin/events/${eventId}/ceremonies/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async getTimeline(eventId: string, includeTasks = true): Promise<TimelineEntry[]> {
      return apiRequest<TimelineEntry[]>(`/admin/events/${eventId}/timeline${includeTasks ? '' : '?include_tasks=false'}`)
    },

    // ── Vendors & procurement ──
    async listVendorCategories(): Promise<VendorCategory[]> {
      return apiRequest<VendorCategory[]>('/admin/vendors/categories')
    },
    async createVendorCategory(name: string): Promise<VendorCategory> {
      return apiRequest<VendorCategory>('/admin/vendors/categories', { method: 'POST', body: JSON.stringify({ name }) })
    },
    async listVendors(categoryId?: string): Promise<VendorRecord[]> {
      return apiRequest<VendorRecord[]>(`/admin/vendors${categoryId ? `?category_id=${categoryId}` : ''}`)
    },
    async createVendor(body: Partial<VendorRecord> & { business_name: string; category_id: string }): Promise<VendorRecord> {
      return apiRequest<VendorRecord>('/admin/vendors', { method: 'POST', body: JSON.stringify(body) })
    },
    async updateVendor(id: string, body: Partial<VendorRecord>): Promise<VendorRecord> {
      return apiRequest<VendorRecord>(`/admin/vendors/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async listVendorBookings(eventId: string): Promise<VendorBooking[]> {
      return apiRequest<VendorBooking[]>(`/admin/events/${eventId}/vendor-bookings`)
    },
    async createVendorBooking(eventId: string, body: { vendor_id: string; status?: BookingStatus; scope_of_work?: string | null; quoted_amount?: number | null }): Promise<VendorBooking> {
      return apiRequest<VendorBooking>(`/admin/events/${eventId}/vendor-bookings`, { method: 'POST', body: JSON.stringify(body) })
    },
    async updateVendorBooking(eventId: string, id: string, body: Partial<Omit<VendorBooking, 'vendor'>>): Promise<VendorBooking> {
      return apiRequest<VendorBooking>(`/admin/events/${eventId}/vendor-bookings/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async listProcurement(eventId: string, bookingId: string): Promise<ProcurementItem[]> {
      return apiRequest<ProcurementItem[]>(`/admin/events/${eventId}/vendor-bookings/${bookingId}/items`)
    },
    async createProcurement(eventId: string, bookingId: string, body: Partial<ProcurementItem> & { item_name: string }): Promise<ProcurementItem> {
      return apiRequest<ProcurementItem>(`/admin/events/${eventId}/vendor-bookings/${bookingId}/items`, { method: 'POST', body: JSON.stringify(body) })
    },
    async updateProcurement(eventId: string, itemId: string, body: Partial<ProcurementItem>): Promise<ProcurementItem> {
      return apiRequest<ProcurementItem>(`/admin/events/${eventId}/procurement/${itemId}`, { method: 'PATCH', body: JSON.stringify(body) })
    },
    async deleteProcurement(eventId: string, itemId: string): Promise<void> {
      await apiRequest(`/admin/events/${eventId}/procurement/${itemId}`, { method: 'DELETE' })
    },
  },
}
