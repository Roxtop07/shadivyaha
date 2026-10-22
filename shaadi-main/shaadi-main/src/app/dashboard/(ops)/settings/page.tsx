'use client'

/** System Settings — platform.settings gates. Platform tier only. */

import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel } from '@/components/auth/gates'
import { PermissionButton } from '@/components/dashboard/widgets'

function SettingsRow({
  title,
  description,
  value,
}: {
  title: string
  description: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-4 last:border-0">
      <div className="min-w-0">
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="mt-0.5 text-xs text-white/40">{description}</p>
      </div>
      <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70">{value}</span>
    </div>
  )
}

export default function SettingsPage() {
  const { loading, can } = useAuth()

  if (loading) return <div className="h-40 animate-pulse rounded-2xl bg-brand-gray" />
  if (!can('platform.settings')) return <ForbiddenPanel permission="platform.settings" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-white">System Settings</h1>
        <p className="mt-0.5 text-sm text-white/40">Platform configuration: super admin only</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-brand-gray p-6">
        <SettingsRow
          title="Session lifetime"
          description="How long staff sessions stay valid before re-login"
          value="7 days"
        />
        <SettingsRow
          title="Govt ID access policy"
          description="Government IDs are exposed only through the audited sensitive endpoint"
          value="Restricted + audited"
        />
        <SettingsRow
          title="Temporary permission expiry"
          description="Cross-department grants expire automatically server-side"
          value="Enforced"
        />
        <SettingsRow
          title="Audit retention"
          description="Every login, role change, document access and export is retained"
          value="Full trail"
        />
        <SettingsRow
          title="Guest privacy isolation"
          description="Guest accounts see only their own record, enforced in every query"
          value="Enforced"
        />
      </div>

      <div className="flex justify-end">
        <PermissionButton>Save configuration</PermissionButton>
      </div>
    </div>
  )
}
