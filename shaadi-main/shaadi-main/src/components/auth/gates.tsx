'use client'

/**
 * <PermissionGate>, <RoleGate> and route-level guards.
 * Frontend RBAC = UX. The backend re-validates every action.
 */

import type { ReactNode } from 'react'
import { useAuth } from './AuthProvider'
import { Flower2, Lock, ShieldAlert, type LucideIcon } from 'lucide-react'

export function PermissionGate({
  permission,
  children,
  fallback = null,
}: {
  permission: string
  children: ReactNode
  fallback?: ReactNode
}) {
  const { can, loading } = useAuth()
  if (loading) return null
  if (!can(permission)) return <>{fallback}</>
  return <>{children}</>
}

export function RoleGate({
  roles,
  children,
  fallback = null,
}: {
  roles: string[]
  children: ReactNode
  fallback?: ReactNode
}) {
  const { context, loading } = useAuth()
  if (loading) return null
  const active = context?.activeRoleKeys ?? []
  const allowed = roles.some((r) => active.includes(r)) || (context?.isPlatformAdmin ?? false)
  if (!allowed) return <>{fallback}</>
  return <>{children}</>
}

/** Full-page 403 presentation for unauthorized direct-URL access. */
export function ForbiddenPanel({ permission }: { permission?: string }) {
  return (
    <div className="sv-card animate-sv-rise flex min-h-[60vh] w-full flex-col items-center justify-center p-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-sv-rose-soft bg-sv-rose-soft text-sv-rose-deep">
        <Lock size={24} strokeWidth={2.2} />
      </span>
      <h2 className="mt-5 text-2xl">This door is not on your invite</h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-sv-ink-soft">
        {permission
          ? `This module requires the "${permission}" permission, which is not part of your assigned scope.`
          : 'This module is outside your assigned scope.'}
      </p>
      <div className="mt-4 flex items-center gap-2 text-sv-rose-soft">
        <ShieldAlert size={15} />
        <span className="text-xs font-medium uppercase tracking-widest">Access denied</span>
      </div>
    </div>
  )
}

/** Role-aware empty states — never "Something went wrong". */
export function EmptyState({
  variant,
  icon: Icon = Flower2,
}: {
  variant: 'guest' | 'staff' | 'scope'
  icon?: LucideIcon
}) {
  const messages = {
    guest: 'Your wedding information will appear here once available.',
    staff: 'No tasks are currently assigned to you.',
    scope: 'No operational data is available for your assigned scope.',
  }
  return (
    <div className="sv-card animate-sv-rise border-dashed bg-sv-blush/60 p-10 text-center">
      <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-sv-blush-line bg-sv-cream text-sv-rose">
        <Icon size={20} strokeWidth={2} />
      </span>
      <p className="text-sm text-sv-ink-soft">{messages[variant]}</p>
    </div>
  )
}

/** Loading skeleton for permission-aware pages. */
export function RbacLoading() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="sv-card h-28 animate-pulse border-dashed bg-sv-blush"
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </div>
  )
}
