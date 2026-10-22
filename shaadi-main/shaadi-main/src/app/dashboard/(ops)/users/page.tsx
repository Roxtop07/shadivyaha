'use client'

/**
 * Team & Roles (master only): add staff accounts with a role, the weddings
 * they work and their departments; change roles, deactivate, reset passwords.
 * A new member's temporary password is shown once and never stored in clear.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Copy, KeyRound, Pencil, Plus, Power, ShieldCheck, UserCog, Users } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type Department, type StaffRoleKey, type TeamMember } from '@/lib/api/backendClient'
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

const ROLES: { value: StaffRoleKey; label: string; desc: string }[] = [
  { value: 'coordinator', label: 'Coordinator', desc: 'Guests & RSVP, timeline, tasks, minutes, guest messages; sees departments' },
  { value: 'hospitality', label: 'Hospitality', desc: 'Rooms, travel desk, vehicle master and the timeline' },
  { value: 'vendor_manager', label: 'Vendor manager', desc: 'Vendors, quotes, payments and procurement' },
  { value: 'department_staff', label: 'Department staff', desc: "Only their department's tasks and the wedding timeline" },
  { value: 'owner', label: 'Master', desc: 'Everything. Only the master creates or edits weddings, departments and team accounts' },
]
const ROLE_LABEL = Object.fromEntries(ROLES.map((r) => [r.value, r.label])) as Record<StaffRoleKey, string>
const ROLE_STYLE: Record<StaffRoleKey, string> = {
  owner: 'border-[#281327] bg-[#281327] !text-white',
  coordinator: 'border-[#F3C7CF] bg-[#FFF2F0] text-[#9E3B53]',
  hospitality: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  vendor_manager: 'border-amber-200 bg-amber-50 text-amber-900',
  department_staff: 'border-sky-200 bg-sky-50 text-sky-900',
}

type Form = {
  full_name: string
  email: string
  phone: string
  role: StaffRoleKey
  event_ids: string[]
  department_ids: string[]
}
const EMPTY: Form = { full_name: '', email: '', phone: '', role: 'coordinator', event_ids: [], department_ids: [] }

const seenFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

export default function TeamPage() {
  const { can, context, loading: authLoading } = useAuth()
  const myId = context?.user?.id || ''
  const weddings = useMemo(
    () => (context?.memberships ?? []).map((m) => ({ id: m.weddingId, name: m.name })),
    [context?.memberships]
  )
  const [team, setTeam] = useState<TeamMember[]>([])
  const [departments, setDepartments] = useState<Record<string, Department[]>>({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [modal, setModal] = useState<{ id: string | null; form: Form } | null>(null)
  const [secret, setSecret] = useState<{ name: string; email: string; password: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [showInactive, setShowInactive] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setTeam(await backendClient.admin.listTeam())
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load the team.') })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authLoading && can('user.view')) void load()
  }, [authLoading, can, load])

  useEffect(() => {
    if (authLoading || !can('user.view')) return
    for (const w of weddings) {
      backendClient.admin
        .listDepartments(w.id)
        .then((list) => setDepartments((d) => ({ ...d, [w.id]: list })))
        .catch(() => {})
    }
  }, [authLoading, can, weddings])

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setModal((m) => (m ? { ...m, form: { ...m.form, [key]: value } } : m))

  function toggle(key: 'event_ids' | 'department_ids', id: string) {
    if (!modal) return
    const ids = modal.form[key]
    set(key, ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
  }

  function openEdit(m: TeamMember) {
    setModal({
      id: m.id,
      form: {
        full_name: m.full_name,
        email: m.email,
        phone: m.phone || '',
        role: m.role,
        event_ids: m.weddings.map((w) => w.id),
        department_ids: m.departments.filter((d) => !d.is_head).map((d) => d.id),
      },
    })
  }

  async function save() {
    if (!modal) return
    const f = modal.form
    if (f.full_name.trim().length < 2 || (!modal.id && !f.email.includes('@'))) {
      setNotice({ type: 'error', text: 'Enter the full name and a work email.' })
      return
    }
    setBusy(true)
    setNotice(null)
    try {
      if (modal.id) {
        await backendClient.admin.updateTeamMember(modal.id, {
          full_name: f.full_name.trim(),
          phone: f.phone.trim() || null,
          role: f.role,
          event_ids: f.event_ids,
          department_ids: f.department_ids,
        })
        setNotice({ type: 'success', text: `${f.full_name.trim()} updated. A role change signs them out; they sign in again to see their new desk.` })
      } else {
        const created = await backendClient.admin.addTeamMember({
          full_name: f.full_name.trim(),
          email: f.email.trim(),
          phone: f.phone.trim() || null,
          role: f.role,
          event_ids: f.event_ids,
          department_ids: f.department_ids,
        })
        setSecret({ name: created.full_name, email: created.email, password: created.temporary_password })
        setCopied(false)
      }
      setModal(null)
      await load()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the team member.') })
    } finally {
      setBusy(false)
    }
  }

  async function setActive(m: TeamMember, active: boolean) {
    if (!active && !window.confirm(`Deactivate ${m.full_name}? They are signed out at once and cannot sign in.`)) return
    try {
      await backendClient.admin.updateTeamMember(m.id, { is_active: active })
      setNotice({ type: 'success', text: `${m.full_name} ${active ? 'can sign in again' : 'is deactivated'}.` })
      await load()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not change the account.') })
    }
  }

  async function resetPassword(m: TeamMember) {
    if (!window.confirm(`Make a new temporary password for ${m.full_name}? Their old password stops working.`)) return
    try {
      const { temporary_password } = await backendClient.admin.resetTeamPassword(m.id)
      setSecret({ name: m.full_name, email: m.email, password: temporary_password })
      setCopied(false)
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not reset the password.') })
    }
  }

  async function copySecret() {
    if (!secret) return
    try {
      await navigator.clipboard.writeText(`ShadiVyaha sign-in\nEmail: ${secret.email}\nTemporary password: ${secret.password}`)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('user.view')) return <ForbiddenPanel permission="user.view" />

  const shown = team.filter((m) => showInactive || m.is_active)
  const inactive = team.length - team.filter((m) => m.is_active).length
  const counts = ROLES.map((r) => ({ ...r, n: team.filter((m) => m.is_active && m.role === r.value).length }))
  const pickedWeddings = modal ? weddings.filter((w) => modal.form.event_ids.includes(w.id) || modal.form.role === 'department_staff') : []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team & Roles"
        subtitle="Who can sign in, what each person sees, and which weddings and departments they work"
        actions={
          <button type="button" className={primaryBtn} onClick={() => setModal({ id: null, form: EMPTY })}>
            <Plus size={14} /> Add team member
          </button>
        }
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {counts.map((r) => (
          <div key={r.value} className="rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">{r.label}</p>
            <p className="mt-1 text-2xl font-semibold text-[#281327]">{r.n}</p>
            <p className="mt-1 text-[11px] leading-snug text-[#7D7992]">{r.desc}</p>
          </div>
        ))}
      </div>

      {inactive > 0 && (
        <label className="flex w-fit min-h-[40px] items-center gap-2 rounded-xl border border-[#E5E0E2] bg-white px-3 text-xs font-semibold text-[#5E3D5C]">
          <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} className="h-4 w-4 accent-[#D97387]" />
          Show {inactive} deactivated
        </label>
      )}

      {loading ? (
        <RbacLoading />
      ) : shown.length === 0 ? (
        <EmptyState icon={<Users size={28} />} title="No team members yet" text="Add your coordinators, hospitality and department staff." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="bg-[#FFFDFD]">
                <tr>
                  {['Name', 'Role', 'Weddings', 'Departments', 'Last sign-in', ''].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((m) => (
                  <tr key={m.id} className={`border-t border-[#F0E6E8] align-top ${m.is_active ? '' : 'bg-[#FAF7F8] opacity-70'}`}>
                    <td className="px-4 py-3 text-sm">
                      <p className="font-semibold text-[#281327]">
                        {m.full_name}
                        {m.id === myId && <span className="ml-1.5 text-xs font-normal text-[#7D7992]">(you)</span>}
                      </p>
                      <p className="text-xs text-[#7D7992]">{m.email}</p>
                      {m.phone && (
                        <a href={`tel:${m.phone}`} className="text-xs text-[#D97387] hover:underline">{m.phone}</a>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ROLE_STYLE[m.role]}`}>
                        {ROLE_LABEL[m.role] ?? m.role}
                      </span>
                      {!m.is_active && <p className="mt-1 text-[11px] font-semibold text-red-700">Deactivated</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5E3D5C]">
                      {m.role === 'owner' ? 'All weddings' : m.weddings.map((w) => w.name).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5E3D5C]">
                      {m.departments.length
                        ? m.departments.map((d) => (d.is_head ? `${d.name} (head)` : d.name)).join(', ')
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#7D7992]">
                      {m.last_login_at ? seenFmt.format(new Date(m.last_login_at)) : 'Never'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" aria-label={`Edit ${m.full_name}`} className={secondaryBtn} onClick={() => openEdit(m)}>
                          <Pencil size={13} />
                        </button>
                        {m.id !== myId && (
                          <>
                            <button type="button" aria-label={`New password for ${m.full_name}`} title="New temporary password" className={secondaryBtn} onClick={() => void resetPassword(m)}>
                              <KeyRound size={13} />
                            </button>
                            <button
                              type="button"
                              aria-label={`${m.is_active ? 'Deactivate' : 'Reactivate'} ${m.full_name}`}
                              title={m.is_active ? 'Deactivate' : 'Reactivate'}
                              className={`${secondaryBtn} ${m.is_active ? 'hover:!border-red-300 hover:!text-red-700' : ''}`}
                              onClick={() => void setActive(m, !m.is_active)}
                            >
                              <Power size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="flex items-start gap-2 text-xs text-[#7D7992]">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Deactivating someone or changing their role signs them out straight away. Department heads are chosen on the Departments page.
      </p>

      {modal && (
        <Modal
          wide
          title={modal.id ? 'Edit team member' : 'Add team member'}
          subtitle={modal.id ? modal.form.email : 'They get a temporary password to sign in with'}
          onClose={() => setModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void save()}>
                {busy ? 'Saving…' : modal.id ? 'Save changes' : 'Add and make password'}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name *">
              {(id) => <input id={id} value={modal.form.full_name} onChange={(e) => set('full_name', e.target.value)} autoComplete="off" className={inputCls} />}
            </Field>
            <Field label="Phone" hint="For WhatsApp and calls on the day">
              {(id) => <input id={id} type="tel" value={modal.form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="98290 12345" className={inputCls} />}
            </Field>
            {!modal.id && (
              <div className="sm:col-span-2">
                <Field label="Work email *" hint="They sign in with this">
                  {(id) => <input id={id} type="email" value={modal.form.email} onChange={(e) => set('email', e.target.value)} autoComplete="off" className={inputCls} />}
                </Field>
              </div>
            )}
          </div>

          <fieldset className="space-y-2">
            <legend className={labelCls}>Role *</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ROLES.map((r) => {
                const lockedSelf = modal.id === myId && r.value !== 'owner'
                return (
                  <label
                    key={r.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                      modal.form.role === r.value ? 'border-[#D97387] bg-[#FFF2F0]' : 'border-[#E5E0E2]'
                    } ${lockedSelf ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={r.value}
                      checked={modal.form.role === r.value}
                      disabled={lockedSelf}
                      onChange={() => set('role', r.value)}
                      className="mt-0.5 h-4 w-4 accent-[#D97387]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#281327]">{r.label}</span>
                      <span className="block text-xs text-[#7D7992]">{r.desc}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {modal.form.role !== 'owner' && (
            <fieldset className="space-y-2">
              <legend className={labelCls}>Weddings they work</legend>
              {weddings.length === 0 ? (
                <p className="text-xs text-[#7D7992]">No weddings yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {weddings.map((w) => (
                    <label key={w.id} className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#E5E0E2] px-3 text-sm text-[#281327]">
                      <input
                        type="checkbox"
                        checked={modal.form.event_ids.includes(w.id)}
                        onChange={() => toggle('event_ids', w.id)}
                        className="h-4 w-4 accent-[#D97387]"
                      />
                      {w.name}
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
          )}

          {modal.form.role !== 'owner' && (
            <fieldset className="space-y-2">
              <legend className={labelCls}>
                Departments {modal.form.role === 'department_staff' ? '*' : '(optional)'}
              </legend>
              {pickedWeddings.every((w) => !(departments[w.id] ?? []).length) ? (
                <p className="text-xs text-[#7D7992]">
                  {modal.form.role === 'department_staff'
                    ? 'No departments yet. Create them on the Departments page, then add this person.'
                    : 'Pick a wedding above to see its departments.'}
                </p>
              ) : (
                <div className="space-y-2">
                  {pickedWeddings.map((w) =>
                    (departments[w.id] ?? []).length ? (
                      <div key={w.id}>
                        {weddings.length > 1 && <p className="mb-1 text-[11px] font-semibold text-[#7D7992]">{w.name}</p>}
                        <div className="flex flex-wrap gap-2">
                          {(departments[w.id] ?? []).map((d) => (
                            <label key={d.id} className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#E5E0E2] px-3 text-sm text-[#281327]">
                              <input
                                type="checkbox"
                                checked={modal.form.department_ids.includes(d.id)}
                                onChange={() => toggle('department_ids', d.id)}
                                className="h-4 w-4 accent-[#D97387]"
                              />
                              {d.name}
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
              <p className="text-[11px] text-[#7D7992]">Adding someone to a department also puts them on that wedding.</p>
            </fieldset>
          )}
        </Modal>
      )}

      {secret && (
        <Modal
          title="Temporary password"
          subtitle="Shown only once. Send it to them privately."
          onClose={() => setSecret(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => void copySecret()}>
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy sign-in details'}
              </button>
              <button type="button" className={primaryBtn} onClick={() => setSecret(null)}>Done</button>
            </>
          }
        >
          <div className="flex items-center gap-3">
            <UserCog size={20} className="shrink-0 text-[#D97387]" />
            <div>
              <p className="text-sm font-semibold text-[#281327]">{secret.name}</p>
              <p className="text-xs text-[#7D7992]">{secret.email}</p>
            </div>
          </div>
          <p className="select-all rounded-xl border border-dashed border-[#D97387] bg-[#FFF9F9] px-4 py-3 text-center font-mono text-lg font-bold tracking-wide text-[#281327]">
            {secret.password}
          </p>
          <p className="text-xs text-[#7D7992]">
            They sign in at the staff login with their email and this password. If it is lost, make a new one from the key button.
          </p>
        </Modal>
      )}
    </div>
  )
}
