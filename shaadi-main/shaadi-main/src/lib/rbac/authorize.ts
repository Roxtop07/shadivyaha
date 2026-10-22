/**
 * Authorization context — derived from the backend principal.
 *
 * The backend is the security boundary: it re-checks role and wedding scope on
 * every call. This context drives the dashboard UI and the few Next.js-only
 * routes, so it must never grant more than the backend token carries.
 */

import { backendUrl } from '../api/backend'
import { ROLE_MAP, resolveDashboardProfile } from './roles'
import type { BackendPrincipal, SessionRecord, SessionUser } from './auth'
import type { AuthContextData, WeddingMembership } from './types'

export type { WeddingMembership } from './types'
export type AuthContext = AuthContextData

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'HttpError'
  }
}

/** Check if context holds permission. */
export function can(ctx: AuthContext, permission: string): boolean {
  return ctx.effectivePermissions.includes(permission)
}

export function requirePermission(ctx: AuthContext, permission: string): void {
  if (!can(ctx, permission)) {
    throw new HttpError(403, `Missing permission: ${permission}`)
  }
}

export function requireWeddingScope(ctx: AuthContext, weddingId?: string | null): string {
  const target = weddingId ?? ctx.activeWeddingId
  if (!target) throw new HttpError(400, 'weddingId required')
  if (ctx.isPlatformAdmin) return target
  if (!ctx.memberships.some((m) => m.weddingId === target)) {
    throw new HttpError(403, 'Forbidden: cross-wedding access denied')
  }
  return target
}

export function requireGuestOwnership(ctx: AuthContext, guestRecordId: string): void {
  if (!ctx.isGuest) return
  if (ctx.guestRecordId !== guestRecordId) {
    throw new HttpError(403, 'Forbidden: cannot access another guest record')
  }
}

/** Backend staff role → dashboard role. Unknown roles get read-only access. */
const STAFF_ROLE_TO_FRONTEND: Record<string, string> = {
  owner: 'SUPER_ADMIN',
  coordinator: 'WEDDING_COORDINATOR',
  hospitality: 'HOSPITALITY_HEAD',
  vendor_manager: 'VENDOR_MANAGER',
  department_staff: 'DEPARTMENT_STAFF',
}

export function frontendRoleFor(principal: BackendPrincipal): string {
  if (principal.kind === 'guest') return 'GUEST'
  if (principal.kind === 'client') return 'READ_ONLY'
  return STAFF_ROLE_TO_FRONTEND[(principal.role || '').toLowerCase()] ?? 'READ_ONLY'
}

interface BackendEvent {
  id: string
  name: string
  code?: string | null
  primary_city?: string | null
  start_date?: string | null
}

const EVENTS_TTL_MS = 30_000
const eventsCache = new Map<string, { events: BackendEvent[]; expiresAt: number }>()

async function fetchEvents(session: SessionRecord): Promise<BackendEvent[]> {
  const cached = eventsCache.get(session.token)
  if (cached && cached.expiresAt > Date.now()) return cached.events

  const auth = { Authorization: `Bearer ${session.token}` }
  let events: BackendEvent[] = []
  try {
    if (session.principal.kind === 'staff') {
      const res = await fetch(backendUrl('/api/v1/admin/events'), { headers: auth, cache: 'no-store' })
      if (res.ok) events = await res.json()
    } else if (session.principal.kind === 'guest') {
      const res = await fetch(backendUrl('/api/v1/portal/overview'), { headers: auth, cache: 'no-store' })
      if (res.ok) {
        const overview = await res.json()
        events = [
          {
            id: overview.event.id,
            name: overview.event.name,
            code: overview.event.code,
            primary_city: overview.event.primary_city,
            start_date: overview.event.start_date,
          },
        ]
      }
    }
  } catch {
    // Backend unreachable: the context has no weddings and pages show their empty state.
  }
  if (eventsCache.size > 1000) eventsCache.clear()
  eventsCache.set(session.token, { events, expiresAt: Date.now() + EVENTS_TTL_MS })
  return events
}

/** Build the complete authorization context for a signed-in user. */
export async function buildAuthContext(
  user: SessionUser,
  session: SessionRecord
): Promise<AuthContext> {
  const roleKey = frontendRoleFor(session.principal)
  const permissions = ROLE_MAP[roleKey]?.permissions ?? []
  const events = await fetchEvents(session)

  const memberships: WeddingMembership[] = events.map((ev) => ({
    weddingId: ev.id,
    name: ev.name,
    slug: (ev.code || ev.id).toLowerCase(),
    city: ev.primary_city || '',
    date: ev.start_date || '',
    roleKeys: [roleKey],
    permissions,
    departments: [],
  }))

  const requested = session.activeWeddingId
  const active =
    memberships.find((m) => m.weddingId === requested) ?? memberships[0] ?? null
  const isGuest = session.principal.kind === 'guest'

  return {
    user,
    activeWeddingId: active?.weddingId ?? null,
    activeWedding: active
      ? { id: active.weddingId, name: active.name, slug: active.slug, city: active.city, date: active.date }
      : null,
    memberships,
    globalPermissions: roleKey === 'SUPER_ADMIN' ? permissions : [],
    effectivePermissions: permissions,
    activeRoleKeys: [roleKey],
    availableRoles: [roleKey],
    dashboardProfile: resolveDashboardProfile([roleKey]),
    isPlatformAdmin: roleKey === 'SUPER_ADMIN',
    isGuest,
    guestRecordId: isGuest ? session.principal.id : null,
  }
}

/** Authenticate + authorize that the user holds a specific permission. */
export async function authorizePermission(
  ctx: AuthContext,
  permissionKey: string
): Promise<void> {
  if (!ctx.effectivePermissions.includes(permissionKey)) {
    throw new HttpError(403, `Forbidden: missing permission ${permissionKey}`)
  }
}

/** Authorize that the user has access to the requested wedding. */
export async function authorizeWeddingScope(
  ctx: AuthContext,
  weddingId: string
): Promise<void> {
  if (ctx.isPlatformAdmin) return
  const allowed = ctx.memberships.some((m) => m.weddingId === weddingId)
  if (!allowed) {
    throw new HttpError(403, 'Forbidden: cross-wedding access denied')
  }
}
