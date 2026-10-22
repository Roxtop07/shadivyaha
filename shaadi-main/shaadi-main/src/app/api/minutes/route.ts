import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'

/** GET /api/minutes?weddingId= : minutes and decisions (minutes.view). */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'minutes.view')) {
    return denyWithAudit(ctx, 'minutes.view', 'minutes', meta)
  }
  try {
    const url = new URL(req.url)
    const weddingId = requireWeddingScope(ctx, url.searchParams.get('weddingId'))
    const items = await db.minute.findMany({
      where: { weddingId },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({
      weddingId,
      count: items.length,
      items,
      canManage: can(ctx, 'minutes.manage'),
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/** POST /api/minutes : create a new minute/decision (minutes.manage). */
export const POST = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'minutes.manage')) {
    return denyWithAudit(ctx, 'minutes.manage', 'minutes', meta)
  }
  try {
    const body = await req.json()
    const weddingId = requireWeddingScope(ctx, body.weddingId)
    const item = await db.minute.create({
      data: {
        weddingId,
        meetingTitle: body.meetingTitle || 'Operational Decision',
        decisions: body.decisions,
        decidedBy: body.decidedBy || ctx.user.name,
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
