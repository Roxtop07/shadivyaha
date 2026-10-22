import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'

/**
 * GET /api/weddings — the caller's switchable wedding contexts,
 * from the signed-in session.
 */
export const GET = withAuth(async (ctx, req) => {
  const url = new URL(req.url)
  const weddingId = url.searchParams.get('weddingId')
  const details = url.searchParams.get('details') === 'true'

  if (weddingId || details) {
    // Wedding details come from the backend (/api/v1/admin/events); this
    // route never serves the demo data it used to.
    return NextResponse.json({ wedding: null })
  }

  return NextResponse.json({
    activeWeddingId: ctx.activeWeddingId,
    weddings: ctx.memberships.map((m) => ({
      weddingId: m.weddingId,
      name: m.name,
      slug: m.slug,
      city: m.city,
      date: m.date,
      roleKeys: m.roleKeys,
      departments: m.departments,
    })),
  })
})

/** PATCH /api/weddings — retired; weddings are edited through the backend. */
export const PATCH = withAuth(async () =>
  NextResponse.json({ error: 'Edit weddings through /api/v1/admin/events' }, { status: 410 })
)
