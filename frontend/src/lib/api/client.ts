import * as XLSX from 'xlsx';
import {
  MOCK_EVENTS,
  MOCK_GUESTS,
  MOCK_GUEST_DOCUMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_PICKUPS,
  MOCK_ROOM_ALLOCATIONS,
  MOCK_VENUES,
} from './mock-data';
import {
  Event,
  EventFunction,
  Guest,
  GuestDocumentItem,
  GuestPortalOverview,
  GuestRoomView,
  GuestRsvpSubmission,
  GuestSessionResponse,
  GuestTravelSubmission,
  MessageStatus,
  NotificationChannel,
  NotificationMessage,
  NotificationPurpose,
  OtpRequestResponse,
  Pickup,
  PickupStatus,
  Principal,
  RoomAllocation,
  RoomAllocationStatus,
  RsvpStatus,
  StaffRole,
  TokenResponse,
  TransportMode,
  Venue,
  Department,
  DepartmentMember,
  BroadcastFunnel,
} from './types';
import { MOCK_DEPARTMENTS, MOCK_BROADCASTS } from './mock-data-v3';

// In-memory working copies for rich interactive changes in mock mode
let eventsStore: Event[] = JSON.parse(JSON.stringify(MOCK_EVENTS));
let guestsStore: Guest[] = JSON.parse(JSON.stringify(MOCK_GUESTS));
let pickupsStore: Pickup[] = JSON.parse(JSON.stringify(MOCK_PICKUPS));
let roomAllocationsStore: RoomAllocation[] = JSON.parse(JSON.stringify(MOCK_ROOM_ALLOCATIONS));
let notificationsStore: NotificationMessage[] = JSON.parse(JSON.stringify(MOCK_NOTIFICATIONS));
let guestDocsStore: GuestDocumentItem[] = JSON.parse(JSON.stringify(MOCK_GUEST_DOCUMENTS));
let departmentsStore: Department[] = JSON.parse(JSON.stringify(MOCK_DEPARTMENTS));
let broadcastsStore: BroadcastFunnel[] = JSON.parse(JSON.stringify(MOCK_BROADCASTS));

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

async function safeFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  fallback: () => T | Promise<T>
): Promise<T> {
  try {
    const url = BASE_URL ? `${BASE_URL}${endpoint}` : endpoint;
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!res.ok) {
      if (res.status === 404 || res.status === 502 || res.status === 503) {
        return await fallback();
      }
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'API request failed');
    }
    return await res.json();
  } catch (e) {
    console.warn(`[API] Fallback for ${endpoint}:`, e);
    return await fallback();
  }
}

export const api = {
  // -------------------------------------------------------------------------
  // Auth Operations
  // -------------------------------------------------------------------------
  async staffLogin(email: string, password: string):Promise<TokenResponse> {
    return safeFetch('/api/v1/auth/staff/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, () => {
      // Mock validation
      if (password === 'wrong') {
        throw new Error('Invalid email or password');
      }
      return {
        access_token: 'mock-staff-token-' + Date.now(),
        token_type: 'bearer',
        expires_at: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        principal: {
          kind: Principal.STAFF,
          id: 'staff-01',
          label: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Lead Coordinator',
          organization_id: 'org-001',
          scopes: ['super_admin', 'coordinator', 'hospitality', 'vendor_manager'],
          role: StaffRole.COORDINATOR,
        },
      };
    });
  },

  async requestGuestOtp(eventId: string, phone: string): Promise<OtpRequestResponse> {
    return safeFetch('/api/v1/auth/guest/otp/request', {
      method: 'POST',
      body: JSON.stringify({ event_id: eventId, phone }),
    }, () => {
      return {
        detail: 'If this number is on the guest list, a code has been sent on WhatsApp.',
        masked_phone: phone.replace(/(\+?\d{2})\d{5}(\d{4})/, '$1 ***** $2'),
        expires_at: new Date(Date.now() + 600 * 1000).toISOString(),
        resend_after_seconds: 60,
        dev_code: '482910', // Dev echo for immediate one-click testing
      };
    });
  },

  async verifyGuestOtp(eventId: string, phone: string, code: string): Promise<GuestSessionResponse> {
    return safeFetch('/api/v1/auth/guest/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ event_id: eventId, phone, code }),
    }, () => {
      if (code !== '482910' && code !== '123456' && code !== '000000') {
        throw new Error('Invalid or expired OTP code');
      }
      const event = eventsStore.find(e => e.id === eventId) || eventsStore[0];
      const guest = guestsStore.find(g => g.phone.includes(phone.replace(/\D/g, '').slice(-10))) || guestsStore[0];

      return {
        access_token: 'mock-guest-token-' + Date.now(),
        token_type: 'bearer',
        expires_at: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
        guest_name: guest.full_name,
        event_name: event.name,
        event_code: event.code,
        principal: {
          kind: Principal.GUEST,
          id: guest.id,
          label: guest.full_name,
          organization_id: event.organization_id,
          scopes: ['guest'],
          event_id: event.id,
        },
      };
    });
  },

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------
  async getEvents(): Promise<Event[]> {
    return safeFetch('/api/v1/admin/events', {}, () => eventsStore);
  },

  async getEvent(eventId: string): Promise<Event | undefined> {
    return safeFetch(`/api/v1/admin/events/${eventId}`, {}, () => {
      return eventsStore.find(e => e.id === eventId) || eventsStore[0];
    });
  },

  // -------------------------------------------------------------------------
  // Guest Master & Import / Export
  // -------------------------------------------------------------------------
  async getGuests(eventId: string, search = '', filters?: Record<string, string>): Promise<Guest[]> {
    return safeFetch(`/api/v1/admin/events/${eventId}/guests`, {}, () => {
      let list = guestsStore.filter(g => g.event_id === eventId);
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          g =>
            g.full_name.toLowerCase().includes(q) ||
            g.phone.includes(q) ||
            (g.city && g.city.toLowerCase().includes(q)) ||
            (g.group_name && g.group_name.toLowerCase().includes(q)) ||
            (g.side && g.side.toLowerCase().includes(q))
        );
      }
      if (filters?.side && filters.side !== 'ALL') {
        list = list.filter(g => g.side === filters.side);
      }
      if (filters?.rsvp && filters.rsvp !== 'ALL') {
        list = list.filter(g => g.overall_rsvp_status === filters.rsvp);
      }
      if (filters?.vip === 'true') {
        list = list.filter(g => g.is_vip);
      }
      return list;
    });
  },

  async updateGuest(eventId: string, guestId: string, updates: Partial<Guest>): Promise<Guest> {
    return safeFetch(`/api/v1/admin/events/${eventId}/guests/${guestId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }, () => {
      const idx = guestsStore.findIndex(g => g.id === guestId);
      if (idx === -1) throw new Error('Guest not found');
      guestsStore[idx] = { ...guestsStore[idx], ...updates };
      return guestsStore[idx];
    });
  },

  async createGuest(eventId: string, data: Record<string, any>): Promise<Guest> {
    return safeFetch(`/api/v1/admin/events/${eventId}/guests`, {
      method: 'POST',
      body: JSON.stringify(data),
    }, () => {
      const newGuest: Guest = {
        id: `gst-man-${Date.now()}`,
        event_id: eventId,
        full_name: data.full_name,
        pax: Number(data.pax) || 1,
        phone: data.phone,
        elders_count: Number(data.elders_count) || 0,
        children_count: Number(data.children_count) || 0,
        infants_count: 0,
        side: data.side || 'Groom Side',
        is_vip: Boolean(data.is_vip),
        city: data.city || 'New Delhi',
        country: 'IN',
        needs_accommodation: true,
        needs_pickup: true,
        overall_rsvp_status: RsvpStatus.PENDING,
        portal_enabled: true,
        dietary_preference: data.dietary_preference || null,
        preferences: data.preferences || null,
        luggage_details: data.luggage_details || null,
        primary_arrival_trip: {
          id: `trip-man-${Date.now()}`,
          guest_id: `gst-man-${Date.now()}`,
          direction: 0 as any,
          travel_date: data.arrival_date || '2026-08-22',
          scheduled_time_text: data.arrival_time || '12:00 PM',
          mode: data.mode || TransportMode.FLIGHT,
          carrier: data.carrier || null,
          service_number: data.service_number || null,
          origin_city: data.city || 'New Delhi',
          drive_arrangement: data.drive_arrangement || ('company_pickup' as any),
          pax_travelling: Number(data.pax) || 1,
          self_reported: false,
          is_confirmed: false,
        },
        rsvps: [],
        members: [],
      };
      guestsStore.unshift(newGuest);
      return newGuest;
    });
  },

  async importGuests(eventId: string, rows: Array<Record<string, any>>): Promise<{ imported: number; errors: string[] }> {
    return safeFetch(`/api/v1/admin/events/${eventId}/guests/import`, {
      method: 'POST',
      body: JSON.stringify({ rows }),
    }, () => {
      const newGuests: Guest[] = rows.map((r, idx) => {
        const guestId = `gst-imp-${Date.now()}-${idx}`;
        const phone = String(r.phone || r['Contact No.'] || `+9199000${1000 + idx}`);
        const fullName = r.full_name || r['Guest Name'] || `Imported Guest ${idx + 1}`;
        const pax = Number(r.pax || r['Pax'] || 1);
        const arrivalDate = r.arrival_date || r['Date of Arrival'] || '2026-08-22';
        const mode = (r.mode || r['Mode of Transport'] || 'flight').toLowerCase() as TransportMode;
        const originCity = r.origin_city || r['Travelling From'] || 'New Delhi';
        const arrivalTime = r.arrival_time || r['Arrival Time'] || '12:00 PM';
        const side = r.side || r['Side'] || 'Groom Side';
        const isVip = Boolean(r.is_vip || r['VIP Flag'] || false);

        return {
          id: guestId,
          event_id: eventId,
          full_name: fullName,
          pax,
          phone,
          elders_count: Number(r.elders_count || 0),
          children_count: Number(r.children_count || 0),
          infants_count: 0,
          luggage_details: r.luggage_details || r['Luggage details'] || '',
          preferences: r.preferences || r['Preferences'] || '',
          side,
          is_vip: isVip,
          city: originCity,
          country: 'IN',
          needs_accommodation: true,
          needs_pickup: true,
          overall_rsvp_status: RsvpStatus.PENDING,
          portal_enabled: true,
          primary_arrival_trip: {
            id: `trip-${guestId}`,
            guest_id: guestId,
            direction: 0 as any,
            travel_date: arrivalDate,
            scheduled_time_text: arrivalTime,
            mode,
            origin_city: originCity,
            drive_arrangement: 2 as any,
            pax_travelling: pax,
            self_reported: false,
            is_confirmed: false,
          },
          rsvps: [],
          members: [],
        };
      });

      guestsStore = [...newGuests, ...guestsStore];
      return { imported: newGuests.length, errors: [] };
    });
  },

  async sendWhatsAppReminder(eventId: string, guestId: string, purpose: NotificationPurpose = NotificationPurpose.RSVP_REMINDER): Promise<NotificationMessage> {
    return safeFetch(`/api/v1/admin/events/${eventId}/guests/${guestId}/remind`, {
      method: 'POST',
      body: JSON.stringify({ purpose }),
    }, () => {
      const guest = guestsStore.find(g => g.id === guestId);
      const newNotif: NotificationMessage = {
        id: `notif-${Date.now()}`,
        guest_id: guestId,
        guest_name: guest?.full_name || 'Guest',
        to_phone: guest?.phone || '+919999999999',
        channel: NotificationChannel.WHATSAPP,
        purpose,
        status: MessageStatus.DELIVERED,
        template_name: purpose === NotificationPurpose.RSVP_REMINDER ? 'rsvp_reminder_cadence_v1' : 'travel_details_request_v1',
        rendered_body: `Namaste ${guest?.full_name}! Friendly reminder regarding Aarav & Ananya’s wedding celebrations. Please confirm your details: https://shaadivivah.app/portal/home`,
        created_at: new Date().toISOString(),
        sent_at: new Date().toISOString(),
        delivered_at: new Date().toISOString(),
      };
      notificationsStore.unshift(newNotif);
      return newNotif;
    });
  },

  // -------------------------------------------------------------------------
  // Travel Ops Board
  // -------------------------------------------------------------------------
  async getTravelPickups(eventId: string, dateFilter = 'all'): Promise<Pickup[]> {
    return safeFetch(`/api/v1/admin/events/${eventId}/travel/pickups?date=${dateFilter}`, {}, () => {
      if (dateFilter === 'today') {
        return pickupsStore.filter(p => p.travel_date === '2026-08-22');
      } else if (dateFilter === 'tomorrow') {
        return pickupsStore.filter(p => p.travel_date === '2026-08-23');
      }
      return pickupsStore;
    });
  },

  async togglePickupSopItem(
    eventId: string,
    pickupId: string,
    sopCode: string,
    checked: boolean,
    staffName = 'Coordinator'
  ): Promise<Pickup> {
    return safeFetch(`/api/v1/admin/events/${eventId}/travel/pickups/${pickupId}/sop/${sopCode}`, {
      method: 'POST',
      body: JSON.stringify({ is_checked: checked, staff_name: staffName }),
    }, () => {
      const pickup = pickupsStore.find(p => p.id === pickupId);
      if (!pickup) throw new Error('Pickup not found');
      const item = pickup.sop_checklist.find(i => i.code === sopCode);
      if (item) {
        item.is_checked = checked;
        item.checked_at = checked ? new Date().toISOString() : null;
        item.checked_by_staff_name = checked ? staffName : null;
      }
      // Auto advance status based on checklist
      const checkedCount = pickup.sop_checklist.filter(i => i.is_checked).length;
      if (checkedCount >= 6 && pickup.status !== PickupStatus.DROPPED) {
        pickup.status = PickupStatus.GUEST_MET;
      } else if (checkedCount >= 1 && pickup.status === PickupStatus.UNASSIGNED) {
        pickup.status = PickupStatus.EN_ROUTE;
      }
      return { ...pickup };
    });
  },

  async updatePickupStatus(eventId: string, pickupId: string, status: PickupStatus): Promise<Pickup> {
    return safeFetch(`/api/v1/admin/events/${eventId}/travel/pickups/${pickupId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }, () => {
      const pickup = pickupsStore.find(p => p.id === pickupId);
      if (!pickup) throw new Error('Pickup not found');
      pickup.status = status;
      return { ...pickup };
    });
  },

  // -------------------------------------------------------------------------
  // Room Allocation Grid
  // -------------------------------------------------------------------------
  async getRoomAllocations(eventId: string): Promise<{ venues: Venue[]; allocations: RoomAllocation[]; unassignedGuests: Guest[] }> {
    return safeFetch(`/api/v1/admin/events/${eventId}/rooms`, {}, () => {
      const assignedGuestIds = new Set(roomAllocationsStore.map(a => a.guest_id).filter(Boolean));
      const unassigned = guestsStore.filter(g => g.needs_accommodation && !assignedGuestIds.has(g.id));

      return {
        venues: MOCK_VENUES,
        allocations: roomAllocationsStore,
        unassignedGuests: unassigned,
      };
    });
  },

  async assignRoomToGuest(
    eventId: string,
    roomId: string,
    roomNumber: string,
    venueName: string,
    guestId: string
  ): Promise<RoomAllocation> {
    return safeFetch(`/api/v1/admin/events/${eventId}/rooms/assign`, {
      method: 'POST',
      body: JSON.stringify({ room_id: roomId, guest_id: guestId }),
    }, () => {
      const guest = guestsStore.find(g => g.id === guestId);
      let alloc = roomAllocationsStore.find(a => a.room_id === roomId);
      if (alloc) {
        alloc.guest_id = guestId;
        alloc.guest_name = guest?.full_name;
        alloc.guest_pax = guest?.pax;
        alloc.guest_phone = guest?.phone;
        alloc.is_vip = guest?.is_vip;
        alloc.status = RoomAllocationStatus.ASSIGNED;
      } else {
        alloc = {
          id: `alloc-${Date.now()}`,
          event_id: eventId,
          event_venue_id: 'ven-01',
          venue_name: venueName,
          room_id: roomId,
          room_number: roomNumber,
          guest_id: guestId,
          guest_name: guest?.full_name,
          guest_pax: guest?.pax,
          guest_phone: guest?.phone,
          is_vip: guest?.is_vip,
          status: RoomAllocationStatus.ASSIGNED,
          occupancy: guest?.pax || 2,
          extra_bed_count: 0,
        };
        roomAllocationsStore.push(alloc);
      }
      if (guest) {
        guest.assigned_room_number = roomNumber;
        guest.assigned_hotel_name = venueName;
      }
      return alloc;
    });
  },

  // -------------------------------------------------------------------------
  // Notifications Log & WhatsApp Automation
  // -------------------------------------------------------------------------
  getDirectWhatsAppUrl(phone: string, message: string): string {
    const digits = phone.replace(/\D/g, '');
    const formatted = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
  },

  async getNotifications(eventId: string, search = ''): Promise<NotificationMessage[]> {
    return safeFetch(`/api/v1/admin/events/${eventId}/notifications`, {}, () => {
      if (!search) return notificationsStore;
      const q = search.toLowerCase();
      return notificationsStore.filter(
        n =>
          (n.guest_name && n.guest_name.toLowerCase().includes(q)) ||
          (n.to_phone && n.to_phone.includes(q)) ||
          (n.template_name && n.template_name.toLowerCase().includes(q))
      );
    });
  },

  async triggerBulkRsvpReminders(eventId: string, onlyPending = true): Promise<{ total_targeted: number; dispatched_count: number; messages: any[] }> {
    return safeFetch(`/api/v1/admin/events/${eventId}/whatsapp/trigger-rsvp-reminders?only_pending=${onlyPending}`, {
      method: 'POST',
    }, () => {
      const pendingGuests = guestsStore.filter(g => g.overall_rsvp_status === RsvpStatus.PENDING);
      const messages = pendingGuests.map(g => {
        const body = `Namaste ${g.full_name} ji! Kindly confirm your attendance for the wedding celebrations: https://shaadivivah.app/portal/home`;
        const notif: NotificationMessage = {
          id: `notif-${Date.now()}-${g.id}`,
          guest_id: g.id,
          guest_name: g.full_name,
          to_phone: g.phone,
          channel: NotificationChannel.WHATSAPP,
          purpose: NotificationPurpose.RSVP_REMINDER,
          status: MessageStatus.DELIVERED,
          template_name: 'wedding_rsvp_invitation_v2',
          rendered_body: body,
          created_at: new Date().toISOString(),
        };
        notificationsStore.unshift(notif);
        return {
          message_id: notif.id,
          recipient: g.full_name,
          phone: g.phone,
          status: 'delivered',
          direct_whatsapp_url: `https://wa.me/${g.phone.replace(/\D/g, '')}?text=${encodeURIComponent(body)}`,
        };
      });
      return { total_targeted: pendingGuests.length, dispatched_count: messages.length, messages };
    });
  },

  async triggerRoomAlertWhatsApp(eventId: string, guestId: string): Promise<any> {
    return safeFetch(`/api/v1/admin/events/${eventId}/whatsapp/trigger-room-alert/${guestId}`, {
      method: 'POST',
    }, () => ({
      status: 'delivered',
      action: 'room_allocation_sent',
    }));
  },

  async triggerPickupAlertWhatsApp(eventId: string, guestId: string): Promise<any> {
    return safeFetch(`/api/v1/admin/events/${eventId}/whatsapp/trigger-pickup-alert/${guestId}`, {
      method: 'POST',
    }, () => ({
      status: 'delivered',
      action: 'pickup_alert_sent',
    }));
  },

  async simulateGuestWhatsAppReply(eventId: string, phone: string, text: string): Promise<any> {
    return safeFetch(`/api/v1/admin/events/${eventId}/whatsapp/simulate-guest-reply`, {
      method: 'POST',
      body: JSON.stringify({ from_phone: phone, text }),
    }, () => {
      const guest = guestsStore.find(g => g.phone.includes(phone.slice(-6))) || guestsStore[0];
      const isAttending = /YES|HAAN|CONFIRM|COMING/i.test(text);
      if (isAttending) {
        guest.overall_rsvp_status = RsvpStatus.ATTENDING;
        guest.rsvp_responded_at = new Date().toISOString();
      }
      return {
        status: 'processed',
        action: isAttending ? 'rsvp_auto_confirmed' : 'rsvp_auto_declined',
        guest_name: guest.full_name,
        new_rsvp_status: guest.overall_rsvp_status,
      };
    });
  },

  // -------------------------------------------------------------------------
  // Guest Portal (Hard-isolated, ZERO vendor/payment queries)
  // -------------------------------------------------------------------------
  async getGuestPortalOverview(guestId = 'gst-001'): Promise<GuestPortalOverview> {
    return safeFetch(`/api/v1/portal/overview`, {}, () => {
      const event = eventsStore[0];
      const guest = guestsStore.find(g => g.id === guestId) || guestsStore[0];

      return {
        event: {
          id: event.id,
          name: event.name,
          code: event.code,
          bride_name: event.bride_name,
          groom_name: event.groom_name,
          hashtag: event.hashtag,
          start_date: event.start_date,
          end_date: event.end_date,
          primary_city: event.primary_city,
          welcome_message: event.welcome_message,
          hospitality_contact_phone: event.hospitality_contact_phone,
        },
        functions: event.functions,
        guest: {
          id: guest.id,
          full_name: guest.full_name,
          phone: guest.phone,
          pax: guest.pax,
          elders_count: guest.elders_count,
          children_count: guest.children_count,
          side: guest.side,
        },
      };
    });
  },

  async getGuestTravelDetails(guestId = 'gst-001'): Promise<GuestTravelSubmission | null> {
    return safeFetch(`/api/v1/portal/travel`, {}, () => {
      const guest = guestsStore.find(g => g.id === guestId) || guestsStore[0];
      const trip = guest.primary_arrival_trip;
      if (!trip) return null;
      return {
        arrival_date: trip.travel_date || '2026-08-22',
        arrival_time: trip.scheduled_time_text || '09:45 AM',
        mode: trip.mode || TransportMode.FLIGHT,
        origin_city: trip.origin_city || 'New Delhi',
        carrier: trip.carrier || 'Air India',
        service_number: trip.service_number || 'AI-491',
        terminal: trip.terminal || 'Terminal 2',
        pnr: trip.pnr || 'AI893KL',
        drive_arrangement: trip.drive_arrangement || 2 as any,
        pax_travelling: trip.pax_travelling || guest.pax,
        elders_count: guest.elders_count,
        children_count: guest.children_count,
        luggage_details: trip.luggage_details || guest.luggage_details || '',
        special_requirements: trip.special_requirements || guest.preferences || '',
      };
    });
  },

  async submitGuestTravelDetails(guestId = 'gst-001', data: GuestTravelSubmission): Promise<{ success: boolean }> {
    return safeFetch(`/api/v1/portal/travel`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, () => {
      const guest = guestsStore.find(g => g.id === guestId) || guestsStore[0];
      guest.travel_self_reported_at = new Date().toISOString();
      guest.elders_count = data.elders_count;
      guest.children_count = data.children_count;
      guest.luggage_details = data.luggage_details;
      guest.preferences = data.special_requirements;
      guest.primary_arrival_trip = {
        id: `trip-${guest.id}`,
        guest_id: guest.id,
        direction: 0 as any,
        travel_date: data.arrival_date,
        scheduled_time_text: data.arrival_time,
        mode: data.mode,
        carrier: data.carrier,
        service_number: data.service_number,
        terminal: data.terminal,
        pnr: data.pnr,
        origin_city: data.origin_city,
        drive_arrangement: data.drive_arrangement,
        pax_travelling: data.pax_travelling,
        luggage_details: data.luggage_details,
        special_requirements: data.special_requirements,
        self_reported: true,
        is_confirmed: true,
      };
      return { success: true };
    });
  },

  async submitGuestRsvp(guestId = 'gst-001', data: GuestRsvpSubmission): Promise<{ success: boolean }> {
    return safeFetch(`/api/v1/portal/rsvp`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }, () => {
      const guest = guestsStore.find(g => g.id === guestId) || guestsStore[0];
      guest.overall_rsvp_status = RsvpStatus.ATTENDING;
      guest.rsvp_responded_at = new Date().toISOString();
      guest.rsvp_source = 'portal';
      guest.dietary_preference = data.dietary_preference || guest.dietary_preference;
      guest.rsvps = data.function_rsvps.map((fr, idx) => ({
        id: `rsvp-${guestId}-${idx}`,
        guest_id: guestId,
        function_id: fr.function_id,
        status: fr.status,
        confirmed_pax: fr.confirmed_pax || guest.pax,
        responded_at: new Date().toISOString(),
        source: 'portal',
        note: fr.note,
      }));
      return { success: true };
    });
  },

  async getGuestRoomDetails(guestId = 'gst-001'): Promise<GuestRoomView> {
    return safeFetch(`/api/v1/portal/room`, {}, () => {
      const guest = guestsStore.find(g => g.id === guestId) || guestsStore[0];
      const alloc = roomAllocationsStore.find(a => a.guest_id === guest.id);
      if (alloc && alloc.status === RoomAllocationStatus.ASSIGNED) {
        return {
          is_assigned: true,
          hotel_name: alloc.venue_name,
          room_number: alloc.room_number || undefined,
          room_type: alloc.room_type || undefined,
          floor: alloc.floor || undefined,
          check_in_date: alloc.check_in_date || '2026-08-22',
          check_out_date: alloc.check_out_date || '2026-08-26',
          hospitality_phone: '+91 98290 12345',
        };
      }
      return {
        is_assigned: false,
        hospitality_phone: '+91 98290 12345',
      };
    });
  },

  async getGuestDocuments(guestId = 'gst-001'): Promise<GuestDocumentItem[]> {
    return safeFetch(`/api/v1/portal/documents`, {}, () => guestDocsStore);
  },

  async uploadGuestDocument(
    guestId = 'gst-001',
    fileName: string,
    fileType: string,
    fileSizeKb: number,
    purpose: 'guest_id_proof' | 'guest_travel_ticket'
  ): Promise<GuestDocumentItem> {
    return safeFetch(`/api/v1/portal/documents/upload`, {
      method: 'POST',
      body: JSON.stringify({ file_name: fileName, file_type: fileType, purpose }),
    }, () => {
      const item: GuestDocumentItem = {
        id: `doc-${Date.now()}`,
        file_name: fileName,
        file_type: fileType,
        purpose,
        uploaded_at: new Date().toISOString(),
        file_size_kb: fileSizeKb,
      };
      guestDocsStore.push(item);
      return item;
    });
  },

  // -------------------------------------------------------------------------
  // Departments & Staff Rosters (v3)
  // -------------------------------------------------------------------------
  async getDepartments(eventId: string): Promise<Department[]> {
    return safeFetch(`/api/v1/admin/events/${eventId}/departments`, {}, () => {
      return [...departmentsStore];
    });
  },

  async assignStaffToDepartment(
    eventId: string,
    departmentId: string,
    member: { name: string; role: string; phone: string; email: string; is_lead: boolean }
  ): Promise<Department> {
    return safeFetch(`/api/v1/admin/events/${eventId}/departments/${departmentId}/staff`, {
      method: 'POST',
      body: JSON.stringify(member),
    }, () => {
      const dept = departmentsStore.find(d => d.id === departmentId);
      if (!dept) throw new Error('Department not found');
      const initials = member.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      const newMember: DepartmentMember = {
        id: `m-${Date.now()}`,
        name: member.name,
        role: member.role,
        phone: member.phone,
        email: member.email,
        is_lead: member.is_lead,
        avatar_initials: initials,
        open_tasks_count: 0,
        tasks_assigned: [],
      };
      dept.members.push(newMember);
      dept.members_count = dept.members.length;
      return { ...dept };
    });
  },

  // -------------------------------------------------------------------------
  // Broadcasts & WhatsApp Funnel (v3)
  // -------------------------------------------------------------------------
  async getBroadcasts(eventId: string): Promise<BroadcastFunnel[]> {
    return safeFetch(`/api/v1/admin/events/${eventId}/broadcasts`, {}, () => {
      return [...broadcastsStore];
    });
  },

  async triggerBroadcastReminder(eventId: string, broadcastId: string): Promise<{ dispatched_count: number }> {
    return safeFetch(`/api/v1/admin/events/${eventId}/broadcasts/${broadcastId}/remind`, {
      method: 'POST',
    }, () => {
      const bc = broadcastsStore.find(b => b.id === broadcastId);
      const count = bc ? bc.non_responders.length : 15;
      return { dispatched_count: count };
    });
  },
};

// ---------------------------------------------------------------------------
// Excel Helpers for Round-trip Spreadsheet import & export
// ---------------------------------------------------------------------------

export function exportGuestsToExcel(guests: Guest[], filename = 'Wedding_Guest_Master_List.xlsx') {
  const data = guests.map(g => ({
    'Guest Name': g.full_name,
    'Pax': g.pax,
    'Contact No.': g.phone,
    'Elders in group': g.elders_count,
    'Children in group': g.children_count,
    'Date of Arrival': g.primary_arrival_trip?.travel_date || '',
    'Arrival Time': g.primary_arrival_trip?.scheduled_time_text || '',
    'Mode of Transport': g.primary_arrival_trip?.mode || '',
    'Travelling From': g.primary_arrival_trip?.origin_city || g.city || '',
    'Self-drive / Chauffeur': g.primary_arrival_trip?.drive_arrangement || 'company_pickup',
    'Side': g.side || 'Groom Side',
    'VIP Flag': g.is_vip ? 'YES' : 'NO',
    'RSVP Status': g.overall_rsvp_status,
    'Room Allocated': g.assigned_room_number ? `${g.assigned_room_number} (${g.assigned_hotel_name})` : 'Unassigned',
    'Preferences': g.preferences || '',
    'Luggage details': g.luggage_details || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Guest Master');
  XLSX.writeFile(workbook, filename);
}

export async function parseExcelFile(file: File): Promise<{ headers: string[]; rows: Array<Record<string, any>> }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json: Array<Record<string, any>> = XLSX.utils.sheet_to_json(worksheet, {
          raw: false,
          defval: '',
        });

        if (json.length === 0) {
          resolve({ headers: [], rows: [] });
          return;
        }

        const headers = Object.keys(json[0]);
        resolve({ headers, rows: json });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
