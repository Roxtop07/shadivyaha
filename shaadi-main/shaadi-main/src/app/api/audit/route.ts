import { NextRequest, NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, HttpError } from '@/lib/rbac/authorize'

import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * GET /api/audit?weddingId=&limit=
 * Real tamper-evident audit logs via FastAPI PostgreSQL backend.
 */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'audit.view') && !ctx.isPlatformAdmin) {
    return denyWithAudit(ctx, 'audit.view', 'audit', meta)
  }
  try {
    const url = new URL(req.url)
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') ?? 50)))
    const authHeaders = await getBackendAuthHeadersAsync(req)
    let weddingId = url.searchParams.get('weddingId') || ctx.activeWeddingId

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
      return NextResponse.json({ count: 0, logs: [], canExport: can(ctx, 'audit.export') })
    }

    const backendRes = await fetch(
      `${BACKEND_URL}/api/v1/admin/events/${weddingId}/audit?limit=${limit}`,
      {
        headers: authHeaders,
        cache: 'no-store',
      }
    )

    if (backendRes.ok) {
      const realAudits = await backendRes.json()
      const logs = (realAudits || []).map((l: any) => ({
        id: l.id,
        action: (l.action || 'MUTATION').toUpperCase(),
        resource: l.summary || `${l.entity_type}${l.entity_id ? ` · ${l.entity_id}` : ''}`,
        resourceId: l.entity_id,
        ip: l.ip_address || '127.0.0.1',
        oldValue: l.changes ? JSON.stringify(l.changes) : null,
        newValue: l.summary || null,
        createdAt: l.created_at || new Date().toISOString(),
        actor: {
          name: l.actor_label || 'Operations Staff',
          email: l.actor_kind || 'system',
        },
      }))

      return NextResponse.json({
        count: logs.length,
        logs,
        canExport: can(ctx, 'audit.export'),
      })
    }

    return NextResponse.json({
      count: 0,
      logs: [],
      canExport: can(ctx, 'audit.export'),
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})
