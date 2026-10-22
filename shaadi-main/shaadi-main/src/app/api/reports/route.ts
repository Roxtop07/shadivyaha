import { NextRequest, NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, HttpError } from '@/lib/rbac/authorize'
import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * GET /api/reports?weddingId= : operational report figures.
 * Real PostgreSQL numbers via FastAPI backend.
 */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'reports.view')) {
    return denyWithAudit(ctx, 'reports.view', 'reports', meta)
  }
  try {
    const url = new URL(req.url)
    const rawWeddingId = url.searchParams.get('weddingId') || ctx.activeWeddingId
    const authHeaders = await getBackendAuthHeadersAsync(req)

    let weddingId = rawWeddingId
    if (!weddingId || !UUID_REGEX.test(weddingId)) {
      try {
        const eventsRes = await fetch(`${BACKEND_URL}/api/v1/admin/events`, {
          headers: authHeaders,
          cache: 'no-store',
        })
        if (eventsRes.ok) {
          const events = await eventsRes.json()
          if (Array.isArray(events) && events.length > 0) {
            weddingId = events[0].id
          }
        }
      } catch {
        // ignore
      }
    }

    if (!weddingId) {
      return NextResponse.json({
        scope: 'wedding',
        weddingId: '',
        metrics: [],
        departments: [],
        canExport: can(ctx, 'reports.export'),
      })
    }

    // Fetch real metrics in parallel from FastAPI backend
    let guests: any[] = []
    let roomsData: { venues?: any[]; allocations?: any[] } = { venues: [], allocations: [] }
    let pickups: any[] = []
    let notifications: any[] = []

    try {
      const [gRes, rRes, pRes, nRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/guests`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/rooms`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/travel/pickups`, { headers: authHeaders, cache: 'no-store' }),
        fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/notifications`, { headers: authHeaders, cache: 'no-store' }),
      ])

      if (gRes.ok) guests = await gRes.json()
      if (rRes.ok) roomsData = await rRes.json()
      if (pRes.ok) pickups = await pRes.json()
      if (nRes.ok) notifications = await nRes.json()
    } catch (err: any) {
      console.warn('Backend reports query warning:', err.message)
    }

    const totalGuests = guests.length
    const confirmedGuests = guests.filter((g) => (g.overall_rsvp_status || '').toLowerCase() === 'attending').length
    const pendingGuests = guests.filter((g) => (g.overall_rsvp_status || '').toLowerCase() === 'pending').length
    const declinedGuests = guests.filter((g) => (g.overall_rsvp_status || '').toLowerCase() === 'not_attending').length

    let totalRooms = 0
    if (roomsData.venues) {
      for (const v of roomsData.venues) {
        for (const fl of v.floors || []) {
          totalRooms += (fl.rooms || []).length
        }
      }
    }
    const occupiedRooms = (roomsData.allocations || []).length

    const totalPickups = pickups.length
    const completedPickups = pickups.filter((p) => (p.status || '').toLowerCase() === 'completed').length
    const delayedPickups = pickups.filter((p) => (p.status || '').toLowerCase() === 'delayed').length

    const totalNotifications = notifications.length

    const rsvpRate = totalGuests > 0 ? Math.round((confirmedGuests / totalGuests) * 100) : 0
    const roomRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0
    const pickupRate = totalPickups > 0 ? Math.round((completedPickups / totalPickups) * 100) : 0

    return NextResponse.json({
      scope: 'wedding',
      weddingId,
      metrics: [
        { label: 'Total Guests Registered', value: `${totalGuests} Guests`, sub: `${rsvpRate}% confirmed attendance` },
        { label: 'Suites Allocated', value: `${occupiedRooms} / ${totalRooms}`, sub: `${roomRate}% suites occupied` },
        { label: 'Airport Pickups Completed', value: `${completedPickups} / ${totalPickups}`, sub: `${pickupRate}% fulfillment rate` },
        { label: 'WhatsApp Broadcasts Sent', value: `${totalNotifications} Dispatched`, sub: 'Realtime delivery trace' },
        { label: 'Pending RSVP Responses', value: `${pendingGuests} Pending`, sub: `${declinedGuests} declined` },
        { label: 'Active Fleet in Transit', value: `${totalPickups - completedPickups} En Route`, sub: `${delayedPickups} delayed` },
      ],
      departments: [
        { name: 'Hospitality & Concierge', tasks: totalRooms, completed: occupiedRooms },
        { name: 'Logistics & Fleet', tasks: totalPickups, completed: completedPickups },
        { name: 'Guest Relations & RSVP', tasks: totalGuests, completed: confirmedGuests },
        { name: 'Communications Desk', tasks: totalNotifications, completed: totalNotifications },
      ],
      canExport: can(ctx, 'reports.export'),
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})
