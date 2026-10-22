'use client'

/**
 * Main Dashboard Home (/dashboard) — directly renders the full role-aware
 * Overview dashboard with metrics, countdown, operational widgets, and live cards.
 */

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { deskHome } from '@/components/dashboard/navigation'
import { RbacLoading } from '@/components/auth/gates'
import { ProfileDashboardRouter } from '@/components/dashboard/ProfileDashboardRouter'

export default function DashboardRootPage() {
  const { context, loading, can } = useAuth()
  const router = useRouter()
  // The full dashboard is master-only; other staff work from their own desk.
  // Guests keep their own home page here.
  const isMaster = can('dashboard.full') || Boolean(context?.isGuest)
  const [stats, setStats] = useState<Record<string, unknown> | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    if (loading || !context) return
    if (!isMaster) {
      router.replace(deskHome(can))
      return
    }
    let cancelled = false
    ;(async () => {
      setStatsLoading(true)
      try {
        const res = await fetch('/api/dashboard/stats', { cache: 'no-store' })
        const data = await res.json()
        if (!cancelled) setStats(res.ok ? data : { error: data.error ?? 'failed' })
      } catch {
        if (!cancelled) setStats({ error: 'failed' })
      } finally {
        if (!cancelled) setStatsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [context?.activeWeddingId, context?.dashboardProfile, loading, context, isMaster])

  if (loading || statsLoading || !isMaster) return <RbacLoading />
  if (!context) return null

  return <ProfileDashboardRouter stats={stats ?? {}} />
}
