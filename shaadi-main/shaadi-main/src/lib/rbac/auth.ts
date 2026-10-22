/**
 * Session authentication backed by the FastAPI backend.
 *
 * The session cookie holds the backend-issued JWT (httpOnly, never readable by
 * browser JavaScript). A session exists only when the backend accepts that
 * token on /auth/me — there is no fallback user, no unsigned token decoding,
 * and passwords are checked by the backend alone (bcrypt).
 */

import { cookies, headers } from 'next/headers'
import {
  ACTIVE_WEDDING_COOKIE,
  SESSION_COOKIE,
  backendUrl,
  sessionCookieOptions,
} from '../api/backend'

export { SESSION_COOKIE }

export async function getRequestMeta(): Promise<{ ip: string; userAgent: string }> {
  try {
    const h = await headers()
    // Netlify sets x-nf-client-connection-ip itself; a visitor can't fake it.
    const ip =
      h.get('x-nf-client-connection-ip') ||
      h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      h.get('x-real-ip') ||
      'unknown'
    const userAgent = h.get('user-agent') || 'unknown'
    return { ip, userAgent }
  } catch {
    return { ip: 'unknown', userAgent: 'unknown' }
  }
}

/** The decoded token as the backend reports it on GET /api/v1/auth/me. */
export interface BackendPrincipal {
  kind: 'staff' | 'client' | 'guest'
  id: string
  label: string
  email?: string | null
  organization_id: string
  scopes: string[]
  role?: string | null
  event_id?: string | null
}

export interface SessionUser {
  id: string
  email: string
  name: string
  phone: string | null
  status: string
}

export interface SessionRecord {
  id: string
  token: string
  userId: string
  activeWeddingId: string | null
  principal: BackendPrincipal
}

// Short cache so a page that fires several API calls checks the token once.
const PRINCIPAL_TTL_MS = 30_000
const principalCache = new Map<string, { principal: BackendPrincipal; expiresAt: number }>()

async function fetchPrincipal(token: string): Promise<BackendPrincipal | null> {
  const cached = principalCache.get(token)
  if (cached && cached.expiresAt > Date.now()) return cached.principal

  try {
    const res = await fetch(backendUrl('/api/v1/auth/me'), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
    if (!res.ok) {
      principalCache.delete(token)
      return null
    }
    const principal = (await res.json()) as BackendPrincipal
    if (principalCache.size > 1000) principalCache.clear()
    principalCache.set(token, { principal, expiresAt: Date.now() + PRINCIPAL_TTL_MS })
    return principal
  } catch {
    return null
  }
}

/** Store a backend-issued token as the session. Call only from route handlers. */
export async function createSession(token: string): Promise<void> {
  const store = await cookies()
  store.set(SESSION_COOKIE, token, sessionCookieOptions)
  store.delete(ACTIVE_WEDDING_COOKIE)
}

export async function destroySession(): Promise<void> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) principalCache.delete(token)
  store.delete(SESSION_COOKIE)
  store.delete(ACTIVE_WEDDING_COOKIE)
  // Legacy cookies from the earlier client-side token storage.
  store.delete('sv_jwt_token')
  store.delete('shadi_token')
}

export async function getSession(): Promise<{ user: SessionUser; session: SessionRecord } | null> {
  let token: string | undefined
  let activeWeddingId: string | undefined
  try {
    const store = await cookies()
    token = store.get(SESSION_COOKIE)?.value
    activeWeddingId = store.get(ACTIVE_WEDDING_COOKIE)?.value
  } catch {
    return null
  }
  if (!token) return null
  return sessionFromToken(token, activeWeddingId ?? null)
}

/** Resolve a backend token to a session, or null if the backend rejects it. */
export async function sessionFromToken(
  token: string,
  activeWeddingId: string | null = null
): Promise<{ user: SessionUser; session: SessionRecord } | null> {
  const principal = await fetchPrincipal(token)
  if (!principal) return null

  const user: SessionUser = {
    id: principal.id,
    email: principal.email || '',
    name: principal.label,
    phone: null,
    status: 'ACTIVE',
  }
  return {
    user,
    session: {
      id: principal.id,
      token,
      userId: principal.id,
      // A guest token is bound to one wedding; staff may switch.
      activeWeddingId:
        principal.kind === 'guest' ? principal.event_id ?? null : activeWeddingId ?? principal.event_id ?? null,
      principal,
    },
  }
}

export async function setActiveWedding(weddingId: string): Promise<void> {
  const store = await cookies()
  store.set(ACTIVE_WEDDING_COOKIE, weddingId, sessionCookieOptions)
}
