import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'
import { getGuestSelfData } from '@/lib/rbac/guest-self'

interface Kpi {
  id: string
  label: string
  value: string | number
  sub?: string
}

const pct = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100))

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const GET = withAuth(async (ctx, req) => {
  const profile = ctx.dashboardProfile
  if (profile !== 'guest' && !ctx.effectivePermissions.includes('dashboard.full')) {
    return NextResponse.json({ error: 'The full dashboard is for the master account only' }, { status: 403 })
  }
  const authHeaders = await getBackendAuthHeadersAsync(req)

  // ---------------- GUEST PROFILE ----------------
  if (profile === 'guest') {
    const self = await getGuestSelfData(ctx)
    if (!self.available) {
      return NextResponse.json({ profile, wedding: null, kpis: [], emptyMessage: self.message })
    }
    const days = Math.max(
      0,
      Math.ceil((new Date(self.wedding!.date).getTime() - Date.now()) / 86400000)
    )
    return NextResponse.json({
      profile,
      wedding: self.wedding,
      kpis: [
        { id: 'countdown', label: 'Days to the wedding', value: days },
        { id: 'rsvp', label: 'Your RSVP', value: self.guest.rsvpStatus },
        { id: 'room', label: 'Your room', value: self.guest.room ? `${self.guest.room.block} ${self.guest.room.number}` : 'Pending' },
        { id: 'pickup', label: 'Your pickup', value: self.pickups[0]?.status ?? 'Pending' },
      ] satisfies Kpi[],
      guest: self,
    })
  }

  // ---------------- STAFF / ADMIN / COORDINATOR / PLANNER PROFILES ----------------
  // Fetch real database records from FastAPI backend
  let realEvents: any[] = []
  let activeEvent: any = null

  try {
    const eventsRes = await fetch(`${BACKEND_URL}/api/v1/admin/events`, {
      headers: authHeaders,
      cache: 'no-store',
    })
    if (eventsRes.ok) {
      realEvents = await eventsRes.json()
    }
  } catch {
    // ignore
  }

  // Match target wedding ID
  const requestedWeddingId = ctx.activeWeddingId
  if (Array.isArray(realEvents) && realEvents.length > 0) {
    activeEvent =
      realEvents.find((e: any) => e.id === requestedWeddingId) ||
      realEvents.find((e: any) => UUID_REGEX.test(e.id)) ||
      realEvents[0]
  }

  const targetEventId = activeEvent?.id || (requestedWeddingId && UUID_REGEX.test(requestedWeddingId) ? requestedWeddingId : null)

  let realGuests: any[] = []
  let realRoomsData: { venues?: any[]; allocations?: any[]; unassignedGuests?: any[] } = { venues: [], allocations: [] }
  let realPickups: any[] = []
  let realAudits: any[] = []
  let realStaff: any[] = []

  if (targetEventId) {
    try {
      const [gRes, rRes, pRes, aRes, sRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/v1/admin/events/${targetEventId}/guests`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/${targetEventId}/rooms`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/${targetEventId}/travel/pickups`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/${targetEventId}/audit?limit=10`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/staff/list`, { headers: authHeaders, cache: 'no-store' }),
      ])

      if (gRes.ok) realGuests = await gRes.json()
      if (rRes.ok) realRoomsData = await rRes.json()
      if (pRes.ok) realPickups = await pRes.json()
      if (aRes.ok) realAudits = await aRes.json()
      if (sRes.ok) realStaff = await sRes.json()
    } catch (err: any) {
      console.warn('Backend parallel stats fetch error:', err.message)
    }
  }

  // Calculate real metrics from PostgreSQL records
  const confirmedGuests = realGuests.filter(
    (g: any) => g.overall_rsvp_status === 'attending' || g.overall_rsvp_status === 'CONFIRMED'
  ).length
  const pendingGuests = realGuests.filter(
    (g: any) => g.overall_rsvp_status === 'pending' || g.overall_rsvp_status === 'PENDING'
  ).length
  const declinedGuests = realGuests.filter(
    (g: any) => g.overall_rsvp_status === 'not_attending' || g.overall_rsvp_status === 'DECLINED'
  ).length
  const totalGuests = realGuests.length

  const venuesList = realRoomsData.venues || []
  const totalRooms = venuesList.reduce((acc: number, v: any) => acc + (v.rooms?.length || 0), 0)
  const occupiedRooms = (realRoomsData.allocations || []).length

  const pickupsDone = realPickups.filter((p: any) => p.status === 'dropped' || p.status === 'at_venue' || p.status === 'COMPLETED').length
  const pickupsPending = realPickups.filter((p: any) => p.status === 'unassigned' || p.status === 'assigned' || p.status === 'PENDING').length
  const pickupsEnRoute = realPickups.filter((p: any) => p.status === 'en_route' || p.status === 'EN_ROUTE').length
  const pickupsTotal = realPickups.length

  const weddingObj = activeEvent
    ? {
        id: activeEvent.id,
        name: activeEvent.name,
        code: activeEvent.code,
        city: activeEvent.primary_city || '',
        date: activeEvent.start_date || '',
        status: activeEvent.status || 'IN_PROGRESS',
      }
    : null

  // Real role distribution from StaffUser table
  const roleMap: Record<string, { key: string; name: string; tier: string; count: number }> = {}
  for (const s of realStaff) {
    const r = (s.role || 'staff').toLowerCase()
    const label = r === 'owner' ? 'Super Admin' : r === 'coordinator' ? 'Wedding Coordinator' : r === 'hospitality' ? 'Hospitality Lead' : 'Staff'
    if (!roleMap[r]) {
      roleMap[r] = { key: r.toUpperCase(), name: label, tier: 'STAFF', count: 0 }
    }
    roleMap[r].count += 1
  }
  const roleDistribution = Object.values(roleMap)

  // Real schedule from event functions
  const schedule = (activeEvent?.functions || []).map((f: any) => ({
    id: f.id,
    ceremony: f.name,
    cue: f.venue_name || 'Main Hall',
    startTime: `${f.function_date}T${f.start_time}:00Z`,
    durationMin: 180,
    status: 'SCHEDULED',
  }))

  // ---------------- PLATFORM DASHBOARD ----------------
  if (profile === 'platform') {
    return NextResponse.json({
      profile,
      wedding: weddingObj,
      kpis: [
        { id: 'guests', label: 'Total guests', value: totalGuests, sub: `${confirmedGuests} confirmed` },
        { id: 'rsvpRate', label: 'RSVP confirmation rate', value: `${pct(confirmedGuests, totalGuests)}%` },
        { id: 'users', label: 'Active team members', value: realStaff.length, sub: `${roleDistribution.length} roles active` },
        { id: 'occupancy', label: 'Room occupancy', value: `${occupiedRooms}/${totalRooms}` },
      ] satisfies Kpi[],
      roleDistribution,
      audit: realAudits,
      weddings: realEvents,
    })
  }

  // ---------------- WEDDING ADMIN / COORDINATOR / PLANNER / READ-ONLY ----------------
  const counts = {
    CONFIRMED: confirmedGuests,
    PENDING: pendingGuests,
    DECLINED: declinedGuests,
  }

  const kpis: Kpi[] = [
    { id: 'guests', label: 'Total guests', value: totalGuests },
    { id: 'confirmed', label: 'Confirmed', value: confirmedGuests },
    { id: 'pending', label: 'Pending RSVP', value: pendingGuests },
    { id: 'arrivals', label: 'Arrival pickups', value: realPickups.length },
    { id: 'occupancy', label: 'Room occupancy', value: `${occupiedRooms}/${totalRooms}` },
    { id: 'pickups', label: 'Pickup status', value: `${pickupsDone} completed · ${pickupsPending} pending` },
  ]

  return NextResponse.json({
    profile,
    wedding: weddingObj,
    rsvp: counts,
    kpis,
    schedule,
    recentActivity: realAudits,
    pickups: realPickups,
    deptReadiness: [
      { type: 'HOSPITALITY', name: 'Hospitality & Rooms', status: 'READY', tasks: totalRooms, done: occupiedRooms, readiness: pct(occupiedRooms, totalRooms || 1) },
      { type: 'LOGISTICS', name: 'Fleet & Transfers', status: 'READY', tasks: pickupsTotal, done: pickupsDone, readiness: pct(pickupsDone, pickupsTotal || 1) },
      { type: 'COORDINATION', name: 'Guest Inquiries & RSVPs', status: 'READY', tasks: totalGuests, done: confirmedGuests, readiness: pct(confirmedGuests, totalGuests || 1) },
    ],
  })
})
