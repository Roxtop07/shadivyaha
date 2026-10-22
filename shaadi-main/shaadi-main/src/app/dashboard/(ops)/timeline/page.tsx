'use client'

/**
 * Wedding Timeline (replaces Showflow): every ceremony in order, with the
 * important (urgent / high) open tasks slotted in by their due time.
 */

import { useState } from 'react'
import { ListChecks, Plus } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type TimelineEntry } from '@/lib/api/backendClient'
import TimelinePanel from '@/components/desk/TimelinePanel'
import {
  Field,
  Modal,
  Notice,
  PageHeader,
  errorText,
  inputCls,
  primaryBtn,
  secondaryBtn,
  type NoticeValue,
} from '@/components/desk/ui'

type CeremonyForm = {
  name: string
  date: string
  start: string
  end: string
  venue_note: string
  dress_code: string
  is_guest_visible: boolean
}

const EMPTY: CeremonyForm = { name: '', date: '', start: '', end: '', venue_note: '', dress_code: '', is_guest_visible: true }

/** "2026-11-29" + "19:00" -> ISO in India time. */
function istIso(date: string, time: string): string | null {
  return date && time ? `${date}T${time}:00+05:30` : null
}

/** ISO -> "HH:MM" in India time. */
function istTime(iso?: string | null): string {
  if (!iso) return ''
  const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' })
    .formatToParts(new Date(iso))
  const h = parts.find((p) => p.type === 'hour')?.value ?? ''
  const m = parts.find((p) => p.type === 'minute')?.value ?? ''
  return h && m ? `${h}:${m}` : ''
}

export default function TimelinePage() {
  const { can, context, loading: authLoading } = useAuth()
  const weddingId = context?.activeWeddingId || ''
  const canManage = can('showflow.manage')
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [busy, setBusy] = useState(false)
  const [modal, setModal] = useState<{ id: string | null; form: CeremonyForm } | null>(null)

  function editCeremony(e: TimelineEntry) {
    setModal({
      id: e.id,
      form: {
        name: e.title,
        date: e.day || '',
        start: istTime(e.starts_at),
        end: istTime(e.ends_at),
        venue_note: e.venue || '',
        dress_code: e.dress_code || '',
        is_guest_visible: e.is_guest_visible !== false,
      },
    })
  }

  async function save() {
    if (!modal) return
    const f = modal.form
    if (f.name.trim().length < 2 || !f.date) {
      setNotice({ type: 'error', text: 'Enter the ceremony name and date.' })
      return
    }
    setBusy(true)
    setNotice(null)
    const body = {
      name: f.name.trim(),
      function_date: f.date,
      starts_at: istIso(f.date, f.start),
      ends_at: istIso(f.date, f.end),
      venue_note: f.venue_note.trim() || null,
      dress_code: f.dress_code.trim() || null,
      is_guest_visible: f.is_guest_visible,
    }
    try {
      if (modal.id) await backendClient.admin.updateCeremony(weddingId, modal.id, body)
      else await backendClient.admin.createCeremony(weddingId, body)
      setNotice({ type: 'success', text: `${body.name} saved on the timeline.` })
      setModal(null)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the ceremony.') })
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('showflow.view')) return <ForbiddenPanel permission="showflow.view" />

  const set = <K extends keyof CeremonyForm>(k: K, v: CeremonyForm[K]) =>
    setModal((m) => (m ? { ...m, form: { ...m.form, [k]: v } } : m))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wedding Timeline"
        subtitle="Every ceremony in order, with urgent and high-priority tasks slotted in by their due time"
        actions={
          <>
            {can('task.view') && (
              <a href="/dashboard/tasks" className={secondaryBtn}>
                <ListChecks size={14} /> All tasks
              </a>
            )}
            {canManage && (
              <button type="button" className={primaryBtn} onClick={() => setModal({ id: null, form: EMPTY })}>
                <Plus size={14} /> Add ceremony
              </button>
            )}
          </>
        }
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-sm">
        <TimelinePanel weddingId={weddingId} reloadKey={reloadKey} onEditCeremony={canManage ? editCeremony : undefined} />
      </div>

      {modal && (
        <Modal
          title={modal.id ? 'Edit ceremony' : 'Add ceremony'}
          subtitle="Times are India time"
          onClose={() => setModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void save()}>
                {busy ? 'Saving…' : 'Save ceremony'}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Ceremony name *">
                {(id) => <input id={id} value={modal.form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Haldi, Sangeet, Pheras" className={inputCls} />}
              </Field>
            </div>
            <Field label="Date *">
              {(id) => <input id={id} type="date" value={modal.form.date} onChange={(e) => set('date', e.target.value)} className={inputCls} />}
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts">
                {(id) => <input id={id} type="time" value={modal.form.start} onChange={(e) => set('start', e.target.value)} className={inputCls} />}
              </Field>
              <Field label="Ends">
                {(id) => <input id={id} type="time" value={modal.form.end} onChange={(e) => set('end', e.target.value)} className={inputCls} />}
              </Field>
            </div>
            <Field label="Venue">
              {(id) => <input id={id} value={modal.form.venue_note} onChange={(e) => set('venue_note', e.target.value)} placeholder="e.g. Palace lawns" className={inputCls} />}
            </Field>
            <Field label="Dress code">
              {(id) => <input id={id} value={modal.form.dress_code} onChange={(e) => set('dress_code', e.target.value)} placeholder="e.g. Yellow & white" className={inputCls} />}
            </Field>
            <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#281327] sm:col-span-2">
              <input
                type="checkbox"
                checked={modal.form.is_guest_visible}
                onChange={(e) => set('is_guest_visible', e.target.checked)}
                className="h-4 w-4 accent-[#D97387]"
              />
              Guests can see this ceremony and RSVP for it
            </label>
          </div>
        </Modal>
      )}
    </div>
  )
}
