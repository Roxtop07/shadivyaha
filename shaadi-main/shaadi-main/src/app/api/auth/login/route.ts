import { NextRequest, NextResponse } from 'next/server'
import { backendUrl, isTrustedOrigin, visitorIpHeaders } from '@/lib/api/backend'
import { createSession, getRequestMeta, sessionFromToken } from '@/lib/rbac/auth'
import { logAudit, AUDIT_ACTIONS } from '@/lib/rbac/audit'
import { buildAuthContext } from '@/lib/rbac/authorize'

/**
 * POST /api/auth/login — staff (planning team) or client (family) sign-in.
 * The password is checked by the backend; on success its JWT becomes the
 * httpOnly session cookie.
 */
export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return NextResponse.json({ error: 'Cross-site request refused' }, { status: 403 })
  }
  const body = await req.json().catch(() => null)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  }

  const meta = await getRequestMeta()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (meta.ip !== 'unknown') headers['X-Forwarded-For'] = meta.ip
  Object.assign(headers, visitorIpHeaders(meta.ip))

  let lastError = 'Invalid email or password'
  let lastStatus = 401
  let token: string | null = null
  try {
    for (const kind of ['staff', 'client'] as const) {
      const res = await fetch(backendUrl(`/api/v1/auth/${kind}/login`), {
        method: 'POST',
        headers,
        body: JSON.stringify({ email, password }),
        cache: 'no-store',
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && typeof data.access_token === 'string') {
        token = data.access_token
        break
      }
      // 429 (rate limit) and 423 (locked) must reach the user as-is.
      if (res.status !== 401) {
        lastStatus = res.status
        lastError = typeof data.detail === 'string' ? data.detail : 'Sign-in failed'
        break
      }
    }
  } catch {
    return NextResponse.json(
      { error: 'The server is temporarily unreachable. Please try again in a moment.' },
      { status: 502 }
    )
  }

  const session = token ? await sessionFromToken(token) : null
  if (!token || !session) {
    return NextResponse.json({ error: lastError }, { status: lastStatus })
  }
  await createSession(token)
  const ctx = await buildAuthContext(session.user, session.session)
  await logAudit({
    actorId: session.user.id,
    action: AUDIT_ACTIONS.LOGIN,
    resource: 'auth',
    ip: meta.ip,
    userAgent: meta.userAgent,
  })
  return NextResponse.json({ user: ctx.user, context: ctx })
}
