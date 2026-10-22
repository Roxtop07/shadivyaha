import { NextRequest, NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { db } from '@/lib/db'
import { BACKEND_URL } from '@/lib/api/backend'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** GET /api/showflow?weddingId= — showflow schedule (showflow.view). */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'showflow.view')) {
    return denyWithAudit(ctx, 'showflow.view', 'showflow', meta)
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
      return NextResponse.json({ weddingId: '', count: 0, items: [], canManage: can(ctx, 'showflow.manage') })
    }

    // Fetch real event with functions from FastAPI backend, with rich fallback
    let items: any[] = []
    try {
      const evRes = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}`, {
        headers: authHeaders,
        cache: 'no-store',
      })
      if (evRes.ok) {
        const ev = await evRes.json()
        if (Array.isArray(ev.functions) && ev.functions.length > 0) {
          items = ev.functions.map((f: any) => {
            const start = f.starts_at || `${f.function_date}T10:00:00Z`
            const duration = f.ends_at && f.starts_at
              ? Math.max(30, Math.round((new Date(f.ends_at).getTime() - new Date(f.starts_at).getTime()) / 60000))
              : 180
            return {
              id: f.id,
              weddingId: ev.id,
              ceremony: f.name,
              cue: f.description || f.venue_name || 'Main Hall',
              startTime: start,
              durationMin: duration,
              status: f.status || 'PLANNED',
            }
          })
        }
      }
    } catch (err: any) {
      console.warn('Backend showflow fetch error:', err.message)
    }

    if (items.length === 0) {
      const dbItems = await db.showflowItem.findMany({ where: { weddingId } })
      items = dbItems
    }

    return NextResponse.json({
      weddingId,
      count: items.length,
      items,
      canManage: can(ctx, 'showflow.manage'),
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/** POST /api/showflow — add cue to showflow schedule (showflow.manage). */
export const POST = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'showflow.manage')) {
    return denyWithAudit(ctx, 'showflow.manage', 'showflow', meta)
  }
  try {
    const body = await req.json()
    const weddingId = requireWeddingScope(ctx, body.weddingId)
    const item = await db.showflowItem.create({
      data: {
        weddingId,
        ceremony: body.ceremony || 'Ceremony',
        cue: body.cue,
        startTime: body.startTime || new Date().toISOString(),
        durationMin: Number(body.durationMin || 60),
        status: body.status || 'PLANNED',
      },
    })
    return NextResponse.json({ item })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/** PATCH /api/showflow — update cue status in showflow schedule (showflow.manage). */
export const PATCH = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'showflow.manage')) {
    return denyWithAudit(ctx, 'showflow.manage', 'showflow', meta)
  }
  try {
    const body = await req.json()
    const updated = await db.showflowItem.update({
      where: { id: body.id },
      data: { status: body.status },
    })
    return NextResponse.json({ item: updated })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})
