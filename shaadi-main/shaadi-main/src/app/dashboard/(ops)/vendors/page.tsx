'use client'

/**
 * Vendors & Procurement.
 *  - "Booked for this wedding": vendors selected for the wedding, with quote,
 *    payments and balance; opening one shows its procurement list.
 *  - "Vendor directory": the company's vendors by category; select any of them
 *    for this wedding.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, PackagePlus, Pencil, Phone, Plus, Star, Store, Trash2 } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import {
  backendClient,
  type BookingStatus,
  type ProcurementItem,
  type ProcurementStatus,
  type VendorBooking,
  type VendorCategory,
  type VendorRecord,
} from '@/lib/api/backendClient'
import {
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeader,
  errorText,
  inputCls,
  inr,
  primaryBtn,
  secondaryBtn,
  type NoticeValue,
} from '@/components/desk/ui'

const BOOKING_STATUSES: { value: BookingStatus; label: string }[] = [
  { value: 'enquiry', label: 'Enquiry' },
  { value: 'quoted', label: 'Quote received' },
  { value: 'negotiating', label: 'Negotiating' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'contract_signed', label: 'Contract signed' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]
const ITEM_STATUSES: { value: ProcurementStatus; label: string }[] = [
  { value: 'requested', label: 'Requested' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'ordered', label: 'Ordered' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]
const statusLabel = (s: BookingStatus) => BOOKING_STATUSES.find((x) => x.value === s)?.label ?? s

type VendorForm = {
  business_name: string
  category_id: string
  subcategory_name: string
  contact_name: string
  phone: string
  whatsapp: string
  email: string
  city: string
  gstin: string
  typical_rate_min: string
  typical_rate_max: string
  pricing_unit: string
  is_preferred: boolean
  internal_notes: string
}

const num = (v: string) => (v.trim() === '' ? null : Number(v))

export default function VendorsPage() {
  const { can, context, loading: authLoading } = useAuth()
  const weddingId = context?.activeWeddingId || ''
  const canManage = can('vendor.manage')
  const [tab, setTab] = useState<'booked' | 'directory'>('booked')
  const [categories, setCategories] = useState<VendorCategory[]>([])
  const [categoryId, setCategoryId] = useState('')
  const [vendors, setVendors] = useState<VendorRecord[]>([])
  const [bookings, setBookings] = useState<VendorBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [vendorModal, setVendorModal] = useState<{ id: string | null; form: VendorForm } | null>(null)
  const [openBooking, setOpenBooking] = useState<VendorBooking | null>(null)

  const loadAll = useCallback(async () => {
    if (!weddingId) return
    setLoading(true)
    try {
      const [cats, booked] = await Promise.all([
        backendClient.admin.listVendorCategories(),
        backendClient.admin.listVendorBookings(weddingId),
      ])
      setCategories(cats)
      setBookings(booked)
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load vendors.') })
    } finally {
      setLoading(false)
    }
  }, [weddingId])

  const loadVendors = useCallback(async () => {
    try {
      setVendors(await backendClient.admin.listVendors(categoryId || undefined))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load the vendor directory.') })
    }
  }, [categoryId])

  useEffect(() => {
    if (!authLoading && can('vendor.view')) void loadAll()
  }, [authLoading, can, loadAll])

  useEffect(() => {
    if (!authLoading && can('vendor.view')) void loadVendors()
  }, [authLoading, can, loadVendors])

  const bookedVendorIds = useMemo(
    () => new Set(bookings.filter((b) => b.status !== 'cancelled').map((b) => b.vendor.id)),
    [bookings]
  )
  const live = bookings.filter((b) => b.status !== 'cancelled')
  const totalAgreed = live.reduce((n, b) => n + (b.final_amount ?? b.negotiated_amount ?? b.quoted_amount ?? 0), 0)
  const totalPaid = live.reduce((n, b) => n + (b.total_paid_amount || 0), 0)

  async function select(v: VendorRecord) {
    setBusy(true)
    setNotice(null)
    try {
      const b = await backendClient.admin.createVendorBooking(weddingId, { vendor_id: v.id })
      setBookings((list) => [...list, b])
      setNotice({ type: 'success', text: `${v.business_name} selected for this wedding. Open it under "Booked" to add the quote and items.` })
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not select the vendor.') })
    } finally {
      setBusy(false)
    }
  }

  async function saveVendor() {
    if (!vendorModal) return
    const f = vendorModal.form
    if (f.business_name.trim().length < 2 || !f.category_id) {
      setNotice({ type: 'error', text: 'Enter the vendor name and choose a category.' })
      return
    }
    setBusy(true)
    setNotice(null)
    const body = {
      business_name: f.business_name.trim(),
      category_id: f.category_id,
      subcategory_name: f.subcategory_name.trim() || null,
      contact_name: f.contact_name.trim() || null,
      phone: f.phone.trim() || null,
      whatsapp: f.whatsapp.trim() || null,
      email: f.email.trim() || null,
      city: f.city.trim() || null,
      gstin: f.gstin.trim() || null,
      typical_rate_min: num(f.typical_rate_min),
      typical_rate_max: num(f.typical_rate_max),
      pricing_unit: f.pricing_unit.trim() || null,
      is_preferred: f.is_preferred,
      internal_notes: f.internal_notes.trim() || null,
    } as const
    try {
      if (vendorModal.id) await backendClient.admin.updateVendor(vendorModal.id, body as any)
      else await backendClient.admin.createVendor(body as any)
      setNotice({ type: 'success', text: `${body.business_name} saved in the vendor directory.` })
      setVendorModal(null)
      await Promise.all([loadVendors(), loadAll()])
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the vendor.') })
    } finally {
      setBusy(false)
    }
  }

  async function addCategory() {
    const name = window.prompt('New vendor category (e.g. Fireworks)')
    if (!name || name.trim().length < 2) return
    try {
      await backendClient.admin.createVendorCategory(name.trim())
      await loadAll()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not add the category.') })
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('vendor.view')) return <ForbiddenPanel permission="vendor.view" />

  const blankVendor = (): VendorForm => ({
    business_name: '', category_id: categoryId || categories[0]?.id || '', subcategory_name: '', contact_name: '', phone: '',
    whatsapp: '', email: '', city: '', gstin: '', typical_rate_min: '', typical_rate_max: '', pricing_unit: '',
    is_preferred: false, internal_notes: '',
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendors & Procurement"
        subtitle="Pick vendors for this wedding from your directory, track quotes and payments, and list what each one supplies"
        actions={
          canManage && (
            <button type="button" className={primaryBtn} onClick={() => setVendorModal({ id: null, form: blankVendor() })}>
              <Plus size={14} /> Add vendor
            </button>
          )
        }
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card label="Vendors booked" value={String(live.length)} />
        <Card label="Agreed total" value={inr(totalAgreed)} />
        <Card label="Balance to pay" value={inr(totalAgreed - totalPaid)} />
      </div>

      <div role="tablist" aria-label="Vendors" className="inline-flex rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] p-1">
        {([['booked', `Booked for this wedding (${live.length})`], ['directory', 'Vendor directory']] as const).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[40px] rounded-lg px-4 text-xs font-semibold ${tab === key ? 'bg-white text-[#D97387] shadow-xs' : 'text-[#7D7992] hover:text-[#281327]'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <RbacLoading />
      ) : tab === 'booked' ? (
        bookings.length === 0 ? (
          <EmptyState
            icon={<Store size={28} />}
            title="No vendors booked yet"
            text="Open the vendor directory and choose 'Select for this wedding' on the vendors you are working with."
            action={<button type="button" className={secondaryBtn} onClick={() => setTab('directory')}>Open vendor directory</button>}
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#E5E0E2] text-[11px] uppercase tracking-wider text-[#7D7992]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Vendor</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Agreed</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Paid</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Balance</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Items</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className={`border-b border-[#F0E6E8] last:border-0 ${b.status === 'cancelled' ? 'opacity-50' : ''}`}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#281327]">{b.vendor.business_name}</p>
                      <p className="text-xs text-[#7D7992]">{[b.vendor.category_name, b.vendor.subcategory_name].filter(Boolean).join(' · ')}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#5E3D5C]">{statusLabel(b.status)}</td>
                    <td className="px-4 py-3 text-right">{inr(b.final_amount ?? b.negotiated_amount ?? b.quoted_amount)}</td>
                    <td className="px-4 py-3 text-right">{inr(b.total_paid_amount)}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${b.balance_due && b.balance_due > 0 ? 'text-[#C45A6F]' : 'text-emerald-700'}`}>
                      {inr(b.balance_due)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      {b.procurement_count} · {inr(b.procurement_total)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" className={secondaryBtn} onClick={() => setOpenBooking(b)}>
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_1fr]">
          <nav aria-label="Vendor categories" className="rounded-2xl border border-[#E5E0E2] bg-white p-2 shadow-sm lg:self-start">
            <ul className="flex gap-1 overflow-x-auto lg:flex-col">
              <li>
                <CategoryButton active={categoryId === ''} onClick={() => setCategoryId('')} label="All vendors" count={categories.reduce((n, c) => n + c.vendor_count, 0)} />
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <CategoryButton active={categoryId === c.id} onClick={() => setCategoryId(c.id)} label={c.name} count={c.vendor_count} />
                </li>
              ))}
            </ul>
            {canManage && (
              <button type="button" onClick={() => void addCategory()} className="mt-2 hidden w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#D97387] hover:bg-[#FFF2F0] lg:block">
                + New category
              </button>
            )}
          </nav>

          {vendors.length === 0 ? (
            <EmptyState
              icon={<Store size={28} />}
              title="No vendors in this category"
              text="Add the vendors you work with: contact, city and typical rates. You can then select them for any wedding."
            />
          ) : (
            <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
              {vendors.map((v) => {
                const selected = bookedVendorIds.has(v.id)
                return (
                  <div key={v.id} className="rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-1.5 font-semibold text-[#281327]">
                          {v.business_name}
                          {v.is_preferred && <Star size={13} className="fill-amber-400 text-amber-500" aria-label="Preferred vendor" />}
                        </p>
                        <p className="text-xs text-[#7D7992]">{[v.category_name, v.subcategory_name, v.city].filter(Boolean).join(' · ')}</p>
                      </div>
                      {canManage && (
                        <button
                          type="button"
                          aria-label={`Edit ${v.business_name}`}
                          className={secondaryBtn}
                          onClick={() =>
                            setVendorModal({
                              id: v.id,
                              form: {
                                business_name: v.business_name, category_id: v.category_id || '', subcategory_name: v.subcategory_name || '',
                                contact_name: v.contact_name || '', phone: v.phone || '', whatsapp: v.whatsapp || '', email: v.email || '',
                                city: v.city || '', gstin: v.gstin || '',
                                typical_rate_min: v.typical_rate_min == null ? '' : String(v.typical_rate_min),
                                typical_rate_max: v.typical_rate_max == null ? '' : String(v.typical_rate_max),
                                pricing_unit: v.pricing_unit || '', is_preferred: v.is_preferred, internal_notes: v.internal_notes || '',
                              },
                            })
                          }
                        >
                          <Pencil size={13} />
                        </button>
                      )}
                    </div>
                    <div className="mt-2 space-y-0.5 text-xs text-[#5E3D5C]">
                      {v.contact_name && <p>{v.contact_name}</p>}
                      {v.phone && (
                        <a href={`tel:${v.phone}`} className="flex min-h-[28px] items-center gap-1 text-[#D97387] hover:underline">
                          <Phone size={12} /> {v.phone}
                        </a>
                      )}
                      {(v.typical_rate_min != null || v.typical_rate_max != null) && (
                        <p>
                          Typical {inr(v.typical_rate_min)}{v.typical_rate_max != null ? ` – ${inr(v.typical_rate_max)}` : ''}
                          {v.pricing_unit ? ` ${v.pricing_unit}` : ''}
                        </p>
                      )}
                    </div>
                    {canManage && (
                      <button
                        type="button"
                        disabled={selected || busy}
                        onClick={() => void select(v)}
                        className={`mt-3 w-full ${selected ? secondaryBtn : primaryBtn}`}
                      >
                        {selected ? (
                          <>
                            <Check size={14} /> Selected for this wedding
                          </>
                        ) : (
                          'Select for this wedding'
                        )}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {vendorModal && (
        <Modal
          title={vendorModal.id ? 'Edit vendor' : 'Add vendor'}
          subtitle="Saved in the company directory, usable for every wedding"
          wide
          onClose={() => setVendorModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setVendorModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void saveVendor()}>
                {busy ? 'Saving…' : 'Save vendor'}
              </button>
            </>
          }
        >
          <VendorFields form={vendorModal.form} categories={categories} onChange={(form) => setVendorModal((m) => (m ? { ...m, form } : m))} />
        </Modal>
      )}

      {openBooking && (
        <BookingPanel
          weddingId={weddingId}
          booking={openBooking}
          canManage={canManage}
          onClose={() => setOpenBooking(null)}
          onChanged={(b) => {
            setBookings((list) => list.map((x) => (x.id === b.id ? b : x)))
            setOpenBooking(b)
          }}
          refreshTotals={loadAll}
        />
      )}
    </div>
  )
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-xs">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[#281327]">{value}</p>
    </div>
  )
}

function CategoryButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[40px] w-full items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 text-left text-xs font-semibold ${
        active ? 'bg-[#FFF2F0] text-[#D97387]' : 'text-[#5E3D5C] hover:bg-[#FFF9F9]'
      }`}
    >
      <span>{label}</span>
      <span className="text-[11px] font-medium text-[#7D7992]">{count}</span>
    </button>
  )
}

function VendorFields({ form, categories, onChange }: { form: VendorForm; categories: VendorCategory[]; onChange: (f: VendorForm) => void }) {
  const set = <K extends keyof VendorForm>(k: K, v: VendorForm[K]) => onChange({ ...form, [k]: v })
  const text = (k: keyof VendorForm, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label}>
      {(id) => <input id={id} value={form[k] as string} onChange={(e) => set(k, e.target.value as any)} className={inputCls} {...props} />}
    </Field>
  )
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {text('business_name', 'Vendor / business name *')}
      <Field label="Category *">
        {(id) => (
          <select id={id} value={form.category_id} onChange={(e) => set('category_id', e.target.value)} className={inputCls}>
            <option value="">Choose…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
      </Field>
      {text('subcategory_name', 'Speciality (optional)', { placeholder: 'e.g. Mehendi artist, Mandap decor' })}
      {text('contact_name', 'Contact person')}
      {text('phone', 'Phone', { type: 'tel', inputMode: 'tel' })}
      {text('whatsapp', 'WhatsApp', { type: 'tel', inputMode: 'tel' })}
      {text('email', 'Email', { type: 'email' })}
      {text('city', 'City')}
      {text('gstin', 'GSTIN')}
      {text('pricing_unit', 'Pricing unit', { placeholder: 'e.g. per plate, per day' })}
      {text('typical_rate_min', 'Typical rate from (₹)', { type: 'number', inputMode: 'decimal', min: 0 })}
      {text('typical_rate_max', 'Typical rate to (₹)', { type: 'number', inputMode: 'decimal', min: 0 })}
      <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#281327] sm:col-span-2">
        <input type="checkbox" checked={form.is_preferred} onChange={(e) => set('is_preferred', e.target.checked)} className="h-4 w-4 accent-[#D97387]" />
        Preferred vendor
      </label>
      <div className="sm:col-span-2">
        <Field label="Internal notes">
          {(id) => <textarea id={id} rows={2} value={form.internal_notes} onChange={(e) => set('internal_notes', e.target.value)} className={`${inputCls} h-auto py-2.5`} />}
        </Field>
      </div>
    </div>
  )
}

/** Side window for one booked vendor: status, money, and its procurement list. */
function BookingPanel({
  weddingId,
  booking,
  canManage,
  onClose,
  onChanged,
  refreshTotals,
}: {
  weddingId: string
  booking: VendorBooking
  canManage: boolean
  onClose: () => void
  onChanged: (b: VendorBooking) => void
  refreshTotals: () => Promise<void>
}) {
  const [form, setForm] = useState({
    status: booking.status,
    scope_of_work: booking.scope_of_work || '',
    quoted_amount: booking.quoted_amount == null ? '' : String(booking.quoted_amount),
    negotiated_amount: booking.negotiated_amount == null ? '' : String(booking.negotiated_amount),
    final_amount: booking.final_amount == null ? '' : String(booking.final_amount),
    advance_amount: booking.advance_amount == null ? '' : String(booking.advance_amount),
    total_paid_amount: String(booking.total_paid_amount ?? 0),
    notes: booking.notes || '',
  })
  const [items, setItems] = useState<ProcurementItem[]>([])
  const [newItem, setNewItem] = useState({ item_name: '', quantity: '1', unit: '', unit_cost: '', needed_by: '' })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)

  const loadItems = useCallback(async () => {
    try {
      setItems(await backendClient.admin.listProcurement(weddingId, booking.id))
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load items.') })
    }
  }, [weddingId, booking.id])

  useEffect(() => {
    void loadItems()
  }, [loadItems])

  async function saveBooking() {
    setBusy(true)
    setNotice(null)
    try {
      const b = await backendClient.admin.updateVendorBooking(weddingId, booking.id, {
        status: form.status,
        scope_of_work: form.scope_of_work.trim() || null,
        quoted_amount: num(form.quoted_amount),
        negotiated_amount: num(form.negotiated_amount),
        final_amount: num(form.final_amount),
        advance_amount: num(form.advance_amount),
        total_paid_amount: num(form.total_paid_amount) ?? 0,
        notes: form.notes.trim() || null,
      })
      onChanged(b)
      setNotice({ type: 'success', text: 'Saved.' })
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save.') })
    } finally {
      setBusy(false)
    }
  }

  async function addItem() {
    if (!newItem.item_name.trim()) return
    setBusy(true)
    try {
      await backendClient.admin.createProcurement(weddingId, booking.id, {
        item_name: newItem.item_name.trim(),
        quantity: Number(newItem.quantity) || 1,
        unit: newItem.unit.trim() || null,
        unit_cost: num(newItem.unit_cost),
        needed_by: newItem.needed_by || null,
      })
      setNewItem({ item_name: '', quantity: '1', unit: '', unit_cost: '', needed_by: '' })
      await loadItems()
      await refreshTotals()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not add the item.') })
    } finally {
      setBusy(false)
    }
  }

  async function setItemStatus(item: ProcurementItem, status: ProcurementStatus) {
    try {
      const updated = await backendClient.admin.updateProcurement(weddingId, item.id, { status })
      setItems((list) => list.map((x) => (x.id === item.id ? updated : x)))
      await refreshTotals()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not update the item.') })
    }
  }

  async function removeItem(item: ProcurementItem) {
    try {
      await backendClient.admin.deleteProcurement(weddingId, item.id)
      setItems((list) => list.filter((x) => x.id !== item.id))
      await refreshTotals()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not remove the item.') })
    }
  }

  const money = (k: keyof typeof form, label: string) => (
    <Field label={label}>
      {(id) => (
        <input id={id} type="number" inputMode="decimal" min={0} disabled={!canManage} value={form[k] as string} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} className={inputCls} />
      )}
    </Field>
  )
  const itemsTotal = items.filter((i) => i.status !== 'cancelled').reduce((n, i) => n + (i.total_cost ?? 0), 0)

  return (
    <Modal
      title={booking.vendor.business_name}
      subtitle={[booking.vendor.category_name, booking.vendor.contact_name, booking.vendor.phone].filter(Boolean).join(' · ')}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className={secondaryBtn} onClick={onClose}>Close</button>
          {canManage && (
            <button type="button" className={primaryBtn} disabled={busy} onClick={() => void saveBooking()}>
              {busy ? 'Saving…' : 'Save quote & payments'}
            </button>
          )}
        </>
      }
    >
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Status">
          {(id) => (
            <select id={id} disabled={!canManage} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as BookingStatus }))} className={inputCls}>
              {BOOKING_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          )}
        </Field>
        {money('quoted_amount', 'Quoted (₹)')}
        {money('negotiated_amount', 'Negotiated (₹)')}
        {money('final_amount', 'Final (₹)')}
        {money('advance_amount', 'Advance due (₹)')}
        {money('total_paid_amount', 'Paid so far (₹)')}
        <div className="sm:col-span-3">
          <Field label="Scope of work">
            {(id) => <textarea id={id} rows={2} disabled={!canManage} value={form.scope_of_work} onChange={(e) => setForm((f) => ({ ...f, scope_of_work: e.target.value }))} className={`${inputCls} h-auto py-2.5`} />}
          </Field>
        </div>
        <div className="sm:col-span-3">
          <Field label="Notes">
            {(id) => <textarea id={id} rows={2} disabled={!canManage} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className={`${inputCls} h-auto py-2.5`} />}
          </Field>
        </div>
      </div>

      <section aria-labelledby="proc-title" className="rounded-2xl border border-[#E5E0E2] p-4">
        <div className="flex items-center justify-between">
          <h3 id="proc-title" className="text-sm font-semibold text-[#281327]">Procurement from this vendor</h3>
          <span className="text-xs font-semibold text-[#5E3D5C]">Total {inr(itemsTotal)}</span>
        </div>
        {items.length === 0 ? (
          <p className="mt-2 text-xs text-[#7D7992]">No items yet. Add what you are buying: flowers, chairs, sweets boxes…</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#F0E6E8]">
            {items.map((i) => (
              <li key={i.id} className={`flex flex-wrap items-center justify-between gap-2 py-2 ${i.status === 'cancelled' ? 'opacity-50' : ''}`}>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#281327]">{i.item_name}</p>
                  <p className="text-xs text-[#7D7992]">
                    {i.quantity} {i.unit || ''}
                    {i.unit_cost != null ? ` × ${inr(i.unit_cost)} = ${inr(i.total_cost)}` : ''}
                    {i.needed_by ? ` · needed by ${i.needed_by}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor={`item-${i.id}`} className="sr-only">Status of {i.item_name}</label>
                  <select
                    id={`item-${i.id}`}
                    disabled={!canManage}
                    value={i.status}
                    onChange={(e) => void setItemStatus(i, e.target.value as ProcurementStatus)}
                    className={`${inputCls} h-9 w-auto text-xs`}
                  >
                    {ITEM_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  {canManage && (
                    <button type="button" aria-label={`Remove ${i.item_name}`} onClick={() => void removeItem(i)} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7D7992] hover:bg-[#FFF2F0] hover:text-red-700">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {canManage && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6">
            <input aria-label="Item" placeholder="Item" value={newItem.item_name} onChange={(e) => setNewItem((n) => ({ ...n, item_name: e.target.value }))} className={`${inputCls} col-span-2`} />
            <input aria-label="Quantity" type="number" inputMode="decimal" min={0} placeholder="Qty" value={newItem.quantity} onChange={(e) => setNewItem((n) => ({ ...n, quantity: e.target.value }))} className={inputCls} />
            <input aria-label="Unit" placeholder="Unit" value={newItem.unit} onChange={(e) => setNewItem((n) => ({ ...n, unit: e.target.value }))} className={inputCls} />
            <input aria-label="Unit cost in rupees" type="number" inputMode="decimal" min={0} placeholder="₹ each" value={newItem.unit_cost} onChange={(e) => setNewItem((n) => ({ ...n, unit_cost: e.target.value }))} className={inputCls} />
            <input aria-label="Needed by" type="date" value={newItem.needed_by} onChange={(e) => setNewItem((n) => ({ ...n, needed_by: e.target.value }))} className={inputCls} />
            <button type="button" disabled={busy || !newItem.item_name.trim()} onClick={() => void addItem()} className={`${secondaryBtn} col-span-2 sm:col-span-6`}>
              <PackagePlus size={14} /> Add item
            </button>
          </div>
        )}
      </section>
    </Modal>
  )
}
