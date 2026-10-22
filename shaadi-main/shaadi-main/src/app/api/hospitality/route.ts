import { NextResponse } from 'next/server'
import { withAuth, denyWithAudit } from '@/lib/rbac/api'
import { can, requireWeddingScope } from '@/lib/rbac/authorize'
import { getBackendAuthHeadersAsync } from '@/lib/api/backendAuth'
import { BACKEND_URL } from '@/lib/api/backend'

const UNREACHABLE = 'The server is temporarily unreachable. Please try again in a moment.'

/** GET /api/hospitality?weddingId= — the rooms board from the backend (hospitality.view). */
export const GET = withAuth(async (ctx, req, meta) => {
  if (!can(ctx, 'hospitality.view')) {
    return denyWithAudit(ctx, 'hospitality.view', 'hospitality', meta)
  }
  const weddingId = requireWeddingScope(ctx, new URL(req.url).searchParams.get('weddingId'))
  const authHeaders = await getBackendAuthHeadersAsync(req)

  let res: Response
  try {
    res = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/rooms`, {
      headers: authHeaders,
      cache: 'no-store',
    })
  } catch {
    return NextResponse.json({ error: UNREACHABLE }, { status: 502 })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return NextResponse.json({ error: data.detail || 'Could not load rooms' }, { status: res.status })
  }

  const allocByRoom = new Map<string, any>()
  for (const a of data.allocations || []) {
    if (a.room_id) allocByRoom.set(a.room_id, a)
  }
  const rooms = (data.venues || []).flatMap((v: any) =>
    (v.rooms || []).map((r: any) => {
      const alloc = allocByRoom.get(r.id)
      return {
        id: r.id,
        weddingId,
        block: v.name,
        number: r.room_number,
        roomType: r.room_type || null,
        status: alloc ? 'OCCUPIED' : 'READY',
        guestId: alloc?.guest_id || null,
        guest: alloc ? { id: alloc.guest_id, name: alloc.guest_name } : null,
      }
    })
  )

  return NextResponse.json({
    weddingId,
    count: rooms.length,
    rooms,
    venues: data.venues || [],
    allocations: data.allocations || [],
    unassignedGuests: data.unassignedGuests || [],
    canAssign: can(ctx, 'rooms.assign') || can(ctx, 'hospitality.assign'),
  })
})

/** POST /api/hospitality — { action: 'assign' | 'vacate', roomId, guestId?, allocationId?, replaceExisting? } */
export const POST = withAuth(async (ctx, req) => {
  const body = await req.json().catch(() => ({}))
  const weddingId = requireWeddingScope(ctx, body?.weddingId || new URL(req.url).searchParams.get('weddingId'))
  const authHeaders = { ...(await getBackendAuthHeadersAsync(req)), 'Content-Type': 'application/json' }

  let path: string
  let payload: Record<string, unknown>
  if (body?.action === 'vacate') {
    if (!body.roomId && !body.allocationId) {
      return NextResponse.json({ error: 'roomId or allocationId is required' }, { status: 400 })
    }
    path = 'vacate'
    payload = { room_id: body.roomId || null, allocation_id: body.allocationId || null }
  } else if (body?.action === 'assign') {
    if (!body.roomId || !body.guestId) {
      return NextResponse.json({ error: 'roomId and guestId are required' }, { status: 400 })
    }
    path = 'assign'
    payload = { room_id: body.roomId, guest_id: body.guestId, replace_existing: Boolean(body.replaceExisting) }
  } else {
    return NextResponse.json({ error: "action must be 'assign' or 'vacate'" }, { status: 400 })
  }

  let res: Response
  try {
    res = await fetch(`${BACKEND_URL}/api/v1/admin/events/${weddingId}/rooms/${path}`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(payload),
    })
  } catch {
    return NextResponse.json({ error: UNREACHABLE }, { status: 502 })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return NextResponse.json({ error: data.detail || 'Request failed' }, { status: res.status })
  }
  return NextResponse.json(data)
})
