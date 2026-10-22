/**
 * ShadiVyaha role catalog. Every role references permission keys from the
 * registry. Roles are assigned per user WITH a scope:
 *
 *   PLATFORM roles  → no wedding scope (global)
 *   WEDDING roles   → scoped to one wedding
 *   DEPARTMENT roles → scoped to one department inside one wedding
 *   TRAVEL roles    → scoped to the travel desk of one wedding
 *   GUEST roles     → scoped to the guest's own record
 *
 * A user may hold multiple roles; effective permissions are the UNION of all
 * non-expired role grants + non-expired temporary permission grants.
 */

import { ALL_PERMISSION_KEYS, GUEST_SELF_PERMISSIONS, VIEW_ONLY_PERMISSIONS } from './permissions'

export type RoleTier =
  | 'PLATFORM'
  | 'WEDDING'
  | 'DEPARTMENT'
  | 'TRAVEL'
  | 'GUEST'
  | 'OTHER'

export interface RoleDef {
  key: string
  name: string
  tier: RoleTier
  description: string
  permissions: string[]
}

/** Permissions a wedding-tier administrator holds inside their wedding. */
const WEDDING_ADMIN_PERMISSIONS = [
  'guest.view', 'guest.create', 'guest.update', 'guest.delete', 'guest.assign', 'guest.export',
  'guest.govt_id.view', 'guest.govt_id.download', 'guest.govt_id.upload', 'guest.govt_id.delete',
  'travel.view', 'travel.manage', 'travel.assign', 'travel.update',
  'hospitality.view', 'hospitality.manage', 'rooms.assign',
  'department.view', 'department.manage',
  'reports.view', 'reports.export',
  'showflow.view', 'showflow.manage',
  'minutes.view', 'minutes.manage',
  'broadcast.view', 'broadcast.send',
  'templates.view', 'templates.manage',
  'task.view', 'task.create', 'task.update', 'task.delete', 'task.assign',
  'audit.view',
  'user.view', 'user.create', 'user.update', 'user.suspend', 'user.activate',
  'role.assign', 'role.revoke',
  'wedding.view', 'wedding.update', 'wedding.manage',
]

const WEDDING_PLANNER_PERMISSIONS = [
  'guest.view', 'guest.create', 'guest.update', 'guest.export',
  'travel.view', 'hospitality.view', 'rooms.assign', 'department.view',
  'reports.view', 'reports.export',
  'showflow.view', 'showflow.manage',
  'minutes.view', 'minutes.manage',
  'broadcast.view', 'broadcast.send',
  'templates.view', 'templates.manage',
  'task.view', 'task.create', 'task.update', 'task.assign',
  'audit.view', 'wedding.view', 'wedding.update',
]

// Coordinator desk: guests & RSVP, timeline, tasks, minutes, guest messaging.
// Sees departments; only the master creates or edits them.
const WEDDING_COORDINATOR_PERMISSIONS = [
  'guest.view', 'guest.create', 'guest.update', 'guest.export',
  'department.view',
  'broadcast.view', 'broadcast.send',
  'showflow.view', 'showflow.manage',
  'minutes.view', 'minutes.manage',
  'task.view', 'task.create', 'task.update', 'task.delete', 'task.assign',
  'wedding.view',
]

const EVENT_MANAGER_PERMISSIONS = [
  'guest.view', 'travel.view', 'hospitality.view', 'department.view',
  'showflow.view', 'showflow.manage', 'minutes.view',
  'broadcast.view', 'broadcast.send',
  'task.view', 'task.create', 'task.update', 'task.assign',
  'wedding.view',
]

const DEPARTMENT_HEAD_PERMISSIONS = [
  'guest.view', 'guest.update',
  'department.view', 'department.manage',
  'travel.view', 'hospitality.view',
  'reports.view', 'showflow.view', 'minutes.view', 'broadcast.view',
  'templates.view',
  'task.view', 'task.create', 'task.update', 'task.delete', 'task.assign',
  'audit.view', 'wedding.view',
]

const DEPARTMENT_MANAGER_PERMISSIONS = [
  'guest.view',
  'department.view', 'department.manage',
  'travel.view', 'hospitality.view',
  'reports.view', 'showflow.view', 'minutes.view', 'broadcast.view',
  'templates.view',
  'task.view', 'task.create', 'task.update', 'task.assign',
  'wedding.view',
]

// Department team member: their department's tasks and the wedding timeline only.
const DEPARTMENT_STAFF_PERMISSIONS = [
  'department.view',
  'showflow.view',
  'task.view', 'task.create', 'task.update',
  'wedding.view',
]

const PHOTO_HEAD_PERMISSIONS = [
  'department.view', 'department.manage',
  'showflow.view', 'showflow.manage',
  'guest.view',
  'reports.view',
  'task.view', 'task.create', 'task.update', 'task.delete', 'task.assign',
  'wedding.view',
]

const PHOTO_STAFF_PERMISSIONS = [
  'department.view',
  'showflow.view',
  'task.view', 'task.update',
  'wedding.view',
]

const TRAVEL_MANAGER_PERMISSIONS = [
  'guest.view',
  'travel.view', 'travel.manage', 'travel.assign', 'travel.update',
  'hospitality.view', 'rooms.assign',
  'department.view',
  'reports.view', 'reports.export',
  'task.view', 'task.create', 'task.update',
  'audit.view', 'wedding.view', 'wedding.update',
]

const TRAVEL_STAFF_PERMISSIONS = [
  'travel.view',
  'travel.update',
  'guest.view',
  'task.view', 'task.update',
  'wedding.view',
]

// Hospitality desk: rooms, travel desk and vehicle master, with the timeline.
const HOSPITALITY_HEAD_PERMISSIONS = [
  'hospitality.view', 'hospitality.manage', 'rooms.assign',
  'travel.view', 'travel.manage', 'travel.assign', 'travel.update',
  'fleet.view', 'fleet.manage',
  'showflow.view',
  'task.view', 'task.create', 'task.update',
  'wedding.view',
]

// Vendor desk: vendor directory, per-wedding selection, payments, procurement.
const VENDOR_MANAGER_PERMISSIONS = [
  'vendor.view', 'vendor.manage',
  'showflow.view',
  'task.view', 'task.create', 'task.update',
  'wedding.view',
]

const HOSPITALITY_STAFF_PERMISSIONS = [
  'guest.view',
  'hospitality.view', 'rooms.assign',
  'department.view',
  'travel.view',
  'showflow.view', 'minutes.view',
  'task.view', 'task.update',
  'wedding.view',
]

const AUDITOR_PERMISSIONS = [
  ...VIEW_ONLY_PERMISSIONS,
  'audit.export', 'user.view',
]

const PLATFORM_ADMIN_PERMISSIONS = ALL_PERMISSION_KEYS.filter(
  (k) => k !== 'platform.settings'
)

const SUPPORT_ADMIN_PERMISSIONS = [
  'platform.users', 'user.view', 'user.suspend', 'user.activate',
  'audit.view', 'wedding.view', 'guest.view', 'travel.view',
  'hospitality.view', 'department.view', 'task.view',
]

export const ROLES: RoleDef[] = [
  // ---------- PLATFORM ----------
  {
    key: 'SUPER_ADMIN',
    name: 'Super Admin',
    tier: 'PLATFORM',
    description: 'Unrestricted platform access across every wedding, department and system setting',
    permissions: ALL_PERMISSION_KEYS,
  },
  {
    key: 'PLATFORM_ADMIN',
    name: 'Platform Admin',
    tier: 'PLATFORM',
    description: 'Platform administration without system-settings control',
    permissions: PLATFORM_ADMIN_PERMISSIONS,
  },
  {
    key: 'SUPPORT_ADMIN',
    name: 'Support Admin',
    tier: 'PLATFORM',
    description: 'Read-heavy support access for troubleshooting customer issues',
    permissions: SUPPORT_ADMIN_PERMISSIONS,
  },

  // ---------- WEDDING ----------
  { key: 'WEDDING_ADMIN', name: 'Wedding Admin', tier: 'WEDDING', description: 'Full control of one wedding (owner authority)', permissions: WEDDING_ADMIN_PERMISSIONS },
  { key: 'PLANNER', name: 'Planner', tier: 'WEDDING', description: 'Ceremony run-of-show, timelines, and guest coordination', permissions: WEDDING_PLANNER_PERMISSIONS },
  { key: 'WEDDING_PLANNER', name: 'Wedding Planner', tier: 'WEDDING', description: 'Planning and coordination for one wedding', permissions: WEDDING_PLANNER_PERMISSIONS },
  { key: 'WEDDING_COORDINATOR', name: 'Wedding Coordinator', tier: 'WEDDING', description: 'Operational coordination for one wedding', permissions: WEDDING_COORDINATOR_PERMISSIONS },
  { key: 'VENDOR_MANAGER', name: 'Vendor Manager', tier: 'WEDDING', description: 'Vendors, quotes, payments and procurement', permissions: VENDOR_MANAGER_PERMISSIONS },
  { key: 'EVENT_MANAGER', name: 'Event Manager', tier: 'WEDDING', description: 'Runs events and showflow for one wedding', permissions: EVENT_MANAGER_PERMISSIONS },

  // ---------- DEPARTMENT (generic) ----------
  { key: 'DEPARTMENT_HEAD', name: 'Department Head', tier: 'DEPARTMENT', description: 'Leads one department inside a wedding', permissions: DEPARTMENT_HEAD_PERMISSIONS },
  { key: 'DEPARTMENT_MANAGER', name: 'Department Manager', tier: 'DEPARTMENT', description: 'Manages one department inside a wedding', permissions: DEPARTMENT_MANAGER_PERMISSIONS },
  { key: 'DEPARTMENT_STAFF', name: 'Department Staff', tier: 'DEPARTMENT', description: 'Executes assigned work inside one department', permissions: DEPARTMENT_STAFF_PERMISSIONS },

  // ---------- DEPARTMENT-SPECIFIC (same matrix, fixed department type) ----------
  { key: 'PHOTO_HEAD', name: 'Photo Head', tier: 'DEPARTMENT', description: 'Leads photography deliverables and shot lists', permissions: PHOTO_HEAD_PERMISSIONS },
  { key: 'PHOTO_STAFF', name: 'Photo Staff', tier: 'DEPARTMENT', description: 'Executes assigned photo cues and tasks', permissions: PHOTO_STAFF_PERMISSIONS },
  { key: 'HOSPITALITY_HEAD', name: 'Hospitality Head', tier: 'DEPARTMENT', description: 'Leads hospitality and rooms', permissions: HOSPITALITY_HEAD_PERMISSIONS },
  { key: 'HOSPITALITY_STAFF', name: 'Hospitality Staff', tier: 'DEPARTMENT', description: 'Front-desk and room service staff', permissions: HOSPITALITY_STAFF_PERMISSIONS },
  { key: 'LOGISTICS_HEAD', name: 'Logistics Head', tier: 'DEPARTMENT', description: 'Leads logistics and fleet', permissions: DEPARTMENT_HEAD_PERMISSIONS },
  { key: 'LOGISTICS_STAFF', name: 'Logistics Staff', tier: 'DEPARTMENT', description: 'Logistics runner for the wedding', permissions: DEPARTMENT_STAFF_PERMISSIONS },
  { key: 'DECOR_HEAD', name: 'Decor Head', tier: 'DEPARTMENT', description: 'Leads decor and stage', permissions: DEPARTMENT_HEAD_PERMISSIONS },
  { key: 'DECOR_STAFF', name: 'Decor Staff', tier: 'DEPARTMENT', description: 'Decor and stage crew', permissions: DEPARTMENT_STAFF_PERMISSIONS },
  { key: 'CATERING_HEAD', name: 'Catering Head', tier: 'DEPARTMENT', description: 'Leads catering and banquets', permissions: DEPARTMENT_HEAD_PERMISSIONS },
  { key: 'CATERING_STAFF', name: 'Catering Staff', tier: 'DEPARTMENT', description: 'Banquet service crew', permissions: DEPARTMENT_STAFF_PERMISSIONS },
  { key: 'ENTERTAINMENT_HEAD', name: 'Entertainment Head', tier: 'DEPARTMENT', description: 'Leads entertainment and show', permissions: DEPARTMENT_HEAD_PERMISSIONS },
  { key: 'ENTERTAINMENT_STAFF', name: 'Entertainment Staff', tier: 'DEPARTMENT', description: 'Performer and stage crew', permissions: DEPARTMENT_STAFF_PERMISSIONS },

  // ---------- TRAVEL ----------
  { key: 'TRAVEL_MANAGER', name: 'Travel Manager', tier: 'TRAVEL', description: 'Runs the travel desk and fleet for one wedding', permissions: TRAVEL_MANAGER_PERMISSIONS },
  { key: 'TRAVEL_STAFF', name: 'Travel Staff', tier: 'TRAVEL', description: 'Handles assigned pickups and routes', permissions: TRAVEL_STAFF_PERMISSIONS },

  // ---------- GUEST ----------
  { key: 'GUEST', name: 'Guest', tier: 'GUEST', description: 'Guest-facing account (own data only)', permissions: GUEST_SELF_PERMISSIONS },
  { key: 'VIP_GUEST', name: 'VIP Guest', tier: 'GUEST', description: 'VIP guest account (own data plus any explicitly granted VIP features)', permissions: GUEST_SELF_PERMISSIONS },

  // ---------- OTHER ----------
  { key: 'READ_ONLY', name: 'Read Only', tier: 'OTHER', description: 'View-only stakeholder access', permissions: VIEW_ONLY_PERMISSIONS },
  { key: 'AUDITOR', name: 'Auditor', tier: 'OTHER', description: 'Compliance reviewer with export rights', permissions: AUDITOR_PERMISSIONS },
]

export const ROLE_MAP: Record<string, RoleDef> = Object.fromEntries(
  ROLES.map((r) => [r.key, r])
)

/** Dashboard profile resolution — highest privilege wins. */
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

const PROFILE_ORDER: DashboardProfile[] = [
  'platform',
  'wedding-admin',
  'planner',
  'coordinator',
  'department-head',
  'travel-manager',
  'department-staff',
  'travel-staff',
  'read-only',
  'guest',
]

const ROLE_TO_PROFILE: Record<string, DashboardProfile> = {
  SUPER_ADMIN: 'platform',
  PLATFORM_ADMIN: 'platform',
  SUPPORT_ADMIN: 'platform',
  WEDDING_ADMIN: 'wedding-admin',
  PLANNER: 'planner',
  WEDDING_PLANNER: 'planner',
  WEDDING_COORDINATOR: 'coordinator',
  EVENT_MANAGER: 'coordinator',
  VENDOR_MANAGER: 'coordinator',
  DEPARTMENT_HEAD: 'department-head',
  DEPARTMENT_MANAGER: 'department-head',
  PHOTO_HEAD: 'department-head',
  HOSPITALITY_HEAD: 'department-head',
  LOGISTICS_HEAD: 'department-head',
  DECOR_HEAD: 'department-head',
  CATERING_HEAD: 'department-head',
  ENTERTAINMENT_HEAD: 'department-head',
  DEPARTMENT_STAFF: 'department-staff',
  PHOTO_STAFF: 'department-staff',
  HOSPITALITY_STAFF: 'department-staff',
  LOGISTICS_STAFF: 'department-staff',
  DECOR_STAFF: 'department-staff',
  CATERING_STAFF: 'department-staff',
  ENTERTAINMENT_STAFF: 'department-staff',
  TRAVEL_MANAGER: 'travel-manager',
  TRAVEL_STAFF: 'travel-staff',
  GUEST: 'guest',
  VIP_GUEST: 'guest',
  READ_ONLY: 'read-only',
  AUDITOR: 'read-only',
}

/** Resolve the dashboard profile from a set of active role keys. */
export function resolveDashboardProfile(roleKeys: string[]): DashboardProfile {
  let best: DashboardProfile | null = null
  let bestIndex = PROFILE_ORDER.length
  for (const key of roleKeys) {
    const profile = ROLE_TO_PROFILE[key]
    if (!profile) continue
    const idx = PROFILE_ORDER.indexOf(profile)
    if (idx < bestIndex) {
      bestIndex = idx
      best = profile
    }
  }
  return best ?? 'read-only'
}
