import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can } from '@/lib/rbac/authorize'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

type RouteCtx = { params: Promise<{ id: string }> }

/**
 * GET /api/guests/:id/govt-id
 *
 * Sensitive endpoint — deliberately separate from the generic guest APIs.
 *  - staff/admin: requires guest.govt_id.view in the guest's wedding
 *  - guest accounts: only their OWN record (guest.self.id.view) — audited
 * Every access is written to the audit trail.
 */
export const GET = withAuth<RouteCtx>(async (ctx, _req, meta, route) => {
  const { id } = await route!.params
  const guest = await db.guest.findUnique({
    where: { id } as any,
    select: { id: true, name: true, weddingId: true, userId: true, govtIdType: true, govtIdNumber: true, govtIdUploadedAt: true },
  })
  if (!guest) return NextResponse.json({ error: 'Guest not found' }, { status: 404 })

  let allowed = false
  if (ctx.isGuest) {
    // Guest accounts may only view their own ID document.
    allowed = can(ctx, 'guest.self.id.view') && guest.userId === ctx.user.id
  } else {
    allowed = can(ctx, 'guest.govt_id.view')
    if (allowed) {
      const membership = ctx.memberships.find((m) => m.weddingId === guest.weddingId)
      if (!membership && !ctx.isPlatformAdmin) allowed = false
    }
  }

  if (!allowed) {
    await logAudit({
      actorId: ctx.user.id,
      action: AUDIT_ACTIONS.ACCESS_DENIED,
      resource: 'guest.govt_id',
      resourceId: guest.id,
      weddingId: guest.weddingId,
      ip: meta.ip,
      userAgent: meta.userAgent,
    })
    return NextResponse.json({ error: 'Not authorized for government ID access' }, { status: 403 })
  }

  await logAudit({
    actorId: ctx.user.id,
    action: AUDIT_ACTIONS.GOVT_ID_ACCESS,
    resource: 'guest.govt_id',
    resourceId: guest.id,
    weddingId: guest.weddingId,
    ip: meta.ip,
    userAgent: meta.userAgent,
  })

  return NextResponse.json({
    guestId: guest.id,
    name: guest.name,
    govtIdType: guest.govtIdType,
    govtIdNumber: guest.govtIdNumber,
    uploadedAt: (guest as any).govtIdUploadedAt,
  })
})

/**
 * PATCH /api/guests/:id/govt-id — upload/replace.
 * Staff path requires guest.govt_id.upload; guests can upload their OWN id
 * (guest.self.id.upload) — audited either way.
 */
export const PATCH = withAuth<RouteCtx>(async (ctx, req, meta, route) => {
  const { id } = await route!.params
  const body = await req.json().catch(() => null)
  const govtIdType = typeof body?.govtIdType === 'string' ? body.govtIdType : null
  const govtIdNumber = typeof body?.govtIdNumber === 'string' ? body.govtIdNumber.trim() : ''

  const guest = await db.guest.findUnique({
    where: { id } as any,
    select: { id: true, name: true, weddingId: true, userId: true, govtIdNumber: true },
  })
  if (!guest) return NextResponse.json({ error: 'Guest not found' }, { status: 404 })
  if (!govtIdType || !govtIdNumber) {
    return NextResponse.json({ error: 'govtIdType and govtIdNumber are required' }, { status: 400 })
  }

  let allowed = false
  if (ctx.isGuest) {
    allowed = can(ctx, 'guest.self.id.upload') && guest.userId === ctx.user.id
  } else {
    allowed = can(ctx, 'guest.govt_id.upload')
    if (allowed) {
      const membership = ctx.memberships.find((m) => m.weddingId === guest.weddingId)
      if (!membership && !ctx.isPlatformAdmin) allowed = false
    }
  }
  if (!allowed) {
    return denyWithAudit(ctx, 'guest.govt_id.upload', `guest:${guest.id}`, meta)
  }

  await db.guest.update({
    where: { id },
    data: { govtIdType, govtIdNumber, govtIdUploadedAt: new Date() },
  })

  await logAudit({
    actorId: ctx.user.id,
    action: AUDIT_ACTIONS.GOVT_ID_UPLOAD,
    resource: 'guest.govt_id',
    resourceId: guest.id,
    weddingId: guest.weddingId,
    ip: meta.ip,
    userAgent: meta.userAgent,
    oldValue: guest.govtIdNumber ? 'REDACTED' : null,
    newValue: 'REDACTED',
  })

  return NextResponse.json({ uploaded: true })
})
