import { NextRequest, NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

type RouteCtx = { params: Promise<{ id: string }> }

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function resolveWeddingId(req: NextRequest, ctxWeddingId: string | null | undefined): Promise<string | null> {
  const url = new URL(req.url)
  const reqId = url.searchParams.get('weddingId') || ctxWeddingId
  if (reqId && UUID_REGEX.test(reqId)) return reqId

  try {
    const authHeaders = await getBackendAuthHeadersAsync(req)
    const res = await fetch(`${BACKEND_URL}/api/v1/admin/events`, {
      headers: authHeaders,
      cache: 'no-store',
    })
    if (res.ok) {
      const list = await res.json()
      if (Array.isArray(list) && list.length > 0) return list[0].id
    }
  } catch {
    // ignore
  }
  return null
}

/** GET a single guest via FastAPI backend. */
export const GET = withAuth<RouteCtx>(async (ctx, req, meta, route) => {
  const { id } = await route!.params
  const authHeaders = await getBackendAuthHeadersAsync(req)
  const weddingId = await resolveWeddingId(req, ctx.activeWeddingId)
  if (!weddingId) return NextResponse.json({ error: 'No wedding selected' }, { status: 400 })

  if (!can(ctx, 'guest.view') && !can(ctx, 'guest.self.view')) {
    return denyWithAudit(ctx, 'guest.view', 'guest', meta)
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/guests?search=${id}`, {
      headers: authHeaders,
      cache: 'no-store',
    })
    if (res.ok) {
      const list = await res.json()
      const found = list.find((g: any) => g.id === id) || list[0]
      if (found) {
        return NextResponse.json({
          guest: {
            id: found.id,
            name: found.full_name,
            phone: found.phone,
            email: found.email,
            city: found.city,
            category: found.is_vip ? 'VIP' : 'STANDARD',
            rsvpStatus: (found.overall_rsvp_status === 'attending' ? 'CONFIRMED' : found.overall_rsvp_status === 'not_attending' ? 'DECLINED' : 'PENDING'),
            arrivalAt: found.primary_arrival_trip?.scheduled_at || null,
            departureAt: null,
            room: (found.assigned_room_number || found.assigned_room) ? { block: found.assigned_hotel_name || found.assigned_hotel || 'Hotel', number: found.assigned_room_number || found.assigned_room } : null,
          },
        })
      }
    }
    return NextResponse.json({ error: 'Guest not found' }, { status: 404 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
})

/** PATCH — update guest via FastAPI backend. */
export const PATCH = withAuth<RouteCtx>(async (ctx, req, meta, route) => {
  const { id } = await route!.params
  if (!can(ctx, 'guest.update')) {
    return denyWithAudit(ctx, 'guest.update', `guest:${id}`, meta)
  }

  const authHeaders = await getBackendAuthHeadersAsync(req)
  const weddingId = await resolveWeddingId(req, ctx.activeWeddingId)
  if (!weddingId) return NextResponse.json({ error: 'No wedding selected' }, { status: 400 })

  const body = await req.json().catch(() => null)
  const payload: Record<string, any> = {}
  if (body.name) payload.full_name = body.name
  if (body.phone) payload.phone = body.phone
  if (body.city) payload.city = body.city
  if (body.category) payload.is_vip = body.category === 'VIP'
  if (body.rsvpStatus) {
    const s = body.rsvpStatus.toLowerCase()
    payload.overall_rsvp_status = s === 'confirmed' ? 'attending' : s === 'declined' ? 'not_attending' : 'pending'
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/guests/${id}`, {
      method: 'PATCH',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      const updated = await res.json()
      await logAudit({
        actorId: ctx.user.id,
        action: AUDIT_ACTIONS.GUEST_UPDATE,
        resource: 'guest',
        resourceId: id,
        weddingId,
        ip: meta.ip,
        userAgent: meta.userAgent,
        newValue: JSON.stringify(payload),
      })
      return NextResponse.json({
        guest: {
          id: updated.id,
          name: updated.full_name,
          phone: updated.phone,
          email: updated.email,
          rsvpStatus: (updated.overall_rsvp_status === 'attending' ? 'CONFIRMED' : updated.overall_rsvp_status === 'not_attending' ? 'DECLINED' : 'PENDING'),
          category: updated.is_vip ? 'VIP' : 'STANDARD',
          room: (updated.assigned_room_number || updated.assigned_room) ? {
            block: updated.assigned_hotel_name || updated.assigned_hotel || 'Hotel',
            number: updated.assigned_room_number || updated.assigned_room,
          } : null,
        },
      })
    }

    const err = await res.json().catch(() => ({}))
    return NextResponse.json({ error: err.detail || 'Failed to update guest' }, { status: res.status })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
})

/** DELETE: delete guest via FastAPI backend. */
export const DELETE = withAuth<RouteCtx>(async (ctx, req, meta, route) => {
  const { id } = await route!.params
  if (!can(ctx, 'guest.delete')) {
    return denyWithAudit(ctx, 'guest.delete', `guest:${id}`, meta)
  }

  const authHeaders = await getBackendAuthHeadersAsync(req)
  const weddingId = await resolveWeddingId(req, ctx.activeWeddingId)
  if (!weddingId) return NextResponse.json({ error: 'No wedding selected' }, { status: 400 })

  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/guests/${id}`, {
      method: 'DELETE',
      headers: authHeaders,
    })

    if (res.ok) {
      await logAudit({
        actorId: ctx.user.id,
        action: AUDIT_ACTIONS.GUEST_DELETE,
        resource: 'guest',
        resourceId: id,
        weddingId,
        ip: meta.ip,
        userAgent: meta.userAgent,
      })
      return NextResponse.json({ deleted: true })
    }

    const err = await res.json().catch(() => ({}))
    return NextResponse.json({ error: err.detail || 'Failed to delete guest' }, { status: res.status })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
})
