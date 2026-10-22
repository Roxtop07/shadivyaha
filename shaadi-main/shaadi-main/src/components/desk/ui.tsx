'use client'

/**
 * Small building blocks shared by the desk pages (vehicles, tasks, timeline,
 * minutes, vendors) so they look and behave like the existing modules.
 */

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export const inputCls =
  'h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20 disabled:opacity-50'
export const labelCls = 'text-xs font-semibold text-[#5E3D5C]'
export const primaryBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-4 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50'
export const secondaryBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2] disabled:opacity-50'
export const darkBtn =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#281327] px-4 text-xs font-semibold text-white hover:bg-[#3a1d39] disabled:opacity-50'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-[#7D7992]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export type NoticeValue = { type: 'success' | 'error'; text: string } | null

export function Notice({ notice, onClose }: { notice: NoticeValue; onClose: () => void }) {
  if (!notice) return null
  const ok = notice.type === 'success'
  return (
    <div
      role={ok ? 'status' : 'alert'}
      className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-sm ${
        ok ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800' : 'border-red-500/30 bg-red-50 text-red-800'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {ok ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertCircle size={16} className="mt-0.5 shrink-0" />}
        <span>{notice.text}</span>
      </div>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
        <X size={15} />
      </button>
    </div>
  )
}

/** Accessible dialog: full-screen sheet on phones, centred card on laptops. */
export function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`sv-modal-card relative flex max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-3xl !p-0 outline-none sm:max-h-[92vh] sm:rounded-3xl ${
          wide ? 'max-w-3xl' : 'max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E0E2] px-5 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-[#281327]">{title}</h2>
            {subtitle && <p className="text-xs text-[#7D7992]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#7D7992] hover:bg-[#FFF2F0] hover:text-[#281327]"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E5E0E2] bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

/** Label + control with the label correctly tied to the input. */
export function Field({
  label,
  children,
  hint,
}: {
  label: string
  hint?: string
  children: (id: string) => ReactNode
}) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-[11px] text-[#7D7992]">{hint}</p>}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-10 text-center">
      <div className="mx-auto flex justify-center text-[#D97387]">{icon}</div>
      <h3 className="mt-3 text-base font-semibold text-[#281327]">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-[#7D7992]">{text}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

export const inr = (n: number | null | undefined) =>
  n === null || n === undefined ? '—' : `₹${Math.round(n).toLocaleString('en-IN')}`

export function errorText(err: any, fallback: string): string {
  return err?.detail || err?.message || fallback
}
