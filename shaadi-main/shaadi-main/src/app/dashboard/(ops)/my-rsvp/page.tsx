'use client'

/**
 * Guest module — RSVP Attendance (guest.self.rsvp).
 * Realtime synchronization with backend /api/v1/portal/rsvp.
 * 
 * Key fixes:
 * 1. Uses POST (not PUT) to /api/v1/portal/rsvp matching backend schema.
 * 2. Reopens with guest's saved ceremony answers — does NOT reset to "Will Attend".
 * 3. Supports ceremony-level attendance toggle, headcount selection, dietary notes, and personal wishes.
 * 4. Nothing is pre-selected: every ceremony needs an explicit answer, and a
 *    failed save is reported as a failure — never shown as saved.
 */

import { useEffect, useState } from 'react'
import {
  Calendar,
  CalendarCheck,
  CalendarX,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Save,
  Utensils,
  XCircle,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type FunctionRsvpItem, type GuestPortalOverview } from '@/lib/api/backendClient'
import { StatusPill } from '@/components/dashboard/widgets'

interface CeremonyAnswer {
  /** 'unanswered' only before the guest chooses; it is never sent. */
  status: 'attending' | 'not_attending' | 'maybe' | 'unanswered'
  confirmed_pax: number
  note: string
}

export default function MyRsvpPage() {
  const { can, loading: authLoading, context } = useAuth()

  const [overview, setOverview] = useState<GuestPortalOverview | null>(null)
  const [answers, setAnswers] = useState<Record<string, CeremonyAnswer>>({})
  const [dietary, setDietary] = useState('')
  const [wishes, setWishes] = useState('')
  const [respondedAt, setRespondedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Load overview and saved answers from backend
  useEffect(() => {
    let cancelled = false
    async function loadData() {
      setLoading(true)
      setLoadError(null)
      try {
        const [ov, rsvpState] = await Promise.all([
          backendClient.portal.getOverview(),
          backendClient.portal.getRsvp(),
        ])
        if (cancelled) return

        setOverview(ov)
        const maxPax = ov.guest.pax || 1
        const existingMap: Record<string, CeremonyAnswer> = {}
        for (const item of rsvpState.function_rsvps || []) {
          existingMap[item.function_id] = {
            status: item.status,
            confirmed_pax: item.confirmed_pax ?? (item.status === 'attending' ? maxPax : 0),
            note: item.note || '',
          }
        }
        if (rsvpState.dietary_preference) setDietary(rsvpState.dietary_preference)
        if (rsvpState.responded_at) setRespondedAt(rsvpState.responded_at)

        // Ceremonies not answered yet start blank: the guest must choose.
        for (const fn of ov.functions) {
          if (!existingMap[fn.id]) existingMap[fn.id] = { status: 'unanswered', confirmed_pax: maxPax, note: '' }
        }
        setAnswers(existingMap)
      } catch (err: any) {
        if (!cancelled) {
          setLoadError(err.detail || err.message || 'Could not load your invitation.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (!authLoading) {
      void loadData()
    }

    return () => {
      cancelled = true
    }
  }, [authLoading, reloadKey])

  const maxPax = overview?.guest?.pax || 1

  function toggleCeremonyStatus(fnId: string, status: 'attending' | 'not_attending') {
    setAnswers((prev) => ({
      ...prev,
      [fnId]: {
        ...(prev[fnId] || { confirmed_pax: maxPax, note: '' }),
        status,
        confirmed_pax: status === 'attending' ? prev[fnId]?.confirmed_pax || maxPax : 0,
      },
    }))
  }

  function handlePaxChange(fnId: string, pax: number) {
    setAnswers((prev) => ({
      ...prev,
      [fnId]: {
        ...(prev[fnId] || { status: 'attending', note: '' }),
        confirmed_pax: pax,
      },
    }))
  }

  function handleAllStatus(status: 'attending' | 'not_attending') {
    if (!overview) return
    const updated: Record<string, CeremonyAnswer> = {}
    overview.functions.forEach((fn) => {
      updated[fn.id] = {
        status,
        confirmed_pax: status === 'attending' ? maxPax : 0,
        note: answers[fn.id]?.note || '',
      }
    })
    setAnswers(updated)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!overview) return

    setBusy(true)
    setNotice(null)

    const missing = overview.functions.filter((fn) => (answers[fn.id]?.status ?? 'unanswered') === 'unanswered')
    if (missing.length > 0) {
      setNotice({
        type: 'error',
        text: `Please choose "Will Attend" or "Cannot Attend" for: ${missing.map((fn) => fn.name).join(', ')}.`,
      })
      setBusy(false)
      return
    }

    const payload: FunctionRsvpItem[] = Object.entries(answers).map(([fnId, ans]) => ({
      function_id: fnId,
      status: ans.status as FunctionRsvpItem['status'],
      confirmed_pax: ans.status === 'attending' ? ans.confirmed_pax : 0,
      note: ans.note || null,
    }))

    try {
      const res = await backendClient.portal.submitRsvp({
        function_rsvps: payload,
        dietary_preference: dietary.trim() || null,
        personal_wishes: wishes.trim() || null,
      })
      const attending = payload.filter((p) => p.status === 'attending').length
      setNotice({
        type: 'success',
        text:
          attending > 0
            ? `Thank you! Your RSVP is saved: attending ${attending} of ${payload.length} ceremonies.`
            : 'Your RSVP is saved. We will miss you!',
      })
      setRespondedAt((res as any).confirmed_at || res.saved_at || new Date().toISOString())
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: `Your RSVP was NOT saved: ${err.detail || err.message || 'please check your connection and try again.'}`,
      })
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('guest.self.rsvp') && !context?.isGuest) {
    return <ForbiddenPanel permission="guest.self.rsvp" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#281327]">RSVP Attendance</h1>
          <p className="mt-0.5 text-sm text-[#7D7992]">
            Confirm your ceremony-by-ceremony attendance for the celebrations
          </p>
        </div>
        {respondedAt && (
          <span className="rounded-full border border-emerald-500/20 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            Saved on {new Date(respondedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
        )}
      </div>

      {/* Notice Alert */}
      {notice && (
        <div
          className={`flex items-center gap-3 rounded-2xl border p-4 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-500/20 bg-emerald-50 text-emerald-800'
              : 'border-rose-500/20 bg-rose-50 text-rose-800'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          ) : (
            <XCircle size={18} className="shrink-0 text-rose-600" />
          )}
          <p className="font-medium">{notice.text}</p>
        </div>
      )}

      {loading ? (
        <RbacLoading />
      ) : loadError || !overview ? (
        <div role="alert" className="rounded-2xl border border-rose-500/20 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">We could not load your invitation.</p>
          <p className="mt-1">{loadError || 'Please try again.'}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-3 min-h-[44px] rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Try again
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Quick Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-sm sm:p-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#7D7992]">Invited Headcount</p>
              <p className="mt-0.5 text-base font-semibold text-[#281327]">
                {overview.guest.full_name} · Party of {maxPax} {maxPax === 1 ? 'Guest' : 'Guests'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleAllStatus('attending')}
                className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3 py-1.5 text-xs font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2]"
              >
                <CalendarCheck size={13} className="text-emerald-600" /> Accept all
              </button>
              <button
                type="button"
                onClick={() => handleAllStatus('not_attending')}
                className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3 py-1.5 text-xs font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2]"
              >
                <CalendarX size={13} className="text-rose-600" /> Decline all
              </button>
            </div>
          </div>

          {/* Ceremony Attendance Cards */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold tracking-tight text-[#281327]">Ceremonies &amp; Headcount</h2>
            {overview.functions.map((fn) => {
              const currentAns = answers[fn.id] || { status: 'unanswered', confirmed_pax: maxPax, note: '' }
              const isAttending = currentAns.status === 'attending'
              const isDeclined = currentAns.status === 'not_attending'

              return (
                <div
                  key={fn.id}
                  className={`rounded-2xl border p-5 transition-all ${
                    isAttending
                      ? 'border-emerald-500/30 bg-emerald-50/30 shadow-xs'
                      : isDeclined
                        ? 'border-[#E5E0E2] bg-[#FFF9F9] opacity-90'
                        : 'border-amber-500/40 bg-white'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-bold text-[#281327]">{fn.name}</h3>
                        <span className="rounded-full border border-[#E5E0E2] bg-[#FFF2F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#5E3D5C]">
                          {fn.ceremony_type || 'Ceremony'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#7D7992]">
                        <span className="flex items-center gap-1">
                          <Calendar size={13} className="text-[#5E3D5C]" /> {fn.function_date}
                        </span>
                        {fn.start_time && (
                          <span className="flex items-center gap-1">
                            <Clock size={13} className="text-[#5E3D5C]" /> {fn.start_time}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <MapPin size={13} className="text-[#5E3D5C]" /> {fn.venue_name}
                        </span>
                      </div>
                      {fn.dress_code && (
                        <p className="text-xs text-[#7D7992]">Dress code: <span className="font-medium text-[#5E3D5C]">{fn.dress_code}</span></p>
                      )}
                    </div>

                    {/* Attending / Regrets Toggle */}
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCeremonyStatus(fn.id, 'attending')}
                        aria-pressed={isAttending}
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                          isAttending
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'border border-[#E5E0E2] bg-[#FFF2F0] text-[#5E3D5C] hover:bg-[#FCE5E2]'
                        }`}
                      >
                        <CheckCircle2 size={15} />
                        <span>Will Attend</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleCeremonyStatus(fn.id, 'not_attending')}
                        aria-pressed={isDeclined}
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                          isDeclined
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'border border-[#E5E0E2] bg-[#FFF2F0] text-[#5E3D5C] hover:bg-[#FCE5E2]'
                        }`}
                      >
                        <XCircle size={15} />
                        <span>Cannot Attend</span>
                      </button>
                    </div>
                  </div>

                  {currentAns.status === 'unanswered' && (
                    <p className="mt-3 text-xs font-medium text-amber-800">Please choose Will Attend or Cannot Attend.</p>
                  )}

                  {/* Headcount selector when attending and maxPax > 1 */}
                  {isAttending && maxPax > 1 && (
                    <div className="mt-4 flex items-center justify-between border-t border-[#E5E0E2] pt-3 text-xs">
                      <span className="font-semibold text-[#5E3D5C]">Number of guests attending this event:</span>
                      <select
                        value={currentAns.confirmed_pax}
                        onChange={(e) => handlePaxChange(fn.id, Number(e.target.value))}
                        aria-label={`Headcount for ${fn.name}`}
                        className="rounded-xl border border-[#E5E0E2] bg-white px-3 py-1.5 text-xs font-semibold text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                      >
                        {Array.from({ length: maxPax }, (_, i) => i + 1).map((num) => (
                          <option key={num} value={num} className="bg-white text-[#281327]">
                            {num} {num === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Dietary & Wishes Card */}
          <div className="space-y-4 rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-sm">
            <div>
              <label htmlFor="dietary-input" className="flex items-center gap-2 text-sm font-semibold text-[#5E3D5C]">
                <Utensils size={15} className="text-[#D97387]" />
                <span>Dietary &amp; Food Preferences</span>
              </label>
              <input
                id="dietary-input"
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
                placeholder="e.g. Jain, Vegetarian, Vegan, Nut allergy, Halal..."
                className="mt-2 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              />
            </div>

            <div>
              <label htmlFor="wishes-input" className="flex items-center gap-2 text-sm font-semibold text-[#5E3D5C]">
                <Heart size={15} className="text-[#D97387]" />
                <span>Warm Wishes for the Couple</span>
              </label>
              <textarea
                id="wishes-input"
                rows={3}
                value={wishes}
                onChange={(e) => setWishes(e.target.value)}
                placeholder="Share your blessings and heartfelt wishes for the couple..."
                className="mt-2 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={busy}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#D97387]/20 transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
            >
              <Save size={16} />
              <span>{busy ? 'Saving Attendance...' : 'Save & Confirm Ceremony Attendance'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
