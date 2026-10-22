import { NextResponse } from 'next/server'
import { withAuth } from '@/lib/rbac/api'

export const GET = withAuth(async (ctx) => {
  return NextResponse.json({ user: ctx.user, context: ctx }, { headers: { 'Cache-Control': 'no-store' } })
})
