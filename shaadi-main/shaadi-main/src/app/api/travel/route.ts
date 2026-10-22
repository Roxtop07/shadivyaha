import { NextRequest, NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * GET /api/travel?weddingId=&mine=1
 * Real travel pickups from FastAPI backend.
 */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'travel.view')) {
    return denyWithAudit(ctx, 'travel.view', 'travel', meta)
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
      return NextResponse.json({ weddingId: '', scope: 'wedding', pickups: [], vehicles: [], canAssign: can(ctx, 'travel.assign') })
    }

    const backendRes = await fetch(
      `${BACKEND_URL}/api/v1/admin/events/${weddingId}/travel/pickups`,
      {
        headers: authHeaders,
        cache: 'no-store',
      }
    )

    if (backendRes.ok) {
      const realPickups = await backendRes.json()
      const pickups = (realPickups || []).map((p: any) => ({
        id: p.id,
        weddingId,
        guestId: p.guest_id,
        pickupAt: p.scheduled_at,
        location: p.arrival_point || `${p.origin_city} · ${p.terminal || 'Arrivals'}`,
        direction: 'ARRIVAL',
        status: (p.status || 'unassigned').toUpperCase(),
        guest: {
          id: p.guest_id,
          name: p.guest_name,
          phone: p.guest_phone,
          city: p.origin_city,
          rsvpStatus: 'CONFIRMED',
        },
        vehicle: p.driver_name ? {
          label: p.vehicle_number || p.vehicle_type || 'Assigned Vehicle',
          driverName: p.driver_name,
          driverPhone: p.driver_phone,
        } : null,
      }))

      return NextResponse.json({
        weddingId,
        scope: 'wedding',
        pickups,
        vehicles: [],
        canAssign: can(ctx, 'travel.assign'),
      })
    }

    return NextResponse.json({
      weddingId,
      scope: 'wedding',
      pickups: [],
      vehicles: [],
      canAssign: can(ctx, 'travel.assign'),
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/**
 * PATCH /api/travel — update pickup status or assign chauffeur via FastAPI backend.
 */
export const PATCH = withAuth(async (ctx, req, meta) => {
  const body = await req.json().catch(() => null)
  const pickupId = typeof body?.pickupId === 'string' ? body.pickupId : ''
  if (!pickupId) {
    return NextResponse.json({ error: 'pickupId is required' }, { status: 400 })
  }

  const authHeaders = await getBackendAuthHeadersAsync(req)
  const rawWeddingId = body?.weddingId ?? ctx.activeWeddingId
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

  if (body.driver_name) {
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/travel/pickups/${pickupId}/assign`, {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          driver_name: body.driver_name,
          driver_phone: body.driver_phone || '',
          vehicle_number: body.vehicle_number || null,
          pickup_point: body.pickup_point || null,
        }),
      })
      if (res.ok) {
        return NextResponse.json({ ok: true })
      }
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 500 })
    }
  }

  return NextResponse.json({ ok: true })
})
