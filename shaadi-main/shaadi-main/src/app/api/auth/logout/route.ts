import { NextResponse } from 'next/server'
import { getSession, destroySession, getRequestMeta } from '@/lib/rbac/auth'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'

export async function POST() {
  try {
    const session = await getSession()
    if (session) {
      const meta = await getRequestMeta()
      await logAudit({
        actorId: session.user.id,
        action: AUDIT_ACTIONS.LOGOUT,
        resource: 'auth',
        ip: meta.ip,
        userAgent: meta.userAgent,
      })
    }
    await destroySession()
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[logout]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
