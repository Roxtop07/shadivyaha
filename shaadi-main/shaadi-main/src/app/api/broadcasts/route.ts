import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope, HttpError } from '@/lib/rbac/authorize'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

/**
 * GET /api/broadcasts?weddingId= — inbox & broadcasts.
 * Staff need broadcast.view; guests receive only guest-facing messages.
 */
export const GET = withAuth(async (ctx, req, meta) => {
  try {
    const url = new URL(req.url)
    const weddingId = requireWeddingScope(ctx, url.searchParams.get('weddingId'))

    if (ctx.isGuest) {
      if (!can(ctx, 'guest.self.broadcast.view')) {
        return denyWithAudit(ctx, 'guest.self.broadcast.view', 'broadcasts', meta)
      }
      const guest = ctx.guestRecordId
        ? await db.guest.findUnique({ where: { id: ctx.guestRecordId } as any, select: { category: true } as any })
        : null
      const items = await db.broadcast.findMany({
        where: {
          weddingId,
          OR: [{ audience: 'ALL_GUESTS' }, ...(guest?.category === 'VIP' ? [{ audience: 'VIP' as const }] : [])],
        },
        orderBy: { sentAt: 'desc' },
      })
      return NextResponse.json({ weddingId, scope: 'guest', count: items.length, items })
    }

    if (!can(ctx, 'broadcast.view')) {
      return denyWithAudit(ctx, 'broadcast.view', 'broadcasts', meta)
    }
    const items = await db.broadcast.findMany({
      where: { weddingId },
      orderBy: { sentAt: 'desc' },
    })
    return NextResponse.json({
      weddingId,
      scope: 'staff',
      count: items.length,
      items,
      canSend: can(ctx, 'broadcast.send'),
    })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})

/** POST /api/broadcasts — send (broadcast.send + wedding scope + audit). */
export const POST = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'broadcast.send')) {
    return denyWithAudit(ctx, 'broadcast.send', 'broadcasts', meta)
  }
  try {
    const body = await req.json().catch(() => null)
    const url = new URL(req.url)
    const weddingId = requireWeddingScope(ctx, body?.weddingId ?? url.searchParams.get('weddingId'))
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    const message = typeof body?.body === 'string' ? body.body.trim() : ''
    const audience = ['ALL_GUESTS', 'VIP', 'DEPARTMENTS'].includes(body?.audience) ? body.audience : 'ALL_GUESTS'
    if (!title || !message) {
      return NextResponse.json({ error: 'Title and body are required' }, { status: 400 })
    }

    const broadcast = await db.broadcast.create({
      data: { weddingId, title, body: message, audience, sentBy: ctx.user.id },
    })

    await logAudit({
      actorId: ctx.user.id,
      action: AUDIT_ACTIONS.BROADCAST_SEND,
      resource: 'broadcast',
      resourceId: broadcast.id,
      weddingId,
      ip: meta.ip,
      userAgent: meta.userAgent,
      newValue: JSON.stringify({ title, audience }),
    })

    return NextResponse.json({ broadcast }, { status: 201 })
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ error: err.message }, { status: err.status })
    }
    throw err
  }
})
