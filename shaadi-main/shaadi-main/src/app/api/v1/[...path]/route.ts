/**
 * Same-origin proxy from the browser to the FastAPI backend (/api/v1/*).
 *
 * The browser never holds the JWT: this handler reads it from the httpOnly
 * session cookie and adds the Authorization header. Login responses are
 * intercepted here — the token is stored in the cookie and stripped from the
 * JSON the page receives.
 */

import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  ACTIVE_WEDDING_COOKIE,
  SESSION_COOKIE,
  backendUrl,
  isTrustedOrigin,
  sessionCookieOptions,
  visitorIpHeaders,
} from '@/lib/api/backend'

type RouteCtx = { params: Promise<{ path: string[] }> }

/** Backend endpoints whose response carries a new session token. */
const LOGIN_PATHS = new Set(['auth/staff/login', 'auth/client/login', 'auth/guest/otp/verify'])

const FORWARD_REQUEST_HEADERS = ['content-type', 'accept', 'accept-language']
const FORWARD_RESPONSE_HEADERS = ['content-type', 'content-disposition', 'retry-after', 'cache-control']

async function proxy(req: NextRequest, route: RouteCtx): Promise<Response> {
  if (!isTrustedOrigin(req)) {
    return NextResponse.json({ detail: 'Cross-site request refused' }, { status: 403 })
  }

  const { path } = await route.params
  if (path.some((seg) => seg === '..' || seg === '.' || seg === '')) {
    return NextResponse.json({ detail: 'Not found' }, { status: 404 })
  }
  const subPath = path.join('/')
  const target = backendUrl(`/api/v1/${path.map(encodeURIComponent).join('/')}${req.nextUrl.search}`)

  const headers = new Headers()
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = req.headers.get(name)
    if (value) headers.set(name, value)
  }
  // The backend rate-limits logins per visitor IP. Netlify sets
  // x-nf-client-connection-ip itself, so prefer it over a header a visitor can fake.
  const forwardedFor =
    req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwardedFor) headers.set('x-forwarded-for', forwardedFor)
  for (const [name, value] of Object.entries(visitorIpHeaders(forwardedFor))) headers.set(name, value)

  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) headers.set('authorization', `Bearer ${token}`)

  const method = req.method.toUpperCase()
  let upstream: Response
  try {
    upstream = await fetch(target, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : await req.arrayBuffer(),
      cache: 'no-store',
      redirect: 'manual',
    })
  } catch {
    return NextResponse.json(
      { detail: 'The server is temporarily unreachable. Please try again in a moment.' },
      { status: 502 }
    )
  }

  if (LOGIN_PATHS.has(subPath) && upstream.ok) {
    const data = await upstream.json()
    const { access_token: accessToken, ...rest } = data ?? {}
    const res = NextResponse.json(rest, { status: upstream.status })
    if (typeof accessToken === 'string' && accessToken) {
      res.cookies.set(SESSION_COOKIE, accessToken, sessionCookieOptions)
      res.cookies.delete(ACTIVE_WEDDING_COOKIE)
    }
    return res
  }

  const resHeaders = new Headers()
  for (const name of FORWARD_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) resHeaders.set(name, value)
  }
  return new Response(upstream.status === 204 ? null : await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: resHeaders,
  })
}

export const GET = proxy
export const POST = proxy
export const PUT = proxy
export const PATCH = proxy
export const DELETE = proxy
