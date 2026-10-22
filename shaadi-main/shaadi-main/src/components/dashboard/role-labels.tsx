'use client'

/** Human labels for role keys, shown in the sidebar. */

const LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  PLATFORM_ADMIN: 'Platform Admin',
  SUPPORT_ADMIN: 'Support Admin',
  WEDDING_ADMIN: 'Wedding Admin',
  WEDDING_PLANNER: 'Wedding Planner',
  WEDDING_COORDINATOR: 'Coordinator',
  EVENT_MANAGER: 'Event Manager',
  VENDOR_MANAGER: 'Vendor Manager',
  DEPARTMENT_HEAD: 'Department Head',
  DEPARTMENT_MANAGER: 'Department Manager',
  DEPARTMENT_STAFF: 'Department Staff',
  PHOTO_HEAD: 'Photo & Camera Head',
  PHOTO_STAFF: 'Photo Staff',
  HOSPITALITY_HEAD: 'Hospitality Head',
  HOSPITALITY_STAFF: 'Hospitality Staff',
  LOGISTICS_HEAD: 'Logistics Head',
  LOGISTICS_STAFF: 'Logistics Staff',
  DECOR_HEAD: 'Decor Head',
  DECOR_STAFF: 'Decor Staff',
  CATERING_HEAD: 'Catering Head',
  CATERING_STAFF: 'Catering Staff',
  ENTERTAINMENT_HEAD: 'Entertainment Head',
  ENTERTAINMENT_STAFF: 'Entertainment Staff',
  TRAVEL_MANAGER: 'Travel Manager',
  TRAVEL_STAFF: 'Travel Staff',
  GUEST: 'Guest',
  VIP_GUEST: 'VIP Guest',
  READ_ONLY: 'Read Only',
  AUDITOR: 'Auditor',
}

export function roleLabel(key: string): string {
  return LABELS[key] ?? key
}

export function RoleBadge({
  roles,
  isPlatformAdmin,
}: {
  roles: string[]
  isPlatformAdmin: boolean
}) {
  const label = roles.length > 0 ? roleLabel(roles[0]) : isPlatformAdmin ? 'Platform' : 'Member'
  const extra = roles.length > 1 ? ` +${roles.length - 1}` : ''
  return (
    <div className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3.5 py-2.5">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7D7992]">
          Access level
        </p>
        <span className="h-2 w-2 rounded-full bg-[#D97387]" />
      </div>
      <p className="mt-0.5 truncate text-sm font-semibold leading-tight text-[#281327]">
        {label}
        {extra}
      </p>
    </div>
  )
}
