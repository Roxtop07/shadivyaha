'use client'

/**
 * Tasks — saved wedding work with an owner, department, due time and priority.
 * Urgent and high tasks also appear on the wedding timeline.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CalendarClock, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type Department, type Task, type TaskPriority, type TaskStatus } from '@/lib/api/backendClient'
import {
  EmptyState,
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

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'high', label: 'High' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Low' },
]
const STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'done', label: 'Done' },
]
const PRIORITY_STYLE: Record<TaskPriority, string> = {
  urgent: 'border-red-200 bg-red-100 text-red-800',
  high: 'border-amber-200 bg-amber-100 text-amber-900',
  normal: 'border-[#E5E0E2] bg-[#FFF2F0] text-[#5E3D5C]',
  low: 'border-[#E5E0E2] bg-white text-[#7D7992]',
}

type TaskForm = {
  title: string
  description: string
  department_id: string
  priority: TaskPriority
  status: TaskStatus
  due_date: string
  due_time: string
  function_id: string
  assignee: string // staff id, or "name:<free text>"
  assignee_name: string
}

const EMPTY: TaskForm = {
  title: '',
  description: '',
  department_id: '',
  priority: 'normal',
  status: 'todo',
  due_date: '',
  due_time: '',
  function_id: '',
  assignee: '',
  assignee_name: '',
}

const dueFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

function istParts(iso?: string | null): { date: string; time: string } {
  if (!iso) return { date: '', time: '' }
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata',
  }).formatToParts(new Date(iso))
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { date: `${g('year')}-${g('month')}-${g('day')}`, time: `${g('hour')}:${g('minute')}` }
}

export default function TasksPage() {
  const { can, context, loading: authLoading } = useAuth()
  const weddingId = context?.activeWeddingId || ''
  // Department staff file work only under their own departments and only move it along.
  const deptStaff = (context?.activeRoleKeys ?? []).includes('DEPARTMENT_STAFF')
  const myId = context?.user?.id || ''
  const [tasks, setTasks] = useState<Task[]>([])
  const [ceremonies, setCeremonies] = useState<{ id: string; name: string }[]>([])
  const [staff, setStaff] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [department, setDepartment] = useState('')
  // Links from the Departments page open the list filtered: /dashboard/tasks?department_id=<id>
  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get('department_id')
    if (d) setDepartment(d)
  }, [])
  const [importantOnly, setImportantOnly] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const [modal, setModal] = useState<{ id: string | null; form: TaskForm } | null>(null)

  const load = useCallback(async () => {
    if (!weddingId) return
    setLoading(true)
    try {
      setTasks(await backendClient.admin.listTasks(weddingId, { department_id: department || undefined, important_only: importantOnly }))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load tasks.') })
    } finally {
      setLoading(false)
    }
  }, [weddingId, department, importantOnly])

  useEffect(() => {
    if (!authLoading && can('task.view')) void load()
  }, [authLoading, can, load])

  useEffect(() => {
    if (!weddingId || authLoading) return
    backendClient.admin
      .getTimeline(weddingId, false)
      .then((t) => setCeremonies(t.filter((e) => e.kind === 'ceremony').map((e) => ({ id: e.id, name: e.title }))))
      .catch(() => {})
    backendClient.admin
      .listDepartments(weddingId)
      .then(setDepartments)
      .catch(() => {})
    backendClient.admin
      .listStaff()
      .then((list) => setStaff(list.filter((m) => m.is_active).map((m) => ({ id: m.id, name: m.name }))))
      .catch(() => {})
  }, [weddingId, authLoading])

  const pickable = deptStaff
    ? departments.filter((d) => d.head?.id === myId || d.members.some((m) => m.id === myId))
    : departments
  const visible = useMemo(() => tasks.filter((t) => showDone || t.status !== 'done'), [tasks, showDone])
  const overdue = tasks.filter((t) => t.is_overdue).length
  const important = tasks.filter((t) => t.is_important && t.status !== 'done').length

  function openEdit(t: Task) {
    const { date, time } = istParts(t.due_at)
    setModal({
      id: t.id,
      form: {
        title: t.title,
        description: t.description || '',
        department_id: t.department_id || '',
        priority: t.priority,
        status: t.status,
        due_date: date,
        due_time: time,
        function_id: t.function_id || '',
        assignee: t.assignee_staff_id || (t.assignee_name ? 'name' : ''),
        assignee_name: t.assignee_staff_id ? '' : t.assignee_name || '',
      },
    })
  }

  async function save() {
    if (!modal) return
    const f = modal.form
    if (f.title.trim().length < 2) {
      setNotice({ type: 'error', text: 'Give the task a title.' })
      return
    }
    setBusy(true)
    setNotice(null)
    const staffAssignee = f.assignee && f.assignee !== 'name' ? f.assignee : null
    const body = {
      title: f.title.trim(),
      description: f.description.trim() || null,
      department_id: f.department_id || null,
      priority: f.priority,
      status: f.status,
      due_at: f.due_date ? `${f.due_date}T${f.due_time || '09:00'}:00+05:30` : null,
      function_id: f.function_id || null,
      assignee_staff_id: staffAssignee,
      assignee_name: f.assignee === 'name' ? f.assignee_name.trim() || null : null,
    }
    try {
      if (modal.id) await backendClient.admin.updateTask(weddingId, modal.id, body)
      else await backendClient.admin.createTask(weddingId, body)
      setNotice({ type: 'success', text: `Task "${body.title}" saved.` })
      setModal(null)
      await load()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the task.') })
    } finally {
      setBusy(false)
    }
  }

  async function setStatus(t: Task, status: TaskStatus) {
    try {
      const updated = await backendClient.admin.updateTask(weddingId, t.id, { status })
      setTasks((list) => list.map((x) => (x.id === t.id ? updated : x)))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not update the task.') })
    }
  }

  async function remove(t: Task) {
    if (!window.confirm(`Delete the task "${t.title}"?`)) return
    try {
      await backendClient.admin.deleteTask(weddingId, t.id)
      setTasks((list) => list.filter((x) => x.id !== t.id))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not delete the task.') })
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('task.view')) return <ForbiddenPanel permission="task.view" />

  const set = <K extends keyof TaskForm>(k: K, v: TaskForm[K]) =>
    setModal((m) => (m ? { ...m, form: { ...m.form, [k]: v } } : m))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        subtitle="Saved wedding to-dos with owner and deadline. Urgent and high tasks also show on the timeline."
        actions={
          <>
            <a href="/dashboard/timeline" className={secondaryBtn}>
              <CalendarClock size={14} /> Timeline
            </a>
            {can('task.create') && (
              <button type="button" className={primaryBtn} onClick={() => setModal({ id: null, form: EMPTY })}>
                <Plus size={14} /> Add task
              </button>
            )}
          </>
        }
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">Open</p>
          <p className="mt-1 text-2xl font-semibold text-[#281327]">{tasks.filter((t) => t.status !== 'done').length}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">Important</p>
          <p className="mt-1 text-2xl font-semibold text-amber-900">{important}</p>
        </div>
        <div className={`rounded-2xl border p-4 shadow-xs ${overdue ? 'border-red-200 bg-red-50' : 'border-[#E5E0E2] bg-white'}`}>
          <p className={`text-[11px] font-semibold uppercase tracking-wider ${overdue ? 'text-red-800' : 'text-[#7D7992]'}`}>Overdue</p>
          <p className={`mt-1 text-2xl font-semibold ${overdue ? 'text-red-800' : 'text-[#281327]'}`}>{overdue}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5E0E2] bg-white p-3 shadow-sm">
        <label htmlFor="task-dept" className="sr-only">Department</label>
        <select id="task-dept" value={department} onChange={(e) => setDepartment(e.target.value)} className={`${inputCls} h-10 w-auto`}>
          <option value="">All departments</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <label className="flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E5E0E2] px-3 text-xs font-semibold text-[#5E3D5C]">
          <input type="checkbox" checked={importantOnly} onChange={(e) => setImportantOnly(e.target.checked)} className="h-4 w-4 accent-[#D97387]" />
          Important only
        </label>
        <label className="flex min-h-[40px] items-center gap-2 rounded-xl border border-[#E5E0E2] px-3 text-xs font-semibold text-[#5E3D5C]">
          <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} className="h-4 w-4 accent-[#D97387]" />
          Show done
        </label>
      </div>

      {loading ? (
        <RbacLoading />
      ) : visible.length === 0 ? (
        <EmptyState icon={<ListChecks size={28} />} title="No tasks here" text="Add tasks with an owner and a deadline so nothing is missed on the day." />
      ) : (
        <ul className="space-y-2">
          {visible.map((t) => (
            <li
              key={t.id}
              className={`rounded-2xl border bg-white p-4 shadow-xs ${t.is_overdue ? 'border-red-300' : 'border-[#E5E0E2]'} ${t.status === 'done' ? 'opacity-60' : ''}`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-sm font-semibold text-[#281327] ${t.status === 'done' ? 'line-through' : ''}`}>{t.title}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                    {t.is_overdue && (
                      <span className="flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        <AlertTriangle size={10} /> Overdue
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#7D7992]">
                    {[
                      t.department,
                      t.due_at && `Due ${dueFmt.format(new Date(t.due_at))}`,
                      t.assignee_name && `Owner: ${t.assignee_name}`,
                      t.function_name && `For ${t.function_name}`,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'No deadline or owner yet'}
                  </p>
                  {t.description && <p className="text-xs text-[#5E3D5C]">{t.description}</p>}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {can('task.update') && (
                    <>
                      <label htmlFor={`status-${t.id}`} className="sr-only">Status of {t.title}</label>
                      <select
                        id={`status-${t.id}`}
                        value={t.status}
                        onChange={(e) => void setStatus(t, e.target.value as TaskStatus)}
                        className={`${inputCls} h-10 w-auto text-xs`}
                      >
                        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      {!deptStaff && (
                        <button type="button" aria-label={`Edit ${t.title}`} className={secondaryBtn} onClick={() => openEdit(t)}>
                          <Pencil size={13} />
                        </button>
                      )}
                    </>
                  )}
                  {can('task.delete') && (
                    <button type="button" aria-label={`Delete ${t.title}`} className={secondaryBtn} onClick={() => void remove(t)}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal && (
        <Modal
          title={modal.id ? 'Edit task' : 'Add task'}
          onClose={() => setModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void save()}>
                {busy ? 'Saving…' : 'Save task'}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Task *">
                {(id) => <input id={id} value={modal.form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Confirm sangeet sound check" className={inputCls} />}
              </Field>
            </div>
            <Field label="Priority">
              {(id) => (
                <select id={id} value={modal.form.priority} onChange={(e) => set('priority', e.target.value as TaskPriority)} className={inputCls}>
                  {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              )}
            </Field>
            <Field label="Department">
              {(id) => (
                <select id={id} value={modal.form.department_id} onChange={(e) => set('department_id', e.target.value)} className={inputCls}>
                  <option value="">{deptStaff ? 'Just me' : '—'}</option>
                  {pickable.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              )}
            </Field>
            <Field label="Due date">
              {(id) => <input id={id} type="date" value={modal.form.due_date} onChange={(e) => set('due_date', e.target.value)} className={inputCls} />}
            </Field>
            <Field label="Due time" hint="India time; 9:00 if left blank">
              {(id) => <input id={id} type="time" value={modal.form.due_time} onChange={(e) => set('due_time', e.target.value)} className={inputCls} />}
            </Field>
            <Field label="For ceremony">
              {(id) => (
                <select id={id} value={modal.form.function_id} onChange={(e) => set('function_id', e.target.value)} className={inputCls}>
                  <option value="">Not linked</option>
                  {ceremonies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              )}
            </Field>
            {!deptStaff && <Field label="Owner">
              {(id) => (
                <select id={id} value={modal.form.assignee} onChange={(e) => set('assignee', e.target.value)} className={inputCls}>
                  <option value="">Unassigned</option>
                  {staff.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  <option value="name">Someone else (type a name)</option>
                </select>
              )}
            </Field>}
            {modal.form.assignee === 'name' && (
              <div className="sm:col-span-2">
                <Field label="Owner's name">
                  {(id) => <input id={id} value={modal.form.assignee_name} onChange={(e) => set('assignee_name', e.target.value)} placeholder="e.g. Decor site lead Ravi" className={inputCls} />}
                </Field>
              </div>
            )}
            {modal.id && (
              <Field label="Status">
                {(id) => (
                  <select id={id} value={modal.form.status} onChange={(e) => set('status', e.target.value as TaskStatus)} className={inputCls}>
                    {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                )}
              </Field>
            )}
            <div className="sm:col-span-2">
              <Field label="Notes">
                {(id) => <textarea id={id} rows={3} value={modal.form.description} onChange={(e) => set('description', e.target.value)} className={`${inputCls} h-auto py-2.5`} />}
              </Field>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
