/**
 * Client-safe shared types for the RBAC system.
 * (No server imports here — this file is safe for client bundles.)
 */

export type DashboardProfile =
  | 'platform'
  | 'wedding-admin'
  | 'planner'
  | 'coordinator'
  | 'department-head'
  | 'department-staff'
  | 'travel-manager'
  | 'travel-staff'
  | 'guest'
  | 'read-only'

export interface WeddingMembership {
  weddingId: string
  name: string
  slug: string
  city: string
  date: string
  roleKeys: string[]
  permissions: string[]
  departments: Array<{ departmentId: string; type: string; name: string; roleKey: string }>
}

export interface AuthContextData {
  user: { id: string; email: string; name: string; phone: string | null; status: string }
  activeWeddingId: string | null
  activeWedding: { id: string; name: string; slug: string; city: string; date: string } | null
  memberships: WeddingMembership[]
  globalPermissions: string[]
  effectivePermissions: string[]
  activeRoleKeys: string[]
  availableRoles?: string[]
  dashboardProfile: DashboardProfile
  isPlatformAdmin: boolean
  isGuest: boolean
  guestRecordId: string | null
}
