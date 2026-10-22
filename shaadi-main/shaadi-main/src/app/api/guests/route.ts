import { NextRequest, NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { requirePermission, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

/**
 * GET /api/guests?weddingId=...&status=...&q=...
 * Data-level RBAC: Real PostgreSQL query via FastAPI.
 */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!ctx.effectivePermissions.includes('guest.view')) {
    return denyWithAudit(ctx, 'guest.view', 'guests', meta)
  }
  try {
    const url = new URL(req.url)
    const rawWeddingId = url.searchParams.get('weddingId') || ctx.activeWeddingId
    const authHeaders = await getBackendAuthHeadersAsync(req)

    const weddingId = requireWeddingScope(ctx, rawWeddingId)

    const searchParam = url.searchParams.get('q')?.trim()
    const statusParam = url.searchParams.get('status')

    const query = new URLSearchParams()
    if (searchParam) query.set('search', searchParam)
    if (statusParam && statusParam !== 'ALL') {
      const lower = statusParam.toLowerCase()
      query.set('rsvp', lower === 'confirmed' ? 'attending' : lower === 'declined' ? 'not_attending' : lower)
    }

    const backendRes = await fetch(
      `${BACKEND_URL}/api/v1/admin/events/${weddingId}/guests?${query.toString()}`,
      {
        headers: authHeaders,
        cache: 'no-store',
      }
    )

    if (backendRes.ok) {
      const list = await backendRes.json()
      if (Array.isArray(list)) {
        const guests = list.map((g: any) => ({
          id: g.id,
          name: g.full_name,
          phone: g.phone,
          email: g.email || null,
          city: g.city || null,
          category: g.is_vip ? 'VIP' : (g.side?.toLowerCase().includes('family') ? 'FAMILY' : 'STANDARD'),
          rsvpStatus: (g.overall_rsvp_status === 'attending' ? 'CONFIRMED' : g.overall_rsvp_status === 'not_attending' ? 'DECLINED' : 'PENDING'),
          arrivalAt: g.primary_arrival_trip?.scheduled_at || null,
          departureAt: null,
          arrivalMode: g.primary_arrival_trip?.mode?.toUpperCase() || null,
          notes: null,
          createdAt: g.created_at || new Date().toISOString(),
          room: (g.assigned_room_number || g.assigned_room) ? { block: g.assigned_hotel_name || g.assigned_hotel || 'Hotel', number: g.assigned_room_number || g.assigned_room, roomType: 'Suite', status: 'OCCUPIED' } : null,
          _count: { pickups: g.primary_arrival_trip ? 1 : 0 },
        }))

        return NextResponse.json({
          weddingId,
          count: guests.length,
          guests,
        })
      }
    }

    const errData = await backendRes.json().catch(() => ({}))
    return NextResponse.json(
      { error: typeof errData.detail === 'string' ? errData.detail : 'Could not load guests' },
      { status: backendRes.ok ? 502 : backendRes.status }
    )
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    return NextResponse.json({ error: 'The server is temporarily unreachable. Please try again in a moment.' }, { status: 502 })
  }
})

/**
 * POST /api/guests — create a guest inside the authorized wedding.
 * Creates real guest in FastAPI PostgreSQL database.
 */
export const POST = withAuth(async (ctx, req, meta) => {
  if (!ctx.effectivePermissions.includes('guest.create')) {
    return denyWithAudit(ctx, 'guest.create', 'guests', meta)
  }
  try {
    const body = await req.json().catch(() => null)
    const url = new URL(req.url)
    const rawWeddingId = body?.weddingId ?? url.searchParams.get('weddingId') ?? ctx.activeWeddingId
    const authHeaders = await getBackendAuthHeadersAsync(req)

    const weddingId = requireWeddingScope(ctx, rawWeddingId)

    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : ''
    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 })
    }

    const backendRes = await fetch(
      `${BACKEND_URL}/api/v1/admin/events/${weddingId}/guests`,
      {
        method: 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: name,
          phone,
          email: typeof body?.email === 'string' && body.email.trim() ? body.email.trim() : null,
          city: typeof body?.city === 'string' && body.city.trim() ? body.city.trim() : null,
          ...(typeof body?.side === 'string' && body.side.trim() ? { side: body.side.trim() } : {}),
          is_vip: body?.category === 'VIP',
          pax: Number.isInteger(body?.pax) && body.pax > 0 ? body.pax : 1,
        }),
      }
    )

    if (backendRes.ok) {
      const created = await backendRes.json()
      await logAudit({
        actorId: ctx.user.id,
        action: AUDIT_ACTIONS.GUEST_CREATE,
        resource: 'guest',
        resourceId: created.id,
        weddingId,
        ip: meta.ip,
        userAgent: meta.userAgent,
        newValue: JSON.stringify({ name, phone, email: created.email }),
      })

      return NextResponse.json({
        guest: {
          id: created.id,
          name: created.full_name,
          phone: created.phone,
          email: created.email,
          city: created.city,
          category: created.is_vip ? 'VIP' : 'STANDARD',
          rsvpStatus: (created.overall_rsvp_status || 'PENDING').toUpperCase(),
        },
      }, { status: 201 })
    }

    if (backendRes.status >= 400 && backendRes.status < 500) {
      const errData = await backendRes.json().catch(() => ({}))
      const msg =
        typeof errData.detail === 'string'
          ? errData.detail
          : (errData.detail?.[0]?.msg || 'Failed to create guest in wedding event.')
      return NextResponse.json({ error: msg }, { status: backendRes.status })
    }

    return NextResponse.json({ error: 'Could not save the guest. Please try again.' }, { status: 502 })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})
