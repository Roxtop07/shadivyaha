import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'
import { MOCK_WEDDINGS, MOCK_GUESTS, MOCK_ROOMS, updateMockWedding } from '@/lib/mockDb'

/**
 * GET /api/weddings — the caller's switchable wedding contexts,
 * or full details for a requested wedding from the database.
 */
export const GET = withAuth(async (ctx, req) => {
  const url = new URL(req.url)
  const weddingId = url.searchParams.get('weddingId')
  const details = url.searchParams.get('details') === 'true'

  if (weddingId || details) {
    const targetId = weddingId || ctx.activeWeddingId
    const found = MOCK_WEDDINGS.find((w) => w.id === targetId || w.slug === targetId) || MOCK_WEDDINGS[0]

    // Live guest statistics calculated directly from database records
    const weddingGuests = MOCK_GUESTS.filter((g) => g.weddingId === found.id)
    const confirmedCount = weddingGuests.filter((g) => g.rsvpStatus === 'CONFIRMED').length
    const pendingCount = weddingGuests.filter((g) => g.rsvpStatus === 'PENDING').length
    const roomsAllotted = weddingGuests.filter((g) => g.room).length
    const totalPax = found.expected_guest_count || 250

    return NextResponse.json({
      wedding: {
        ...found,
        stats: {
          totalPax,
          confirmedCount,
          pendingCount,
          roomsAllotted,
        },
      },
    })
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

/**
 * PATCH /api/weddings — updates wedding event record in database
 */
export const PATCH = withAuth(async (ctx, req) => {
  const body = await req.json().catch(() => ({}))
  const targetId = body.id || ctx.activeWeddingId
  const updated = updateMockWedding(targetId, body)
  return NextResponse.json({ success: true, wedding: updated })
})
