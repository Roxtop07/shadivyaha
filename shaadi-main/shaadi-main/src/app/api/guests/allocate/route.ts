import { NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope } from '@/lib/rbac/authorize'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'
import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

/**
 * POST /api/guests/allocate — allot a room to a guest from the Guest Master.
 *
 * Body: { guestId, weddingId?, roomId? | (block: hotel name, number: room number) }
 * The room is looked up inside the named hotel only. The backend's answer is
 * returned as-is: a taken room is a 409, a missing room a 404 — never a
 * pretend success.
 */
export const POST = withAuth(async (ctx, req, meta) => {
  const canAssign =
    can(ctx, 'hospitality.assign') ||
    can(ctx, 'guest.update') ||
    can(ctx, 'rooms.assign') ||
    can(ctx, 'wedding.update')
  if (!canAssign) {
    return denyWithAudit(ctx, 'hospitality.assign', 'room_allocation', meta)
  }

  const body = await req.json().catch(() => null)
  const guestId: string | undefined = body?.guestId || body?.guest_id
  const block: string = body?.block || body?.venue_name || ''
  const number: string = `${body?.number ?? body?.room_number ?? ''}`.trim()
  const weddingId = requireWeddingScope(ctx, body?.weddingId || ctx.activeWeddingId)
  if (!guestId) {
    return NextResponse.json({ error: 'Guest ID is required' }, { status: 400 })
  }

  const authHeaders = await getBackendAuthHeadersAsync(req)
  let roomId: string | null = body?.roomId || body?.room_id || null

  try {
    if (!roomId) {
      if (!block || !number) {
        return NextResponse.json({ error: 'Choose a hotel and a room number' }, { status: 400 })
      }
      const gridRes = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/rooms`, {
        headers: authHeaders,
        cache: 'no-store',
      })
      if (!gridRes.ok) {
        const err = await gridRes.json().catch(() => ({}))
        return NextResponse.json({ error: err.detail || 'Could not load rooms' }, { status: gridRes.status })
      }
      const grid = await gridRes.json()
      const venue = (grid.venues || []).find((v: any) => v.name === block || v.slug === block)
      const room = venue?.rooms?.find((r: any) => `${r.room_number}` === number)
      if (!room) {
        return NextResponse.json({ error: `Room ${number} not found in ${block || 'that hotel'}` }, { status: 404 })
      }
      roomId = room.id
    }

    const assignRes = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/rooms/assign`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ guest_id: guestId, room_id: roomId, replace_existing: Boolean(body?.replaceExisting) }),
    })
    const data = await assignRes.json().catch(() => ({}))
    if (!assignRes.ok) {
      return NextResponse.json({ error: data.detail || 'Allocation failed' }, { status: assignRes.status })
    }

    await logAudit({
      actorId: ctx.user.id,
      action: AUDIT_ACTIONS.ROOM_ASSIGN,
      resource: 'room_allocation',
      resourceId: `${guestId}:${roomId}`,
      weddingId,
      ip: meta.ip,
      userAgent: meta.userAgent,
      newValue: JSON.stringify({ guestId, roomId, block, number }),
    })

    return NextResponse.json({
      success: true,
      guest_name: data.guest_name,
      room_number: data.room_number,
      moved_from_room: data.moved_from_room ?? null,
    })
  } catch {
    return NextResponse.json(
      { error: 'The server is temporarily unreachable. Please try again in a moment.' },
      { status: 502 }
    )
  }
})
