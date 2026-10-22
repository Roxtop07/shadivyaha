'use client'

/**
 * Departments — the wedding's teams (Decor, Catering…), each with a head and
 * members from the staff list. Tasks filed under a department are seen by its
 * members; open and overdue counts come from the saved task list.
 */

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, Building2, Crown, ListChecks, Pencil, Phone, Plus, Trash2, Users } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type Department } from '@/lib/api/backendClient'
import {
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeader,
  errorText,
  inputCls,
  labelCls,
  primaryBtn,
  secondaryBtn,
  type NoticeValue,
} from '@/components/desk/ui'

const SUGGESTED = ['Decor', 'Catering', 'Photo & Video', 'Entertainment', 'Rituals', 'Logistics', 'Hospitality']

type StaffOption = { id: string; name: string; email: string; role: string }
type Form = { name: string; description: string; head_staff_id: string; member_ids: string[] }
const EMPTY: Form = { name: '', description: '', head_staff_id: '', member_ids: [] }

export default function DepartmentsPage() {
  const { can, context, loading: authLoading } = useAuth()
  const weddingId = context?.activeWeddingId || ''
  const canManage = can('department.manage')
  const [departments, setDepartments] = useState<Department[]>([])
  const [staff, setStaff] = useState<StaffOption[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [modal, setModal] = useState<{ id: string | null; form: Form } | null>(null)

  const load = useCallback(async () => {
    if (!weddingId) return
    setLoading(true)
    try {
      setDepartments(await backendClient.admin.listDepartments(weddingId))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load departments.') })
    } finally {
      setLoading(false)
    }
  }, [weddingId])

  useEffect(() => {
    if (!authLoading && can('department.view')) void load()
  }, [authLoading, can, load])

  useEffect(() => {
    if (authLoading || !canManage) return
    backendClient.admin
      .listStaff()
      .then((list) => setStaff(list.filter((m) => m.is_active).sort((a, b) => a.name.localeCompare(b.name))))
      .catch(() => {})
  }, [authLoading, canManage])

  function openEdit(d: Department) {
    setModal({
      id: d.id,
      form: {
        name: d.name,
        description: d.description || '',
        head_staff_id: d.head?.id || '',
        member_ids: d.members.map((m) => m.id),
      },
    })
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setModal((m) => (m ? { ...m, form: { ...m.form, [key]: value } } : m))

  function toggleMember(id: string) {
    if (!modal) return
    const ids = modal.form.member_ids
    set('member_ids', ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
  }

  async function save() {
    if (!modal) return
    const f = modal.form
    if (f.name.trim().length < 2) {
      setNotice({ type: 'error', text: 'Give the department a name.' })
      return
    }
    setBusy(true)
    setNotice(null)
    const body = {
      name: f.name.trim(),
      description: f.description.trim() || null,
      head_staff_id: f.head_staff_id || null,
      member_ids: f.member_ids,
    }
    try {
      if (modal.id) await backendClient.admin.updateDepartment(weddingId, modal.id, body)
      else await backendClient.admin.createDepartment(weddingId, body)
      setNotice({ type: 'success', text: `${body.name} saved.` })
      setModal(null)
      await load()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the department.') })
    } finally {
      setBusy(false)
    }
  }

  async function remove(d: Department) {
    if (!window.confirm(`Delete the ${d.name} department? Its tasks stay, without a department.`)) return
    try {
      await backendClient.admin.deleteDepartment(weddingId, d.id)
      setNotice({ type: 'success', text: `${d.name} deleted.` })
      await load()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not delete the department.') })
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('department.view')) return <ForbiddenPanel permission="department.view" />

  const unused = SUGGESTED.filter((n) => !departments.some((d) => d.name.toLowerCase() === n.toLowerCase()))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        subtitle={
          canManage
            ? 'Teams for this wedding, with a head and members'
            : can('task.assign')
              ? 'Teams for this wedding. The master adds and edits departments.'
              : 'Your department for this wedding'
        }
        actions={
          canManage && (
            <button type="button" className={primaryBtn} onClick={() => setModal({ id: null, form: EMPTY })}>
              <Plus size={14} /> Add department
            </button>
          )
        }
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      {loading ? (
        <RbacLoading />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={<Building2 size={28} />}
          title={canManage || can('task.assign') ? 'No departments yet' : 'You are not in a department yet'}
          text={
            canManage
              ? 'Add teams such as Decor or Catering, choose a head, and add members. Tasks filed under a department are seen by its members.'
              : 'The master adds departments and their members.'
          }
          action={
            canManage && (
              <button type="button" className={primaryBtn} onClick={() => setModal({ id: null, form: EMPTY })}>
                <Plus size={14} /> Add department
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((d) => (
            <article
              key={d.id}
              className={`flex flex-col rounded-2xl border bg-white p-4 shadow-xs ${d.overdue_tasks ? 'border-red-300' : 'border-[#E5E0E2]'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[#281327]">{d.name}</h2>
                  {d.description && <p className="mt-0.5 text-xs text-[#7D7992]">{d.description}</p>}
                </div>
                {canManage && (
                  <div className="flex shrink-0 gap-1.5">
                    <button type="button" aria-label={`Edit ${d.name}`} className={secondaryBtn} onClick={() => openEdit(d)}>
                      <Pencil size={13} />
                    </button>
                    {can('dashboard.full') && (
                      <button type="button" aria-label={`Delete ${d.name}`} className={secondaryBtn} onClick={() => void remove(d)}>
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <Crown size={14} className="shrink-0 text-[#C99A3B]" />
                {d.head ? (
                  <span className="text-[#281327]">
                    <span className="font-semibold">{d.head.name}</span>
                    <span className="text-xs text-[#7D7992]"> · head</span>
                    {d.head.phone && (
                      <a href={`tel:${d.head.phone}`} className="ml-2 inline-flex items-center gap-1 text-xs text-[#D97387] hover:underline">
                        <Phone size={11} /> {d.head.phone}
                      </a>
                    )}
                  </span>
                ) : (
                  <span className="text-xs text-[#7D7992]">No head chosen</span>
                )}
              </div>

              <div className="mt-2 flex items-start gap-2 text-sm">
                <Users size={14} className="mt-0.5 shrink-0 text-[#7D7992]" />
                {d.members.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {d.members.map((m) => (
                      <span key={m.id} className="rounded-full border border-[#E5E0E2] bg-[#FFF9F9] px-2 py-0.5 text-xs text-[#5E3D5C]">
                        {m.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-[#7D7992]">No members yet</span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E6E8] pt-3">
                <p className="text-xs text-[#5E3D5C]">
                  {d.open_tasks} open · {d.done_tasks} done
                  {d.overdue_tasks > 0 && (
                    <span className="ml-2 inline-flex items-center gap-1 font-semibold text-red-700">
                      <AlertTriangle size={12} /> {d.overdue_tasks} overdue
                    </span>
                  )}
                </p>
                <a href={`/dashboard/tasks?department_id=${d.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#D97387] hover:underline">
                  <ListChecks size={13} /> Tasks
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {modal && (
        <Modal
          title={modal.id ? 'Edit department' : 'Add department'}
          subtitle="Members see this department's tasks and the wedding timeline"
          onClose={() => setModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void save()}>
                {busy ? 'Saving…' : 'Save department'}
              </button>
            </>
          }
        >
          <Field label="Name *">
            {(id) => <input id={id} value={modal.form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Decor" className={inputCls} />}
          </Field>
          {!modal.id && unused.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {unused.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => set('name', n)}
                  className="rounded-full border border-[#E5E0E2] px-2.5 py-1 text-xs text-[#5E3D5C] hover:border-[#D97387] hover:text-[#D97387]"
                >
                  {n}
                </button>
              ))}
            </div>
          )}
          <Field label="What they handle">
            {(id) => (
              <textarea
                id={id}
                rows={2}
                value={modal.form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="e.g. Mandap, stage, floral and lighting"
                className={`${inputCls} h-auto py-2.5`}
              />
            )}
          </Field>
          <Field label="Head of department">
            {(id) => (
              <select id={id} value={modal.form.head_staff_id} onChange={(e) => set('head_staff_id', e.target.value)} className={inputCls}>
                <option value="">Not chosen</option>
                {staff.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            )}
          </Field>
          <fieldset className="space-y-2">
            <legend className={labelCls}>Members</legend>
            {staff.length === 0 ? (
              <p className="text-xs text-[#7D7992]">
                No team members yet. The master adds them under Team &amp; Roles.
              </p>
            ) : (
              <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-[#E5E0E2] p-2">
                {staff.map((m) => (
                  <label key={m.id} className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-[#FFF9F9]">
                    <input
                      type="checkbox"
                      checked={modal.form.member_ids.includes(m.id)}
                      onChange={() => toggleMember(m.id)}
                      className="h-4 w-4 accent-[#D97387]"
                    />
                    <span className="text-sm text-[#281327]">{m.name}</span>
                    <span className="truncate text-xs text-[#7D7992]">{m.email}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        </Modal>
      )}
    </div>
  )
}
