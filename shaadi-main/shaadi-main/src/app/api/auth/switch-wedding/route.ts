import { NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'
import { getSession, setActiveWedding } from '@/lib/rbac/auth'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'
import { buildAuthContext } from '@/lib/rbac/authorize'

export const POST = withAuth(async (ctx, req, meta) => {
  const body = await req.json().catch(() => null)
  const weddingId = typeof body?.weddingId === 'string' ? body.weddingId : null
  if (!weddingId) {
    return NextResponse.json({ error: 'weddingId is required' }, { status: 400 })
  }

  // Only weddings the backend lists for this user can be selected.
  const membership = ctx.memberships.find((m) => m.weddingId === weddingId)
  if (!membership) {
    await logAudit({
      actorId: ctx.user.id,
      action: AUDIT_ACTIONS.ACCESS_DENIED,
      resource: 'wedding',
      resourceId: weddingId,
      ip: meta.ip,
      userAgent: meta.userAgent,
      newValue: 'switch-wedding',
    })
    return NextResponse.json({ error: 'No access to this wedding' }, { status: 403 })
  }

  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })

  await setActiveWedding(weddingId)
  const freshCtx = await buildAuthContext(session.user, { ...session.session, activeWeddingId: weddingId })

  await logAudit({
    actorId: ctx.user.id,
    action: AUDIT_ACTIONS.WEDDING_SWITCH,
    resource: 'wedding',
    resourceId: weddingId,
    weddingId,
    ip: meta.ip,
    userAgent: meta.userAgent,
    oldValue: ctx.activeWedding?.name ?? null,
    newValue: membership.name,
  })

  return NextResponse.json({ user: freshCtx.user, context: freshCtx })
})
