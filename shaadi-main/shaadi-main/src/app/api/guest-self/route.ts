import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can } from '@/lib/rbac/authorize'
import { getGuestSelfData } from '@/lib/rbac/guest-self'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

/**
 * GET /api/guest-self
 * Guest-facing self-service bundle: own profile, room, pickups,
 * announcements, schedule. Ownership enforced inside the service.
 */
export const GET = withAuth(async (ctx) => {
  if (!ctx.isGuest && !can(ctx, 'guest.self.id.upload') && !ctx.isPlatformAdmin) {
    return NextResponse.json({ error: 'This endpoint is for guest accounts' }, { status: 403 })
  }
  const data = await getGuestSelfData(ctx)
  return NextResponse.json(data)
})

/**
 * POST /api/guest-self — guest actions, each permission- and ownership-checked:
 *   { action: 'rsvp', rsvpStatus: 'CONFIRMED' | 'DECLINED' }
 *   { action: 'govt-id', govtIdType, govtIdNumber }
 */
export const POST = withAuth(async (ctx, req, meta) => {
  if (!ctx.isGuest || !ctx.guestRecordId) {
    return NextResponse.json({ error: 'This endpoint is for guest accounts' }, { status: 403 })
  }
  const body = await req.json().catch(() => null)
  const guest = await db.guest.findUnique({
    where: { id: ctx.guestRecordId } as any,
    select: { id: true, weddingId: true, rsvpStatus: true, govtIdNumber: true },
  })
  if (!guest) return NextResponse.json({ error: 'Guest record not found' }, { status: 404 })

  if (body?.action === 'rsvp') {
    if (!can(ctx, 'guest.self.rsvp')) {
      return denyWithAudit(ctx, 'guest.self.rsvp', 'guest-self', meta)
    }
    const status = body.rsvpStatus
    if (!['CONFIRMED', 'DECLINED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid RSVP status' }, { status: 400 })
    }
    await db.guest.update({ where: { id: guest.id }, data: { rsvpStatus: status } })
    await logAudit({
      actorId: ctx.user.id,
      action: AUDIT_ACTIONS.GUEST_UPDATE,
      resource: 'guest',
      resourceId: guest.id,
      weddingId: guest.weddingId,
      ip: meta.ip,
      userAgent: meta.userAgent,
      oldValue: guest.rsvpStatus,
      newValue: status,
    })
    return NextResponse.json({ ok: true, rsvpStatus: status })
  }

  if (body?.action === 'govt-id') {
    if (!can(ctx, 'guest.self.id.upload')) {
      return denyWithAudit(ctx, 'guest.self.id.upload', 'guest-self', meta)
    }
    const { govtIdType, govtIdNumber } = body
    if (typeof govtIdType !== 'string' || typeof govtIdNumber !== 'string' || !govtIdNumber.trim()) {
      return NextResponse.json({ error: 'govtIdType and govtIdNumber are required' }, { status: 400 })
    }
    await db.guest.update({
      where: { id: guest.id },
      data: { govtIdType, govtIdNumber: govtIdNumber.trim(), govtIdUploadedAt: new Date() },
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
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
})
