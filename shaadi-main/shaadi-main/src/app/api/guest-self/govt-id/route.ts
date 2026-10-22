import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'
import { getGuestSelfData } from '@/lib/rbac/guest-self'

/**
 * GET /api/guest-self/govt-id
 * Returns current guest's government ID verification status.
 */
export const GET = withAuth(async (ctx) => {
  const data = await getGuestSelfData(ctx)
  if (!data.available) {
    return NextResponse.json({ available: false, hasGovtId: false, govtIdType: null })
  }
  return NextResponse.json({
    available: true,
    hasGovtId: data.guest.hasGovtId,
    govtIdType: data.guest.govtIdType,
  })
})
