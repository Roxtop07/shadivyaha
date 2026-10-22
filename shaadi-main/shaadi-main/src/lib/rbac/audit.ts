/**
 * In-memory Audit Trail — records sensitive operations safely without a DB.
 */

import { MOCK_AUDITS, type MockAudit } from '../mockDb'

export interface AuditEntry {
  actorId: string | null
  action: string
  resource: string
  resourceId?: string | null
  weddingId?: string | null
  departmentId?: string | null
  ip?: string | null
  userAgent?: string | null
  oldValue?: string | null
  newValue?: string | null
}

export const AUDIT_ACTIONS = {
  LOGIN: 'LOGIN',
  LOGIN_FAILED: 'LOGIN_FAILED',
  LOGOUT: 'LOGOUT',
  SIGNUP: 'SIGNUP',
  WEDDING_SWITCH: 'WEDDING_SWITCH',
  GUEST_CREATE: 'GUEST_CREATE',
  GUEST_UPDATE: 'GUEST_UPDATE',
  GUEST_DELETE: 'GUEST_DELETE',
  GUEST_VIEW: 'GUEST_VIEW',
  GUEST_EXPORT: 'GUEST_EXPORT',
  GOVT_ID_ACCESS: 'GOVT_ID_ACCESS',
  GOVT_ID_UPLOAD: 'GOVT_ID_UPLOAD',
  TRAVEL_UPDATE: 'TRAVEL_UPDATE',
  ROOM_ASSIGN: 'ROOM_ASSIGN',
  ROLE_ASSIGN: 'ROLE_ASSIGN',
  ROLE_REVOKE: 'ROLE_REVOKE',
  PERMISSION_GRANT: 'PERMISSION_GRANT',
  USER_SUSPEND: 'USER_SUSPEND',
  USER_ACTIVATE: 'USER_ACTIVATE',
  BROADCAST_SEND: 'BROADCAST_SEND',
  ACCESS_DENIED: 'ACCESS_DENIED',
} as const

export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    const newEntry: MockAudit = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorId: entry.actorId,
      action: entry.action,
      resource: entry.resource,
      resourceId: entry.resourceId ?? null,
      weddingId: entry.weddingId ?? null,
      departmentId: entry.departmentId ?? null,
      ip: entry.ip ?? '127.0.0.1',
      oldValue: entry.oldValue ?? null,
      newValue: entry.newValue ?? null,
      createdAt: new Date().toISOString(),
      actor: null,
    }
    MOCK_AUDITS.unshift(newEntry)
    if (MOCK_AUDITS.length > 200) {
      MOCK_AUDITS.pop()
    }
  } catch (err) {
    console.error('[audit] failed to write entry', err)
  }
}
