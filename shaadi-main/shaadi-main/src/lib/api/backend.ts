/**
 * Server-only access to the FastAPI backend.
 *
 * The backend JWT lives in an httpOnly cookie that browser JavaScript cannot
 * read. Route handlers forward it as a Bearer token; nothing else is ever
 * used to authenticate, so a request with no cookie reaches the backend with
 * no credentials and gets a 401.
 */

/** Base URL of the FastAPI backend, without a trailing slash. */
export const BACKEND_URL = (process.env.BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

export const SESSION_COOKIE = 'sv_session'
export const ACTIVE_WEDDING_COOKIE = 'sv_wedding'

/** Matches the longest backend token TTL (guest tokens, 72h). */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 72

export function backendUrl(path: string): string {
  return `${BACKEND_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

/**
 * Hosts like Vercel overwrite X-Forwarded-For with this server's address, so
 * the backend's per-visitor login limit would lump everyone together. Pass the
 * visitor's IP in a header the backend trusts only with the shared secret.
 */
export function visitorIpHeaders(ip: string | null | undefined): Record<string, string> {
  const secret = process.env.PROXY_SHARED_SECRET
  if (!secret || !ip || ip === 'unknown') return {}
  return { 'x-sv-proxy-secret': secret, 'x-sv-client-ip': ip }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  // Secure whenever the public site is https; plain-http local runs must still sign in.
  secure: (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://'),
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * CSRF guard for cookie-authenticated requests. A state-changing request must
 * come from a page on this site: browsers always send Origin on cross-site
 * POST/PATCH/DELETE, so a foreign or missing Origin is refused.
 */
export function isTrustedOrigin(req: Request): boolean {
  if (SAFE_METHODS.has(req.method.toUpperCase())) return true
  const fetchSite = req.headers.get('sec-fetch-site')
  if (fetchSite && fetchSite !== 'same-origin') return false
  const origin = req.headers.get('origin')
  if (!origin) return false
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/**
 * Mock data stands in for the backend only when explicitly allowed. In
 * production a backend failure must surface as an error, never as fake guests.
 */
export function mockFallbackAllowed(): boolean {
  return process.env.ALLOW_MOCK_FALLBACK === 'true' && process.env.NODE_ENV !== 'production'
}
