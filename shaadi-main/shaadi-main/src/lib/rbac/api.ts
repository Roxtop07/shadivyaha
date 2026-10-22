/**
 * Route-handler guard — wraps an API handler with
 * authenticate → authorize → respond(401/403) semantics.
 *
 * Usage:
 *   export const GET = withAuth(async (ctx, req) => { ... })
 */

import { NextRequest, NextResponse } from 'next/server'
import { isTrustedOrigin } from '../api/backend'
import { getRequestMeta, getSession } from './auth'
import { buildAuthContext, HttpError, type AuthContext } from './authorize'
import { logAudit, AUDIT_ACTIONS } from './audit'

export type AuthedHandler<C = any> = (
  ctx: AuthContext,
  req: NextRequest,
  meta: { ip: string; userAgent: string },
  route: C
) => Promise<NextResponse | Response>

export function withAuth<C = any>(handler: AuthedHandler<C>) {
  return async (req: NextRequest, route: C): Promise<NextResponse | Response> => {
    try {
      if (!isTrustedOrigin(req)) {
        return NextResponse.json({ error: 'Cross-site request refused' }, { status: 403 })
      }
      const session = await getSession()
      if (!session) {
        return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 })
      }
      const ctx = await buildAuthContext(session.user, session.session)
      const meta = await getRequestMeta()
      return await handler(ctx, req, meta, route)
    } catch (err) {
      if (err instanceof HttpError) {
        return NextResponse.json({ error: err.message }, { status: err.status })
      }
      console.error('[api] unhandled error', err)
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
  }
}

/** Deny + record the attempt in the audit trail. */
export async function denyWithAudit(
  ctx: AuthContext,
  permission: string,
  resource: string,
  meta: { ip: string; userAgent: string }
): Promise<NextResponse> {
  await logAudit({
    actorId: ctx.user.id,
    action: AUDIT_ACTIONS.ACCESS_DENIED,
    resource,
    weddingId: ctx.activeWeddingId,
    ip: meta.ip,
    userAgent: meta.userAgent,
    newValue: `permission:${permission}`,
  })
  return NextResponse.json(
    { error: `Missing permission: ${permission}` },
    { status: 403 }
  )
}
