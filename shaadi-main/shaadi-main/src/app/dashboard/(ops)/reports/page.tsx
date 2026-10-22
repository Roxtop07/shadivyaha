'use client'

/**
 * Reports: Operational metrics, real-time analytics, breakdown tables,
 * CSV export, and Cherry Blossom styling.
 */

import { useMemo } from 'react'
import {
  BedDouble,
  Car,
  FileDown,
  Heart,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel } from '@/components/auth/gates'
import { useApi } from '@/hooks/useApi'

interface ReportsData {
  scope: 'platform' | 'wedding'
  weddingId?: string
  metrics: Array<{ label: string; value: number | string; sub?: string }>
  departments?: Array<{ name: string; tasks: number; completed: number }>
  canExport: boolean
}

function getIconForMetric(label: string) {
  const l = label.toLowerCase()
  if (l.includes('guest') || l.includes('rsvp')) return Users
  if (l.includes('suite') || l.includes('room')) return BedDouble
  if (l.includes('pickup') || l.includes('fleet') || l.includes('car')) return Car
  if (l.includes('whatsapp') || l.includes('broadcast') || l.includes('message')) return MessageSquare
  if (l.includes('id') || l.includes('audit')) return ShieldCheck
  return Heart
}

export default function ReportsPage() {
  const { can, context, loading: authLoading } = useAuth()
  const activeWeddingId = context?.activeWeddingId || ''

  const url = useMemo(() => {
    if (authLoading || !can('reports.view')) return null
    if (context?.isPlatformAdmin && !context.activeWeddingId) return '/api/reports?scope=platform'
    return activeWeddingId ? `/api/reports?weddingId=${activeWeddingId}` : null
  }, [authLoading, can, activeWeddingId, context?.isPlatformAdmin])

  const { data, loading } = useApi<ReportsData>(url)

  if (authLoading || loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-3xl border border-[#E5E0E2] bg-[#FFF2F0]" />
        ))}
      </div>
    )
  }

  if (!can('reports.view')) return <ForbiddenPanel permission="reports.view" />

  const metrics = data?.metrics || []
  const departments = data?.departments || []

  function exportCsv() {
    const rows = [
      'Metric,Value,Detail',
      ...metrics.map((m) => `"${m.label}","${m.value}","${m.sub || ''}"`),
      '',
      'Department,Total Units,Completed',
      ...departments.map((d) => `"${d.name}",${d.tasks},${d.completed}`),
    ]
    const weddingName = context?.activeWedding?.name || 'Wedding'
    const blob = new Blob([`ShadiVyaha Operational Report (${weddingName})\n\n${rows.join('\n')}`], {
      type: 'text/csv',
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `shadivyaha-operational-report-${Date.now()}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#281327]">Operational Reports &amp; Analytics</h1>
          <p className="mt-1 text-sm text-[#7D7992]">
            Comprehensive live metrics for {context?.activeWedding?.name ?? 'The Royal Celebration'}
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97387] to-[#5E3D5C] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#D97387]/25 hover:opacity-95 transition-all active:scale-[0.98]"
        >
          <FileDown size={16} />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      {metrics.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {metrics.map((m) => {
            const Icon = getIconForMetric(m.label)
            return (
              <div
                key={m.label}
                className="rounded-3xl border border-[#E5E0E2] bg-white p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF2F0] text-[#D97387] border border-[#FAD3CE]">
                    <Icon size={18} />
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    Live
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7D7992]">{m.label}</p>
                  <p className="mt-1 text-2xl font-bold text-[#281327] tracking-tight">{m.value}</p>
                  {m.sub && <p className="mt-1 text-xs text-[#5E3D5C] font-medium">{m.sub}</p>}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-8 text-center text-[#7D7992]">
          No operational report metrics found for this wedding.
        </div>
      )}

      {/* Department Readiness Breakdown Table */}
      {departments.length > 0 && (
        <div className="rounded-3xl border border-[#E5E0E2] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF2F0] text-[#D97387] border border-[#FAD3CE]">
                <TrendingUp size={16} />
              </span>
              <h2 className="text-base font-bold text-[#281327]">Department Readiness &amp; Operational Progress</h2>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E0E2] text-xs font-semibold uppercase tracking-wider text-[#7D7992]">
                  <th className="pb-3 pt-1">Department</th>
                  <th className="pb-3 pt-1">Total Assigned</th>
                  <th className="pb-3 pt-1">Completed / Allocated</th>
                  <th className="pb-3 pt-1">Readiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0E2]/60 text-xs">
                {departments.map((d) => {
                  const percent = d.tasks > 0 ? Math.round((d.completed / d.tasks) * 100) : 0
                  return (
                    <tr key={d.name} className="hover:bg-[#FFF9F9]">
                      <td className="py-3 font-semibold text-[#281327]">{d.name}</td>
                      <td className="py-3 text-[#5E3D5C]">{d.tasks} units</td>
                      <td className="py-3 font-medium text-emerald-700">{d.completed} completed</td>
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-28 rounded-full bg-[#FFF2F0] overflow-hidden border border-[#FAD3CE]/40">
                            <div
                              className="h-full bg-gradient-to-r from-[#D97387] to-[#5E3D5C] rounded-full"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="font-bold text-[#281327]">{percent}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
