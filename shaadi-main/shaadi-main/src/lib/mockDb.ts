/**
 * In-memory Mock Data Store for ShadiVyaha
 * Zero database dependency — runs cleanly on Vercel, Netlify, edge runtimes, or client.
 */

import { ROLES, ROLE_MAP, resolveDashboardProfile } from './rbac/roles'
import { PERMISSIONS } from './rbac/permissions'
import type { AuthContextData, DashboardProfile, WeddingMembership } from './rbac/types'

export interface MockUser {
  id: string
  name: string
  email: string
  phone: string | null
  status: string
}

export interface MockWedding {
  id: string
  name: string
  slug: string
  city: string
  date: string
  status: string
  code?: string
  bride_name?: string
  groom_name?: string
  hashtag?: string
  start_date?: string
  end_date?: string
  primary_city?: string
  expected_guest_count?: number
  hospitality_contact_phone?: string
  groom_family?: {
    family_name: string
    parents: string
    origin: string
    desk_lead: string
    desk_phone: string
    note: string
  }
  bride_family?: {
    family_name: string
    parents: string
    origin: string
    desk_lead: string
    desk_phone: string
    note: string
  }
  venues?: Array<{
    name: string
    role: string
    city: string
    address: string
    allotted_rooms: number
    notes: string
  }>
  functions?: Array<{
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
    guest_scope?: string
  }>
  invitee_breakdown?: Array<{
    id: string
    label: string
    total: number
    confirmed: number
    dot_color: string
    text_color: string
  }>
}

export interface MockGuest {
  id: string
  weddingId: string
  userId?: string | null
  name: string
  phone: string
  email: string | null
  city: string | null
  category: string
  rsvpStatus: string
  arrivalMode: string | null
  arrivalAt?: string | null
  departureAt?: string | null
  notes?: string | null
  govtIdType?: string | null
  govtIdNumber?: string | null
  room?: { block: string; number: string; roomType: string; status?: string } | null
}

export interface MockTask {
  id: string
  weddingId: string
  departmentId: string | null
  title: string
  status: string
  priority: string
  assignedToUserId?: string | null
  department?: { type: string; name: string } | null
}

export interface MockPickup {
  id: string
  weddingId: string
  guestId: string
  vehicleId: string | null
  pickupAt: string | null
  location: string
  direction: string
  status: string
  assignedToUserId: string | null
  guest: { id: string; name: string; phone: string; city: string | null }
  vehicle: { label: string; driverName: string; driverPhone: string } | null
}

export interface MockRoom {
  id: string
  weddingId: string
  block: string
  number: string
  roomType: string
  status: string
  guestId: string | null
  guest: { id: string; name: string; category: string; rsvpStatus: string } | null
}

export interface MockBroadcast {
  id: string
  weddingId: string
  title: string
  body: string
  audience: string
  sentAt: string
}

export interface MockMinute {
  id: string
  weddingId: string
  meetingTitle: string
  decisions: string
  decidedBy: string
  createdAt: string
}

export interface MockShowflow {
  id: string
  weddingId: string
  ceremony: string
  cue: string
  startTime: string
  durationMin: number
  status: string
}

export interface MockAudit {
  id: string
  actorId: string | null
  action: string
  resource: string
  resourceId: string | null
  weddingId: string | null
  departmentId?: string | null
  ip: string | null
  oldValue: string | null
  newValue: string | null
  createdAt: string
  actor: { name: string; email: string } | null
}

// ------------------- INITIAL DATA -------------------

const WEDDING_A: MockWedding = {
  id: '66666666-6666-6666-6666-666666666666',
  name: 'The Royal Jaipur & Udaipur Celebration: Aarav & Ananya',
  slug: 'sharma-2026',
  code: 'AARAV-ANANYA-2026',
  city: 'Udaipur, Rajasthan',
  date: '2026-12-08T10:00:00Z',
  start_date: '2026-12-08',
  end_date: '2026-12-11',
  primary_city: 'Udaipur, Rajasthan',
  status: 'CONFIRMED',
  bride_name: 'Ananya Verma',
  groom_name: 'Aarav Sharma',
  hashtag: '#AaravKiAnanya2026',
  expected_guest_count: 250,
  hospitality_contact_phone: '+91 98000 00001',
  groom_family: {
    family_name: 'Groom & Sharma Family',
    parents: 'Son of Dr. Rajesh Sharma & Mrs. Sunita Sharma',
    origin: 'Jaipur / Udaipur',
    desk_lead: 'Karan Sharma',
    desk_phone: '+91 98111 22233',
    note: 'The Sharma family warmly welcomes all guests and dignitaries to celebrate this auspicious union in the royal city of lakes.',
  },
  bride_family: {
    family_name: 'Bride & Verma Family',
    parents: 'Daughter of Mr. Suresh Verma & Mrs. Meenakshi Verma',
    origin: 'Delhi / Udaipur',
    desk_lead: 'Pooja Verma',
    desk_phone: '+91 98222 33344',
    note: 'The Verma family invites relatives and friends to bless the couple during the sacred Vedic rituals and festive events.',
  },
  venues: [
    {
      name: 'The Oberoi Udaivilas',
      role: 'Primary Palace',
      city: 'Udaipur',
      address: 'Haridas Ji Ki Magri, Lake Pichola, Udaipur, Rajasthan 313001',
      allotted_rooms: 45,
      notes: 'Main celebrations, Poolside Henna Courtyard & Lake Mandap',
    },
    {
      name: 'Taj Jai Mahal Palace',
      role: 'Secondary Venue',
      city: 'Jaipur',
      address: 'Jacob Road, Civil Lines, Jaipur, Rajasthan 302006',
      allotted_rooms: 20,
      notes: 'Haldi, Welcome Dinner & Royal Mughal Gardens',
    },
    {
      name: 'Airport & Station Transit Kiosks',
      role: 'Transit & Pickups',
      city: 'Udaipur & Jaipur',
      address: 'Maharana Pratap Airport (UDR) T1 & Jaipur Airport (JAI) VIP Lounge Desk',
      allotted_rooms: 0,
      notes: '24/7 Logistics Chauffeur Desk: +91 98000 00004 with live fleet GPS',
    },
  ],
  functions: [
    {
      id: 'fn-1',
      name: 'Mehendi Ceremony & Henna Lounge',
      ceremony_type: 'mehendi',
      function_date: '08 Dec 2026',
      start_time: '14:00',
      end_time: '18:00',
      venue_name: 'Poolside Courtyard, The Oberoi Udaivilas',
      venue_note: 'Traditional henna artists, live Rajasthani folk musicians, fresh chaat counters',
      dress_code: 'Yellows, Greens & Floral Elegance',
      is_guest_visible: true,
      guest_scope: 'Immediate Family & Close Friends (60 Pax)',
    },
    {
      id: 'fn-2',
      name: 'Sangeet & Musical Night',
      ceremony_type: 'sangeet',
      function_date: '08 Dec 2026',
      start_time: '20:00',
      end_time: '01:00',
      venue_name: 'Grand Royal Ballroom',
      venue_note: 'Choreographed family dances, live celebrity band, gourmet dinner & cocktail bar',
      dress_code: 'Indo-Western Glitz & Velvet Glamour',
      is_guest_visible: true,
      guest_scope: 'All Invited Guests & VIPs (250 Pax)',
    },
    {
      id: 'fn-3',
      name: 'Haldi & Phoolon Ki Holi',
      ceremony_type: 'haldi',
      function_date: '09 Dec 2026',
      start_time: '10:00',
      end_time: '13:00',
      venue_name: 'Heritage Lawns, Taj Jai Mahal Palace',
      venue_note: 'Organic turmeric rituals, marigold petal shower & dhol beats',
      dress_code: 'Sunshine Yellows & Pastels',
      is_guest_visible: true,
      guest_scope: 'Both Families & Relatives (120 Pax)',
    },
    {
      id: 'fn-4',
      name: 'Royal Varmala & Vedic Pheras',
      ceremony_type: 'varmala',
      function_date: '09 Dec 2026',
      start_time: '17:30',
      end_time: '21:30',
      venue_name: 'Jagmandir Island Courtyard, Lake Pichola',
      venue_note: 'Royal Baraat boat arrival, hydraulic lotus mandap, live shehnai symphony',
      dress_code: 'Regal Traditional Indian Attire',
      is_guest_visible: true,
      guest_scope: 'All Invited Guests (250 Pax)',
    },
    {
      id: 'fn-5',
      name: 'Grand Royal Gala Reception',
      ceremony_type: 'reception',
      function_date: '10 Dec 2026',
      start_time: '19:30',
      end_time: '23:30',
      venue_name: 'Royal Palace Amphitheatre',
      venue_note: 'Formal sit-down dinner, live orchestral symphony & fireworks over Lake Pichola',
      dress_code: 'Black Tie / Royal Formal Sherwani & Lehengas',
      is_guest_visible: true,
      guest_scope: 'All Guests & Dignitaries (250 Pax)',
    },
  ],
  invitee_breakdown: [
    {
      id: 'groom-side',
      label: "Groom's Side Family & Friends",
      total: 125,
      confirmed: 98,
      dot_color: '#5E3D5C',
      text_color: '#5E3D5C',
    },
    {
      id: 'bride-side',
      label: "Bride's Side Family & Friends",
      total: 105,
      confirmed: 82,
      dot_color: '#D97387',
      text_color: '#D97387',
    },
    {
      id: 'vip-side',
      label: 'VIP Dignitaries & Corporate Guests',
      total: 20,
      confirmed: 18,
      dot_color: '#F59E0B',
      text_color: '#B45309',
    },
  ],
}

const WEDDING_B: MockWedding = {
  id: 'wed-kapoor-2',
  name: 'Kapoor Reception 2026',
  slug: 'kapoor-2026',
  city: 'Udaipur',
  date: new Date('2026-12-29T18:00:00Z').toISOString(),
  status: 'ACTIVE',
}

const globalForMock = globalThis as unknown as Record<string, any>

export const MOCK_WEDDINGS: MockWedding[] = (globalForMock.__MOCK_WEDDINGS ??= [WEDDING_A, WEDDING_B])

export const MOCK_DEPARTMENTS = (globalForMock.__MOCK_DEPARTMENTS ??= [
  { id: 'dept-photo', weddingId: WEDDING_A.id, type: 'PHOTO', name: 'Photo & Camera' },
  { id: 'dept-hosp', weddingId: WEDDING_A.id, type: 'HOSPITALITY', name: 'Hospitality Desk' },
  { id: 'dept-log', weddingId: WEDDING_A.id, type: 'LOGISTICS', name: 'Logistics & Fleet' },
  { id: 'dept-decor', weddingId: WEDDING_A.id, type: 'DECOR', name: 'Decor & Stage' },
  { id: 'dept-cat', weddingId: WEDDING_A.id, type: 'CATERING', name: 'Catering & Banquets' },
  { id: 'dept-ent', weddingId: WEDDING_A.id, type: 'ENTERTAINMENT', name: 'Entertainment & Show' },
])

export const MOCK_USERS: Array<MockUser & { roles: Array<{ roleKey: string; weddingId?: string | null; departmentId?: string | null }> }> = (globalForMock.__MOCK_USERS ??= [
  {
    id: 'u-super',
    name: 'Meera Super',
    email: 'super@shadivyaha.io',
    phone: '+919999000001',
    status: 'ACTIVE',
    roles: [{ roleKey: 'SUPER_ADMIN', weddingId: null }],
  },
  {
    id: 'u-platform',
    name: 'Raj Platform',
    email: 'platform@shadivyaha.io',
    phone: '+919999000002',
    status: 'ACTIVE',
    roles: [{ roleKey: 'PLATFORM_ADMIN', weddingId: null }],
  },
  {
    id: 'u-admin-sharma',
    name: 'Anita Sharma',
    email: 'admin.sharma@shadivyaha.io',
    phone: '+919999000003',
    status: 'ACTIVE',
    roles: [{ roleKey: 'WEDDING_ADMIN', weddingId: WEDDING_A.id }],
  },
  {
    id: 'u-admin-kapoor',
    name: 'Vikram Kapoor',
    email: 'admin.kapoor@shadivyaha.io',
    phone: '+919999000004',
    status: 'ACTIVE',
    roles: [{ roleKey: 'WEDDING_ADMIN', weddingId: WEDDING_B.id }],
  },
  {
    id: 'u-dual',
    name: 'Deepa Dual',
    email: 'dual@shadivyaha.io',
    phone: '+919999000005',
    status: 'ACTIVE',
    roles: [
      { roleKey: 'WEDDING_ADMIN', weddingId: WEDDING_A.id },
      { roleKey: 'TRAVEL_MANAGER', weddingId: WEDDING_A.id },
    ],
  },
  {
    id: 'u-planner',
    name: 'Farah Planner',
    email: 'planner@shadivyaha.io',
    phone: '+919999000006',
    status: 'ACTIVE',
    roles: [{ roleKey: 'PLANNER', weddingId: WEDDING_A.id }],
  },
  {
    id: 'u-photo-head',
    name: 'Arjun Photohead',
    email: 'photo.head@shadivyaha.io',
    phone: '+919999000007',
    status: 'ACTIVE',
    roles: [{ roleKey: 'PHOTO_HEAD', weddingId: WEDDING_A.id, departmentId: 'dept-photo' }],
  },
  {
    id: 'u-photo-staff',
    name: 'Kiran Photostaff',
    email: 'photo.staff@shadivyaha.io',
    phone: '+919999000008',
    status: 'ACTIVE',
    roles: [{ roleKey: 'PHOTO_STAFF', weddingId: WEDDING_A.id, departmentId: 'dept-photo' }],
  },
  {
    id: 'u-travel-mgr',
    name: 'Hari Travelmgr',
    email: 'travel.manager@shadivyaha.io',
    phone: '+919999000009',
    status: 'ACTIVE',
    roles: [{ roleKey: 'TRAVEL_MANAGER', weddingId: WEDDING_A.id }],
  },
  {
    id: 'u-travel-staff',
    name: 'Lata Travelstaff',
    email: 'travel.staff@shadivyaha.io',
    phone: '+919999000010',
    status: 'ACTIVE',
    roles: [{ roleKey: 'TRAVEL_STAFF', weddingId: WEDDING_A.id }],
  },
  {
    id: 'u-guest',
    name: 'Aarav Guest',
    email: 'guest.a@shadivyaha.io',
    phone: '+919800000001',
    status: 'ACTIVE',
    roles: [{ roleKey: 'GUEST', weddingId: WEDDING_A.id }],
  },
  {
    id: 'u-vip',
    name: 'Vivaan VIP',
    email: 'vip.guest@shadivyaha.io',
    phone: '+919800000002',
    status: 'ACTIVE',
    roles: [{ roleKey: 'VIP_GUEST', weddingId: WEDDING_A.id }],
  },
  {
    id: 'u-auditor',
    name: 'Nadia Auditor',
    email: 'auditor@shadivyaha.io',
    phone: '+919999000011',
    status: 'ACTIVE',
    roles: [{ roleKey: 'AUDITOR', weddingId: WEDDING_A.id }],
  },
])

export const MOCK_GUESTS: MockGuest[] = (globalForMock.__MOCK_GUESTS ??= [
  {
    id: 'g-1',
    weddingId: WEDDING_A.id,
    userId: 'u-guest',
    name: 'Aarav Guest',
    phone: '+919800000001',
    email: 'guest.a@shadivyaha.io',
    city: 'Delhi',
    category: 'STANDARD',
    rsvpStatus: 'CONFIRMED',
    arrivalMode: 'FLIGHT',
    arrivalAt: '2026-12-07T14:30:00Z',
    departureAt: '2026-12-10T11:00:00Z',
    govtIdType: 'AADHAAR',
    govtIdNumber: 'XXXX-XXXX-4321',
    room: { block: 'Palace Wing', number: '101', roomType: 'DELUXE', status: 'OCCUPIED' },
  },
  {
    id: 'g-2',
    weddingId: WEDDING_A.id,
    userId: 'u-vip',
    name: 'Vivaan VIP',
    phone: '+919800000002',
    email: 'vip.guest@shadivyaha.io',
    city: 'Mumbai',
    category: 'VIP',
    rsvpStatus: 'CONFIRMED',
    arrivalMode: 'FLIGHT',
    arrivalAt: '2026-12-07T14:30:00Z',
    departureAt: '2026-12-10T11:00:00Z',
    govtIdType: 'PASSPORT',
    govtIdNumber: 'P1234567',
    room: { block: 'Palace Wing', number: '102', roomType: 'DELUXE', status: 'OCCUPIED' },
  },
  {
    id: 'g-3',
    weddingId: WEDDING_A.id,
    name: 'Tanvi Mehta',
    phone: '+919800000003',
    email: 'tanvi@example.com',
    city: 'Bengaluru',
    category: 'FAMILY',
    rsvpStatus: 'CONFIRMED',
    arrivalMode: 'TRAIN',
    room: { block: 'Garden Wing', number: '201', roomType: 'SUITE', status: 'OCCUPIED' },
  },
  {
    id: 'g-4',
    weddingId: WEDDING_A.id,
    name: 'Rohan Gupta',
    phone: '+919800000004',
    email: 'rohan@example.com',
    city: 'Ahmedabad',
    category: 'STANDARD',
    rsvpStatus: 'PENDING',
    arrivalMode: 'TRAIN',
    notes: 'Wheelchair assistance requested at Jaipur station',
  },
  {
    id: 'g-5',
    weddingId: WEDDING_A.id,
    name: 'Kabir Singh',
    phone: '+919800000006',
    email: 'kabir@example.com',
    city: 'Chandigarh',
    category: 'VIP',
    rsvpStatus: 'CONFIRMED',
    arrivalMode: 'CAR',
    room: { block: 'Lake Wing', number: '302', roomType: 'SUITE', status: 'OCCUPIED' },
  },
  {
    id: 'g-6',
    weddingId: WEDDING_A.id,
    name: 'Sara Khan',
    phone: '+919800000009',
    email: 'sara@example.com',
    city: 'Lucknow',
    category: 'FAMILY',
    rsvpStatus: 'PENDING',
    arrivalMode: 'FLIGHT',
  },
  {
    id: 'g-7',
    weddingId: WEDDING_A.id,
    name: 'Dev Patel',
    phone: '+919800000008',
    email: 'dev@example.com',
    city: 'Surat',
    category: 'STANDARD',
    rsvpStatus: 'CONFIRMED',
    arrivalMode: 'TRAIN',
  },
])

export const MOCK_ROOMS: MockRoom[] = (globalForMock.__MOCK_ROOMS ??= [
  { id: 'rm-1', weddingId: WEDDING_A.id, block: 'Palace Wing', number: '101', roomType: 'DELUXE', status: 'OCCUPIED', guestId: 'g-1', guest: { id: 'g-1', name: 'Aarav Guest', category: 'STANDARD', rsvpStatus: 'CONFIRMED' } },
  { id: 'rm-2', weddingId: WEDDING_A.id, block: 'Palace Wing', number: '102', roomType: 'DELUXE', status: 'OCCUPIED', guestId: 'g-2', guest: { id: 'g-2', name: 'Vivaan VIP', category: 'VIP', rsvpStatus: 'CONFIRMED' } },
  { id: 'rm-3', weddingId: WEDDING_A.id, block: 'Palace Wing', number: '103', roomType: 'DELUXE', status: 'READY', guestId: null, guest: null },
  { id: 'rm-4', weddingId: WEDDING_A.id, block: 'Garden Wing', number: '201', roomType: 'SUITE', status: 'OCCUPIED', guestId: 'g-3', guest: { id: 'g-3', name: 'Tanvi Mehta', category: 'FAMILY', rsvpStatus: 'CONFIRMED' } },
  { id: 'rm-5', weddingId: WEDDING_A.id, block: 'Garden Wing', number: '202', roomType: 'SUITE', status: 'READY', guestId: null, guest: null },
  { id: 'rm-6', weddingId: WEDDING_A.id, block: 'Garden Wing', number: '203', roomType: 'VILLA', status: 'READY', guestId: null, guest: null },
  { id: 'rm-7', weddingId: WEDDING_A.id, block: 'Lake Wing', number: '301', roomType: 'VILLA', status: 'CHECKOUT', guestId: null, guest: null },
  { id: 'rm-8', weddingId: WEDDING_A.id, block: 'Lake Wing', number: '302', roomType: 'SUITE', status: 'OCCUPIED', guestId: 'g-5', guest: { id: 'g-5', name: 'Kabir Singh', category: 'VIP', rsvpStatus: 'CONFIRMED' } },
  { id: 'rm-9', weddingId: WEDDING_A.id, block: 'Lake Wing', number: '303', roomType: 'DELUXE', status: 'READY', guestId: null, guest: null },
  { id: 'rm-10', weddingId: WEDDING_A.id, block: 'Lake Wing', number: '304', roomType: 'DELUXE', status: 'READY', guestId: null, guest: null },
]
)

export const MOCK_TASKS: MockTask[] = (globalForMock.__MOCK_TASKS ??= [
  { id: 't-1', weddingId: WEDDING_A.id, departmentId: 'dept-photo', title: 'Mehendi stage pre-light check', status: 'IN_PROGRESS', priority: 'HIGH', department: { type: 'PHOTO', name: 'Photo & Camera' } },
  { id: 't-2', weddingId: WEDDING_A.id, departmentId: 'dept-photo', title: 'Couple portrait shot list signoff', status: 'OPEN', priority: 'NORMAL', department: { type: 'PHOTO', name: 'Photo & Camera' } },
  { id: 't-3', weddingId: WEDDING_A.id, departmentId: 'dept-hosp', title: 'Welcome hamper assembly (40 units)', status: 'IN_PROGRESS', priority: 'HIGH', department: { type: 'HOSPITALITY', name: 'Hospitality Desk' } },
  { id: 't-4', weddingId: WEDDING_A.id, departmentId: 'dept-log', title: 'Airport pickup batch 1 dispatch', status: 'DONE', priority: 'URGENT', department: { type: 'LOGISTICS', name: 'Logistics & Fleet' } },
  { id: 't-5', weddingId: WEDDING_A.id, departmentId: 'dept-decor', title: 'Mandap floral canopy install', status: 'IN_PROGRESS', priority: 'URGENT', department: { type: 'DECOR', name: 'Decor & Stage' } },
  { id: 't-6', weddingId: WEDDING_A.id, departmentId: 'dept-decor', title: 'Sangeet LED wall rigging', status: 'BLOCKED', priority: 'HIGH', department: { type: 'DECOR', name: 'Decor & Stage' } },
  { id: 't-7', weddingId: WEDDING_A.id, departmentId: 'dept-cat', title: 'Jain menu verification — banquet 2', status: 'OPEN', priority: 'HIGH', department: { type: 'CATERING', name: 'Catering & Banquets' } },
  { id: 't-8', weddingId: WEDDING_A.id, departmentId: 'dept-ent', title: 'Sangeet soundcheck with artists', status: 'OPEN', priority: 'HIGH', department: { type: 'ENTERTAINMENT', name: 'Entertainment & Show' } },
]
)

export const MOCK_VEHICLES = (globalForMock.__MOCK_VEHICLES ??= [
  { id: 'v-1', weddingId: WEDDING_A.id, label: 'INNOVA-01', driverName: 'Bhagat Singh', driverPhone: '+919811100001', capacity: 6, status: 'ON_TRIP' },
  { id: 'v-2', weddingId: WEDDING_A.id, label: 'INNOVA-02', driverName: 'Mohan Lal', driverPhone: '+919811100002', capacity: 6, status: 'AVAILABLE' },
  { id: 'v-3', weddingId: WEDDING_A.id, label: 'TEMPO-TRAVELLER-01', driverName: 'Karan Das', driverPhone: '+919811100003', capacity: 12, status: 'AVAILABLE' },
  { id: 'v-4', weddingId: WEDDING_A.id, label: 'MERCEDES-E-01', driverName: 'Faizal Khan', driverPhone: '+919811100004', capacity: 4, status: 'ON_TRIP' },
]
)

export const MOCK_PICKUPS: MockPickup[] = (globalForMock.__MOCK_PICKUPS ??= [
  {
    id: 'p-1',
    weddingId: WEDDING_A.id,
    guestId: 'g-1',
    vehicleId: 'v-1',
    pickupAt: '2026-12-07T14:00:00Z',
    location: 'Jaipur Airport T2',
    direction: 'ARRIVAL',
    status: 'COMPLETED',
    assignedToUserId: 'u-travel-staff',
    guest: { id: 'g-1', name: 'Aarav Guest', phone: '+919800000001', city: 'Delhi' },
    vehicle: { label: 'INNOVA-01', driverName: 'Bhagat Singh', driverPhone: '+919811100001' },
  },
  {
    id: 'p-2',
    weddingId: WEDDING_A.id,
    guestId: 'g-2',
    vehicleId: 'v-4',
    pickupAt: '2026-12-08T09:30:00Z',
    location: 'Jaipur Airport T1',
    direction: 'ARRIVAL',
    status: 'ASSIGNED',
    assignedToUserId: null,
    guest: { id: 'g-2', name: 'Vivaan VIP', phone: '+919800000002', city: 'Mumbai' },
    vehicle: { label: 'MERCEDES-E-01', driverName: 'Faizal Khan', driverPhone: '+919811100004' },
  },
  {
    id: 'p-3',
    weddingId: WEDDING_A.id,
    guestId: 'g-3',
    vehicleId: 'v-2',
    pickupAt: '2026-12-08T11:15:00Z',
    location: 'Jaipur Junction (Station)',
    direction: 'ARRIVAL',
    status: 'EN_ROUTE',
    assignedToUserId: 'u-travel-staff',
    guest: { id: 'g-3', name: 'Tanvi Mehta', phone: '+919800000003', city: 'Bengaluru' },
    vehicle: { label: 'INNOVA-02', driverName: 'Mohan Lal', driverPhone: '+919811100002' },
  },
  {
    id: 'p-4',
    weddingId: WEDDING_A.id,
    guestId: 'g-4',
    vehicleId: null,
    pickupAt: '2026-12-08T16:40:00Z',
    location: 'Jaipur Junction (Station)',
    direction: 'ARRIVAL',
    status: 'PENDING',
    assignedToUserId: null,
    guest: { id: 'g-4', name: 'Rohan Gupta', phone: '+919800000004', city: 'Ahmedabad' },
    vehicle: null,
  },
])

export const MOCK_BROADCASTS: MockBroadcast[] = (globalForMock.__MOCK_BROADCASTS ??= [
  {
    id: 'b-1',
    weddingId: WEDDING_A.id,
    title: 'Welcome to Jaipur!',
    body: 'Palace gates open at 4 PM. Your room keys await at the hospitality desk.',
    audience: 'ALL_GUESTS',
    sentAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'b-2',
    weddingId: WEDDING_A.id,
    title: 'Sangeet dress code',
    body: 'Golden hour glam — jewel tones only. Doors close at 7:30 PM sharp.',
    audience: 'ALL_GUESTS',
    sentAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 'b-3',
    weddingId: WEDDING_A.id,
    title: 'VIP darshan slot',
    body: 'Your private mandap darshan is confirmed for 9:15 PM.',
    audience: 'VIP',
    sentAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
])

export const MOCK_MINUTES: MockMinute[] = (globalForMock.__MOCK_MINUTES ??= [
  {
    id: 'm-1',
    weddingId: WEDDING_A.id,
    meetingTitle: 'Vendor Alignment & Stage Rigging',
    decisions: 'Mandap floral install moves to Dec 7 morning; decor team gets extra 4 hours; stage pyro cues approved with cold-spark units.',
    decidedBy: 'Anita Sharma',
    createdAt: new Date('2026-12-05T10:00:00Z').toISOString(),
  },
  {
    id: 'm-2',
    weddingId: WEDDING_A.id,
    meetingTitle: 'Airport Shuttle & Guest Mobility Review',
    decisions: 'Wheelchair assistance confirmed for Terminal 3 arrivals; 4 Innova Crystas allocated on dedicated VIP circuit.',
    decidedBy: 'Rajesh Verma',
    createdAt: new Date('2026-12-06T11:00:00Z').toISOString(),
  },
  {
    id: 'm-3',
    weddingId: WEDDING_A.id,
    meetingTitle: 'Banquets & Satvik / Jain Prep Protocol',
    decisions: 'Separate sattvic kitchen prep area verified with Executive Chef; late-night chaat & coffee bar approved till 2:30 AM.',
    decidedBy: 'Sunita Kapoor',
    createdAt: new Date('2026-12-06T16:30:00Z').toISOString(),
  },
  {
    id: 'm-4',
    weddingId: WEDDING_A.id,
    meetingTitle: 'Sangeet Sound Curfew & Artist Rundown',
    decisions: 'Outdoor sound drops to 65dB at 11:00 PM per city bylaws; afterparty shifts to Palace Ballroom with celebrity DJ set.',
    decidedBy: 'Vikram Malhotra',
    createdAt: new Date('2026-12-07T09:15:00Z').toISOString(),
  },
])

export const MOCK_SHOWFLOW: MockShowflow[] = (globalForMock.__MOCK_SHOWFLOW ??= [
  { id: 'sf-1', weddingId: WEDDING_A.id, ceremony: 'Haldi', cue: 'Ubtan ceremony & floral holi on North Lawn', startTime: '2026-12-08T10:00:00Z', durationMin: 90, status: 'DONE' },
  { id: 'sf-2', weddingId: WEDDING_A.id, ceremony: 'Mehendi', cue: 'Marigold courtyard gates open; Rajasthani folk dhol troupe welcome', startTime: '2026-12-08T15:00:00Z', durationMin: 120, status: 'DONE' },
  { id: 'sf-3', weddingId: WEDDING_A.id, ceremony: 'Sangeet', cue: 'Grand couple entrance with cold spark fountains; family flashmob', startTime: '2026-12-08T19:30:00Z', durationMin: 90, status: 'IN_PROGRESS' },
  { id: 'sf-4', weddingId: WEDDING_A.id, ceremony: 'Sangeet', cue: 'Celebrity DJ live set & signature cocktail flair show', startTime: '2026-12-08T21:30:00Z', durationMin: 120, status: 'PLANNED' },
  { id: 'sf-5', weddingId: WEDDING_A.id, ceremony: 'Baraat', cue: 'Vintage car groom procession with dhol & brass band to Palace Gates', startTime: '2026-12-09T16:30:00Z', durationMin: 75, status: 'PLANNED' },
  { id: 'sf-6', weddingId: WEDDING_A.id, ceremony: 'Varmala', cue: 'Hydraulic bridge elevation with synchronized rose-petal rain', startTime: '2026-12-09T18:00:00Z', durationMin: 45, status: 'PLANNED' },
  { id: 'sf-7', weddingId: WEDDING_A.id, ceremony: 'Pheras', cue: 'Lagan Mandap Vedic rituals with classical shehnai & sacred agni', startTime: '2026-12-09T19:30:00Z', durationMin: 120, status: 'PLANNED' },
  { id: 'sf-8', weddingId: WEDDING_A.id, ceremony: 'Reception', cue: 'Palace Ballroom royal banquet, formal family toasts & cake cutting', startTime: '2026-12-10T19:00:00Z', durationMin: 180, status: 'PLANNED' },
]
)

export const MOCK_AUDITS: MockAudit[] = (globalForMock.__MOCK_AUDITS ??= [
  {
    id: 'aud-1',
    actorId: 'u-super',
    action: 'LOGIN',
    resource: 'auth',
    resourceId: null,
    weddingId: null,
    ip: '127.0.0.1',
    oldValue: null,
    newValue: 'super@shadivyaha.io',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    actor: { name: 'Meera Super', email: 'super@shadivyaha.io' },
  },
  {
    id: 'aud-2',
    actorId: 'u-admin-sharma',
    action: 'GUEST_CREATE',
    resource: 'guest',
    resourceId: 'g-1',
    weddingId: WEDDING_A.id,
    ip: '127.0.0.1',
    oldValue: null,
    newValue: 'Aarav Guest',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    actor: { name: 'Anita Sharma', email: 'admin.sharma@shadivyaha.io' },
  },
])

// ------------------- RBAC CONTEXT BUILDER -------------------

export function getMockUserByEmail(email: string) {
  const clean = email.trim().toLowerCase()
  return MOCK_USERS.find((u) => u.email.toLowerCase() === clean) || null
}

export function buildMockAuthContext(userId: string, targetWeddingId?: string | null): AuthContextData {
  const user = MOCK_USERS.find((u) => u.id === userId) || MOCK_USERS[0]
  
  // Build memberships
  const memberships: WeddingMembership[] = []
  for (const w of MOCK_WEDDINGS) {
    const rolesInWedding = user.roles.filter((r) => r.weddingId === w.id || r.weddingId === null)
    if (rolesInWedding.length > 0) {
      const roleKeys = rolesInWedding.map((r) => r.roleKey)
      const perms = new Set<string>()
      for (const rk of roleKeys) {
        const def = ROLE_MAP[rk]
        if (def) def.permissions.forEach((p) => perms.add(p))
      }
      
      const depts = rolesInWedding
        .filter((r) => r.departmentId)
        .map((r) => {
          const d = MOCK_DEPARTMENTS.find((dp) => dp.id === r.departmentId)
          return {
            departmentId: r.departmentId!,
            type: d?.type ?? 'UNKNOWN',
            name: d?.name ?? 'Department',
            roleKey: r.roleKey,
          }
        })

      memberships.push({
        weddingId: w.id,
        name: w.name,
        slug: w.slug,
        city: w.city,
        date: w.date,
        roleKeys,
        permissions: Array.from(perms),
        departments: depts,
      })
    }
  }

  // Active wedding
  const activeWeddingId = targetWeddingId ?? memberships[0]?.weddingId ?? WEDDING_A.id
  const activeWedding = MOCK_WEDDINGS.find((w) => w.id === activeWeddingId) ?? null

  if (activeWeddingId && !memberships.some((m) => m.weddingId === activeWeddingId)) {
    const rolesInWedding = user.roles.filter((r) => r.weddingId === activeWeddingId || r.weddingId === null)
    const roleKeys = rolesInWedding.length > 0 ? rolesInWedding.map((r) => r.roleKey) : (user.roles[0] ? [user.roles[0].roleKey] : ['SUPER_ADMIN'])
    const perms = new Set<string>()
    for (const rk of roleKeys) {
      const def = ROLE_MAP[rk]
      if (def) def.permissions.forEach((p) => perms.add(p))
    }
    memberships.push({
      weddingId: activeWeddingId,
      name: activeWedding?.name ?? 'Sharma Wedding 2026',
      slug: activeWedding?.slug ?? 'sharma-2026',
      city: activeWedding?.city ?? 'Jaipur',
      date: activeWedding?.date ?? '2026-12-08',
      roleKeys,
      permissions: Array.from(perms),
      departments: [],
    })
  }

  const activeMembership = memberships.find((m) => m.weddingId === activeWeddingId)
  const activeRoleKeys = activeMembership?.roleKeys ?? (user.roles[0] ? [user.roles[0].roleKey] : ['GUEST'])

  // Global & effective permissions
  const globalPermissions = new Set<string>()
  const effectivePermissions = new Set<string>()

  for (const r of user.roles) {
    const def = ROLE_MAP[r.roleKey]
    if (!def) continue
    if (r.weddingId === null) {
      def.permissions.forEach((p) => {
        globalPermissions.add(p)
        effectivePermissions.add(p)
      })
    } else if (r.weddingId === activeWeddingId) {
      def.permissions.forEach((p) => effectivePermissions.add(p))
    }
  }

  const isPlatformAdmin = user.roles.some((r) => ['SUPER_ADMIN', 'PLATFORM_ADMIN'].includes(r.roleKey))
  const isGuest = activeRoleKeys.some((k) => ['GUEST', 'VIP_GUEST'].includes(k))
  const guestRecord = MOCK_GUESTS.find((g) => g.userId === user.id || g.email === user.email)

  const allUserRoleKeys = Array.from(new Set(user.roles.map((r) => r.roleKey)))
  const dashboardProfile: DashboardProfile = resolveDashboardProfile(activeRoleKeys)

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      status: user.status,
    },
    activeWeddingId: isPlatformAdmin && !targetWeddingId ? null : activeWeddingId,
    activeWedding,
    memberships,
    globalPermissions: Array.from(globalPermissions),
    effectivePermissions: Array.from(effectivePermissions),
    activeRoleKeys,
    availableRoles: allUserRoleKeys,
    dashboardProfile,
    isPlatformAdmin,
    isGuest,
    guestRecordId: guestRecord?.id ?? null,
  }
}

/** Allocates a room to a guest in the in-memory mock store and marks room occupied. */
export function allocateRoomToGuest(
  guestId: string,
  roomData: { block: string; number: string; roomType?: string }
): MockGuest | null {
  const guest = MOCK_GUESTS.find((g) => g.id === guestId)
  if (!guest) return null

  guest.room = {
    block: roomData.block,
    number: roomData.number,
    roomType: roomData.roomType || 'DELUXE',
    status: 'OCCUPIED',
  }

  // Update room list if room exists or create slot
  const existingRoom = MOCK_ROOMS.find(
    (r) => r.block.toLowerCase() === roomData.block.toLowerCase() && r.number === roomData.number
  )
  if (existingRoom) {
    existingRoom.status = 'OCCUPIED'
    existingRoom.guestId = guest.id
    existingRoom.guest = {
      id: guest.id,
      name: guest.name,
      category: guest.category,
      rsvpStatus: guest.rsvpStatus,
    }
  } else {
    MOCK_ROOMS.push({
      id: `rm-${Date.now()}`,
      weddingId: guest.weddingId,
      block: roomData.block,
      number: roomData.number,
      roomType: roomData.roomType || 'DELUXE',
      status: 'OCCUPIED',
      guestId: guest.id,
      guest: {
        id: guest.id,
        name: guest.name,
        category: guest.category,
        rsvpStatus: guest.rsvpStatus,
      },
    })
  }

  return guest
}

/** Updates user role in memory so role changes persist and synchronize across all dashboards. */
export function updateMockUserRole(userIdOrEmail: string, newRoleKey: string) {
  const normKey = newRoleKey.trim().toUpperCase()
  const user = MOCK_USERS.find(
    (u) =>
      u.id === userIdOrEmail ||
      u.email.toLowerCase() === userIdOrEmail.toLowerCase()
  )
  if (user) {
    user.roles = [{ roleKey: normKey, weddingId: WEDDING_A.id }]
    return user
  }
  return null
}

/** Updates wedding event details in database */
export function updateMockWedding(weddingId: string, updates: Partial<MockWedding>): MockWedding | null {
  const wedding = MOCK_WEDDINGS.find((w) => w.id === weddingId || w.slug === weddingId)
  if (wedding) {
    Object.assign(wedding, updates)
    return wedding
  }
  return null
}
