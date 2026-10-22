/**
 * ShadiVyaha permission registry — the single source of truth for every
 * permission key in the platform. Roles reference these keys; the
 * authorization service resolves them per user, per wedding, per department.
 *
 * Naming: <resource>.<action>
 * The backend ALWAYS re-validates these keys server-side.
 */

export const PERMISSION_CATEGORIES = [
  'guest',
  'govtId',
  'travel',
  'hospitality',
  'department',
  'report',
  'showflow',
  'minutes',
  'broadcast',
  'template',
  'task',
  'audit',
  'user',
  'platform',
  'wedding',
  'dashboard',
  'vendor',
  'fleet',
] as const

export type PermissionCategory = (typeof PERMISSION_CATEGORIES)[number]

export interface PermissionDef {
  key: string
  category: PermissionCategory
  description: string
}

export const PERMISSIONS: PermissionDef[] = [
  // ---------- Guest master ----------
  { key: 'guest.view', category: 'guest', description: 'View guest master records' },
  { key: 'guest.create', category: 'guest', description: 'Create guest records' },
  { key: 'guest.update', category: 'guest', description: 'Update guest records' },
  { key: 'guest.delete', category: 'guest', description: 'Delete guest records' },
  { key: 'guest.assign', category: 'guest', description: 'Assign guests to rooms/pickups/departments' },
  { key: 'guest.export', category: 'guest', description: 'Export guest lists' },

  // ---------- Sensitive: government IDs ----------
  { key: 'guest.govt_id.view', category: 'govtId', description: 'View guest government ID numbers' },
  { key: 'guest.govt_id.download', category: 'govtId', description: 'Download guest government ID documents' },
  { key: 'guest.govt_id.upload', category: 'govtId', description: 'Upload/replace guest government ID documents' },
  { key: 'guest.govt_id.delete', category: 'govtId', description: 'Delete guest government ID documents' },

  // ---------- Travel desk ----------
  { key: 'travel.view', category: 'travel', description: 'View pickups, vehicles and transport board' },
  { key: 'travel.manage', category: 'travel', description: 'Manage vehicles, drivers and fleet' },
  { key: 'travel.assign', category: 'travel', description: 'Assign pickups to staff/vehicles' },
  { key: 'travel.update', category: 'travel', description: 'Update pickup statuses' },

  // ---------- Hospitality ----------
  { key: 'hospitality.view', category: 'hospitality', description: 'View rooms, check-ins and requests' },
  { key: 'hospitality.manage', category: 'hospitality', description: 'Manage hospitality operations' },
  { key: 'rooms.assign', category: 'hospitality', description: 'Assign guests to rooms' },

  // ---------- Departments ----------
  { key: 'department.view', category: 'department', description: 'View department boards' },
  { key: 'department.manage', category: 'department', description: 'Manage department operations and teams' },

  // ---------- Reports ----------
  { key: 'reports.view', category: 'report', description: 'View operational reports' },
  { key: 'reports.export', category: 'report', description: 'Export reports' },

  // ---------- Showflow ----------
  { key: 'showflow.view', category: 'showflow', description: 'View the showflow schedule' },
  { key: 'showflow.manage', category: 'showflow', description: 'Edit the showflow schedule and cues' },

  // ---------- Minutes ----------
  { key: 'minutes.view', category: 'minutes', description: 'View minutes and decisions' },
  { key: 'minutes.manage', category: 'minutes', description: 'Record minutes and decisions' },

  // ---------- Broadcasts ----------
  { key: 'broadcast.view', category: 'broadcast', description: 'View broadcasts and inbox' },
  { key: 'broadcast.send', category: 'broadcast', description: 'Send broadcasts to guests/departments' },

  // ---------- Templates ----------
  { key: 'templates.view', category: 'template', description: 'View templates' },
  { key: 'templates.manage', category: 'template', description: 'Manage templates' },

  // ---------- Tasks ----------
  { key: 'task.view', category: 'task', description: 'View tasks' },
  { key: 'task.create', category: 'task', description: 'Create tasks' },
  { key: 'task.update', category: 'task', description: 'Update tasks' },
  { key: 'task.delete', category: 'task', description: 'Delete tasks' },
  { key: 'task.assign', category: 'task', description: 'Assign tasks to members' },

  // ---------- Audit ----------
  { key: 'audit.view', category: 'audit', description: 'View audit logs' },
  { key: 'audit.export', category: 'audit', description: 'Export audit logs' },

  // ---------- User administration ----------
  { key: 'user.view', category: 'user', description: 'View users' },
  { key: 'user.create', category: 'user', description: 'Create users' },
  { key: 'user.update', category: 'user', description: 'Update users' },
  { key: 'user.delete', category: 'user', description: 'Delete users' },
  { key: 'user.suspend', category: 'user', description: 'Suspend users' },
  { key: 'user.activate', category: 'user', description: 'Activate users' },
  { key: 'role.assign', category: 'user', description: 'Assign roles to users' },
  { key: 'role.revoke', category: 'user', description: 'Revoke roles from users' },
  { key: 'permission.grant', category: 'user', description: 'Grant temporary permissions' },

  // ---------- Platform ----------
  { key: 'platform.settings', category: 'platform', description: 'Manage platform system settings' },
  { key: 'platform.users', category: 'platform', description: 'Access platform user administration' },
  { key: 'platform.audit', category: 'platform', description: 'Access platform-wide audit trail' },

  // ---------- Wedding ----------
  { key: 'wedding.view', category: 'wedding', description: 'View wedding details' },
  { key: 'wedding.create', category: 'wedding', description: 'Create weddings' },
  { key: 'wedding.update', category: 'wedding', description: 'Update wedding details' },
  { key: 'wedding.manage', category: 'wedding', description: 'Manage a wedding end to end' },

  // ---------- Guest self-service (guest-facing accounts) ----------
  { key: 'guest.self.view', category: 'guest', description: 'View own guest profile and schedule' },
  { key: 'guest.self.rsvp', category: 'guest', description: 'Update own RSVP attendance' },
  { key: 'guest.self.travel.view', category: 'guest', description: 'View own travel and pickup' },
  { key: 'guest.self.room.view', category: 'guest', description: 'View own room and keys' },
  { key: 'guest.self.id.upload', category: 'govtId', description: 'Upload own government ID' },
  { key: 'guest.self.id.view', category: 'govtId', description: 'View own government ID' },
  { key: 'guest.self.broadcast.view', category: 'broadcast', description: 'View announcements for guests' },
  // ---------- Master dashboard ----------
  { key: 'dashboard.full', category: 'dashboard', description: 'See the full master dashboard across every desk' },

  // ---------- Vendors & procurement ----------
  { key: 'vendor.view', category: 'vendor', description: 'View the vendor directory and vendors booked for a wedding' },
  { key: 'vendor.manage', category: 'vendor', description: 'Add vendors, select them for a wedding, record payments and procurement' },

  // ---------- Vehicle master ----------
  { key: 'fleet.view', category: 'fleet', description: 'View the vehicle master (cars and drivers)' },
  { key: 'fleet.manage', category: 'fleet', description: 'Add and edit vehicles and drivers' },
]

export const ALL_PERMISSION_KEYS = PERMISSIONS.map((p) => p.key)

/** View-only permission set used by READ_ONLY / AUDITOR tiers. */
export const VIEW_ONLY_PERMISSIONS = [
  'guest.view',
  'travel.view',
  'hospitality.view',
  'department.view',
  'reports.view',
  'showflow.view',
  'minutes.view',
  'broadcast.view',
  'templates.view',
  'task.view',
  'audit.view',
  'wedding.view',
]

/** Guest self-service set. */
export const GUEST_SELF_PERMISSIONS = [
  'guest.self.view',
  'guest.self.rsvp',
  'guest.self.travel.view',
  'guest.self.room.view',
  'guest.self.id.upload',
  'guest.self.id.view',
  'guest.self.broadcast.view',
]
