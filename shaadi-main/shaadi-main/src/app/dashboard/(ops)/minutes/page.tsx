'use client'

/**
 * Minutes & Decisions — what was agreed at each planning meeting, saved in the
 * wedding database and exportable to Excel (all meetings, or one) or print.
 */

import { useCallback, useEffect, useState } from 'react'
import { CalendarCheck, Download, Pencil, Plus, Printer, Users } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type Minute } from '@/lib/api/backendClient'
import {
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeader,
  darkBtn,
  errorText,
  inputCls,
  primaryBtn,
  secondaryBtn,
  type NoticeValue,
} from '@/components/desk/ui'

type MinuteForm = {
  title: string
  date: string
  time: string
  attendees: string
  agenda: string
  decisions: string
  action_items: string
}

const heldFmt = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
})

function todayIst(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata',
  }).formatToParts(new Date())
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { date: `${g('year')}-${g('month')}-${g('day')}`, time: `${g('hour')}:${g('minute')}` }
}

function partsOf(iso?: string | null) {
  if (!iso) return { date: '', time: '' }
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata',
  }).formatToParts(new Date(iso))
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { date: `${g('year')}-${g('month')}-${g('day')}`, time: `${g('hour')}:${g('minute')}` }
}

export default function MinutesPage() {
  const { can, context, loading: authLoading } = useAuth()
  const weddingId = context?.activeWeddingId || ''
  const canManage = can('minutes.manage')
  const [minutes, setMinutes] = useState<Minute[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [modal, setModal] = useState<{ id: string | null; form: MinuteForm } | null>(null)

  const load = useCallback(async () => {
    if (!weddingId) return
    setLoading(true)
    try {
      setMinutes(await backendClient.admin.listMinutes(weddingId))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load minutes.') })
    } finally {
      setLoading(false)
    }
  }, [weddingId])

  useEffect(() => {
    if (!authLoading && can('minutes.view')) void load()
  }, [authLoading, can, load])

  async function exportExcel(minuteId?: string) {
    try {
      await backendClient.admin.downloadMinutes(weddingId, minuteId)
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not export the minutes.') })
    }
  }

  async function save() {
    if (!modal) return
    const f = modal.form
    if (f.title.trim().length < 2 || f.decisions.trim().length < 2) {
      setNotice({ type: 'error', text: 'Enter the meeting name and what was decided.' })
      return
    }
    setBusy(true)
    setNotice(null)
    const body = {
      title: f.title.trim(),
      held_at: f.date ? `${f.date}T${f.time || '10:00'}:00+05:30` : null,
      attendees: f.attendees.split(',').map((a) => a.trim()).filter(Boolean),
      agenda: f.agenda.trim() || null,
      decisions: f.decisions.trim(),
      action_items: f.action_items.trim() || null,
    }
    try {
      if (modal.id) await backendClient.admin.updateMinute(weddingId, modal.id, body)
      else await backendClient.admin.createMinute(weddingId, body)
      setNotice({ type: 'success', text: `Minutes for "${body.title}" saved.` })
      setModal(null)
      await load()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the minutes.') })
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('minutes.view')) return <ForbiddenPanel permission="minutes.view" />

  const set = <K extends keyof MinuteForm>(k: K, v: MinuteForm[K]) =>
    setModal((m) => (m ? { ...m, form: { ...m.form, [k]: v } } : m))

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="Minutes & Decisions"
          subtitle="What was agreed at each planning meeting. Export to Excel or print to share with the family."
          actions={
            <>
              <button type="button" className={secondaryBtn} onClick={() => window.print()} disabled={minutes.length === 0}>
                <Printer size={14} /> Print / PDF
              </button>
              <button type="button" className={darkBtn} onClick={() => void exportExcel()} disabled={minutes.length === 0}>
                <Download size={14} /> Export all (Excel)
              </button>
              {canManage && (
                <button
                  type="button"
                  className={primaryBtn}
                  onClick={() => setModal({ id: null, form: { title: '', ...todayIst(), attendees: '', agenda: '', decisions: '', action_items: '' } })}
                >
                  <Plus size={14} /> Record meeting
                </button>
              )}
            </>
          }
        />
      </div>
      <h1 className="hidden text-2xl font-bold print:block">{context?.activeWedding?.name} — meeting minutes</h1>
      <div className="print:hidden">
        <Notice notice={notice} onClose={() => setNotice(null)} />
      </div>

      {loading ? (
        <RbacLoading />
      ) : minutes.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck size={28} />}
          title="No minutes yet"
          text="Record what was decided at each planning call so the family, vendors and team stay on the same page."
        />
      ) : (
        <div className="space-y-4">
          {minutes.map((m) => (
            <article key={m.id} className="break-inside-avoid rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-xs print:shadow-none">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#281327]">{m.title}</h2>
                  <p className="text-xs text-[#7D7992]">
                    {heldFmt.format(new Date(m.held_at || m.created_at))}
                    {m.recorded_by_name ? ` · recorded by ${m.recorded_by_name}` : ''}
                  </p>
                </div>
                <div className="flex gap-2 print:hidden">
                  <button type="button" className={secondaryBtn} onClick={() => void exportExcel(m.id)} aria-label={`Export ${m.title} to Excel`}>
                    <Download size={13} /> Excel
                  </button>
                  {canManage && (
                    <button
                      type="button"
                      className={secondaryBtn}
                      aria-label={`Edit ${m.title}`}
                      onClick={() =>
                        setModal({
                          id: m.id,
                          form: {
                            title: m.title,
                            ...partsOf(m.held_at),
                            attendees: (m.attendees || []).join(', '),
                            agenda: m.agenda || '',
                            decisions: m.decisions,
                            action_items: m.action_items || '',
                          },
                        })
                      }
                    >
                      <Pencil size={13} />
                    </button>
                  )}
                </div>
              </div>
              {m.attendees && m.attendees.length > 0 && (
                <p className="mt-2 flex items-start gap-1.5 text-xs text-[#5E3D5C]">
                  <Users size={13} className="mt-0.5 shrink-0" /> {m.attendees.join(', ')}
                </p>
              )}
              {m.agenda && <Block label="Agenda" text={m.agenda} />}
              <Block label="Decisions" text={m.decisions} />
              {m.action_items && <Block label="Action items" text={m.action_items} />}
            </article>
          ))}
        </div>
      )}

      {modal && (
        <Modal
          title={modal.id ? 'Edit minutes' : 'Record meeting'}
          onClose={() => setModal(null)}
          wide
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void save()}>
                {busy ? 'Saving…' : 'Save minutes'}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <Field label="Meeting *">
                {(id) => <input id={id} value={modal.form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Sangeet planning call with family" className={inputCls} />}
              </Field>
            </div>
            <Field label="Date">
              {(id) => <input id={id} type="date" value={modal.form.date} onChange={(e) => set('date', e.target.value)} className={inputCls} />}
            </Field>
            <Field label="Time">
              {(id) => <input id={id} type="time" value={modal.form.time} onChange={(e) => set('time', e.target.value)} className={inputCls} />}
            </Field>
            <Field label="Attendees" hint="Separate with commas">
              {(id) => <input id={id} value={modal.form.attendees} onChange={(e) => set('attendees', e.target.value)} className={inputCls} />}
            </Field>
            <div className="sm:col-span-3">
              <Field label="Agenda">
                {(id) => <textarea id={id} rows={2} value={modal.form.agenda} onChange={(e) => set('agenda', e.target.value)} className={`${inputCls} h-auto py-2.5`} />}
              </Field>
            </div>
            <div className="sm:col-span-3">
              <Field label="Decisions *">
                {(id) => <textarea id={id} rows={4} value={modal.form.decisions} onChange={(e) => set('decisions', e.target.value)} className={`${inputCls} h-auto py-2.5`} />}
              </Field>
            </div>
            <div className="sm:col-span-3">
              <Field label="Action items" hint="Who does what by when">
                {(id) => <textarea id={id} rows={3} value={modal.form.action_items} onChange={(e) => set('action_items', e.target.value)} className={`${inputCls} h-auto py-2.5`} />}
              </Field>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Block({ label, text }: { label: string; text: string }) {
  return (
    <div className="mt-3">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#7D7992]">{label}</p>
      <p className="mt-0.5 whitespace-pre-line text-sm text-[#281327]">{text}</p>
    </div>
  )
}
