import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { SESSION_COOKIE } from './backend'

/**
 * Authorization headers for a FastAPI call made on behalf of the signed-in user.
 *
 * Only the user's own session cookie is used. There is deliberately no shared
 * service account: the backend decides what this user may see, so one
 * wedding's staff can never read another wedding's data through this proxy.
 */
export async function getBackendAuthHeadersAsync(req?: NextRequest): Promise<Record<string, string>> {
  const token = await getBackendToken(req)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function getBackendAuthHeaders(req: NextRequest): Record<string, string> {
  const token = req.cookies.get(SESSION_COOKIE)?.value
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/** The signed-in user's backend JWT, or '' when there is no session. */
export async function getBackendToken(req?: NextRequest): Promise<string> {
  if (req) return req.cookies.get(SESSION_COOKIE)?.value ?? ''
  try {
    return (await cookies()).get(SESSION_COOKIE)?.value ?? ''
  } catch {
    return ''
  }
}
