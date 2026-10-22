'use client'

/** Reusable dashboard widgets — every card accepts its own permission gating upstream. */

import type { ReactNode } from 'react'
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react'

export function StatCard({
  label,
  value,
  sub,
  trend,
  icon: Icon,
}: {
  label: string
  value: string | number
  sub?: string
  trend?: { dir: 'up' | 'down'; text: string }
  icon?: LucideIcon
}) {
  return (
    <div className="sv-card animate-sv-rise p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#7D7992]">{label}</p>
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] text-[#D97387]">
            <Icon size={16} strokeWidth={2.2} />
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-bold tracking-tight text-[#281327]">{value}</p>
        {trend && (
          <span
            className={`sv-pill flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold ${
              trend.dir === 'up'
                ? 'border-[#D97387]/30 bg-[#FCE5E2] text-[#C45A6F]'
                : 'border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992]'
            }`}
          >
            {trend.dir === 'up' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {trend.text}
          </span>
        )}
      </div>
      {sub && <p className="mt-3 text-xs text-[#7D7992]">{sub}</p>}
    </div>
  )
}

export function OperationalCard({
  title,
  action,
  icon: Icon,
  children,
  className = '',
}: {
  title: string
  action?: ReactNode
  icon?: LucideIcon
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`sv-card animate-sv-rise p-5 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-base font-semibold text-[#281327]">
          {Icon && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5E0E2] bg-[#FFF2F0] text-[#D97387]">
              <Icon size={15} strokeWidth={2.2} />
            </span>
          )}
          <span>{title}</span>
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

/** Renders children only when the permission check (already done upstream) passed. */
export function DashboardWidget({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`sv-card animate-sv-rise ${className}`}>{children}</div>
}

export function PermissionButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost'
  className?: string
  disabled?: boolean
}) {
  const styles =
    variant === 'primary'
      ? 'border-transparent bg-gradient-to-r from-[#D97387] to-[#C45A6F] text-white shadow-sm shadow-[#D97387]/30 hover:from-[#E28A9C] hover:to-[#D97387]'
      : 'border-[#E5E0E2] bg-white text-[#5E3D5C] hover:border-[#D97387] hover:bg-[#FFF2F0] hover:text-[#281327]'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`sv-pill flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  )
}

const STATUS_PILL: Record<string, string> = {
  CONFIRMED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  DONE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  READY: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  CHECKOUT: 'border-emerald-200 bg-emerald-50 text-emerald-600',
  PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
  ASSIGNED: 'border-amber-200 bg-amber-50 text-amber-700',
  OPEN: 'border-amber-200 bg-amber-50 text-amber-700',
  IN_PROGRESS: 'border-amber-200 bg-amber-50 text-amber-700',
  EN_ROUTE: 'border-sky-200 bg-sky-50 text-sky-700',
  DECLINED: 'border-stone-200 bg-stone-50 text-stone-500',
  DELAYED: 'border-rose-200 bg-rose-50 text-rose-700',
  BLOCKED: 'border-rose-200 bg-rose-50 text-rose-700',
  URGENT: 'border-rose-300 bg-rose-100 text-rose-800',
  HIGH: 'border-rose-200 bg-rose-50 text-rose-700',
  NORMAL: 'border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992]',
  LOW: 'border-stone-200 bg-stone-50 text-stone-500',
  OCCUPIED: 'border-[#D97387]/30 bg-[#FCE5E2] text-[#5E3D5C]',
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`sv-pill inline-block border px-2.5 py-0.5 text-[11px] font-semibold ${
        STATUS_PILL[status] ?? 'border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992]'
      }`}
    >
      {status.replaceAll('_', ' ')}
    </span>
  )
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-24 overflow-hidden rounded-full border border-[#E5E0E2] bg-[#FFF2F0]">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#D97387] to-[#C45A6F] transition-[width] duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

export function DataTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: ReactNode[][]
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-[#7D7992]">
            {headers.map((h) => (
              <th key={h} className="pb-3 pr-4 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-t border-[#E5E0E2] transition-colors hover:bg-[#FFF2F0]/60"
            >
              {row.map((cell, j) => (
                <td key={j} className="py-3.5 pr-4 text-[#281327]/90 font-medium">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
