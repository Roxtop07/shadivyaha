'use client'

/**
 * Travel Master — the company's cars and drivers as list tables, plus a
 * capacity check of seats against guests arriving each day.
 * Shared by every wedding; the Ops Board picks cars and drivers from here.
 */

import { useCallback, useEffect, useState } from 'react'
import { Accessibility, AlertTriangle, Briefcase, CarFront, Pencil, Plus, Snowflake, UserRound } from 'lucide-react'
import { backendClient, type Driver, type TravelPickup, type Vehicle } from '@/lib/api/backendClient'
import {
  EmptyState,
  Field,
  Modal,
  Notice,
  errorText,
  inputCls,
  primaryBtn,
  secondaryBtn,
  type NoticeValue,
} from '@/components/desk/ui'

type VehicleForm = {
  registration_number: string
  make_model: string
  vehicle_class: string
  seat_capacity: number
  luggage_capacity: string
  has_ac: boolean
  wheelchair_accessible: boolean
  has_luggage_carrier: boolean
  default_driver_id: string
}

type DriverForm = {
  full_name: string
  phone: string
  alternate_phone: string
  licence_number: string
  languages: string
  notes: string
}

const EMPTY_VEHICLE: VehicleForm = {
  registration_number: '',
  make_model: '',
  vehicle_class: 'SUV',
  seat_capacity: 6,
  luggage_capacity: '',
  has_ac: true,
  wheelchair_accessible: false,
  has_luggage_carrier: false,
  default_driver_id: '',
}
const EMPTY_DRIVER: DriverForm = { full_name: '', phone: '', alternate_phone: '', licence_number: '', languages: 'Hindi, English', notes: '' }
const VEHICLE_CLASSES = ['Sedan', 'SUV', 'Luxury Sedan', 'Luxury SUV', 'Tempo Traveller', 'Mini Bus', 'Coach', 'Vintage / Wedding Car']

const th = 'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]'
const td = 'px-4 py-3 align-middle'

export default function FleetMaster({
  canManage,
  pickups,
  onFleetChanged,
}: {
  canManage: boolean
  /** ShadiVyaha-vehicle arrivals, for the capacity check. */
  pickups: TravelPickup[]
  onFleetChanged?: () => void
}) {
  const [tab, setTab] = useState<'fleet' | 'drivers' | 'capacity'>('fleet')
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeValue>(null)
  const [vehicleModal, setVehicleModal] = useState<{ id: string | null; form: VehicleForm } | null>(null)
  const [driverModal, setDriverModal] = useState<{ id: string | null; form: DriverForm } | null>(null)

  const load = useCallback(async () => {
    try {
      const [v, d] = await Promise.all([backendClient.admin.listVehicles(), backendClient.admin.listDrivers()])
      setVehicles(v)
      setDrivers(d)
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not load the vehicle master.') })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const changed = async () => {
    await load()
    onFleetChanged?.()
  }

  async function saveVehicle() {
    if (!vehicleModal) return
    const f = vehicleModal.form
    if (!f.registration_number.trim()) {
      setNotice({ type: 'error', text: 'Enter the registration number.' })
      return
    }
    setBusy(true)
    setNotice(null)
    const body = {
      registration_number: f.registration_number.trim(),
      make_model: f.make_model.trim() || null,
      vehicle_class: f.vehicle_class || null,
      seat_capacity: Number(f.seat_capacity) || 1,
      luggage_capacity: f.luggage_capacity === '' ? null : Number(f.luggage_capacity),
      has_ac: f.has_ac,
      wheelchair_accessible: f.wheelchair_accessible,
      has_luggage_carrier: f.has_luggage_carrier,
      default_driver_id: f.default_driver_id || null,
    }
    try {
      if (vehicleModal.id) await backendClient.admin.updateVehicle(vehicleModal.id, body)
      else await backendClient.admin.createVehicle(body)
      setNotice({ type: 'success', text: `Vehicle ${body.registration_number.toUpperCase()} saved.` })
      setVehicleModal(null)
      await changed()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the vehicle.') })
    } finally {
      setBusy(false)
    }
  }

  async function saveDriver() {
    if (!driverModal) return
    const f = driverModal.form
    if (f.full_name.trim().length < 2 || !f.phone.trim()) {
      setNotice({ type: 'error', text: "Enter the driver's name and phone number." })
      return
    }
    setBusy(true)
    setNotice(null)
    const body = {
      full_name: f.full_name.trim(),
      phone: f.phone.trim(),
      alternate_phone: f.alternate_phone.trim() || null,
      licence_number: f.licence_number.trim() || null,
      languages: f.languages.split(',').map((l) => l.trim()).filter(Boolean),
      notes: f.notes.trim() || null,
    }
    try {
      if (driverModal.id) await backendClient.admin.updateDriver(driverModal.id, body)
      else await backendClient.admin.createDriver(body)
      setNotice({ type: 'success', text: `Driver ${body.full_name} saved.` })
      setDriverModal(null)
      await changed()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not save the driver.') })
    } finally {
      setBusy(false)
    }
  }

  async function toggleActive(kind: 'vehicle' | 'driver', id: string, active: boolean) {
    setBusy(true)
    try {
      if (kind === 'vehicle') await backendClient.admin.updateVehicle(id, { is_active: active })
      else await backendClient.admin.updateDriver(id, { is_active: active })
      await changed()
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err, 'Could not update.') })
    } finally {
      setBusy(false)
    }
  }

  const active = vehicles.filter((v) => v.is_active)
  const totalSeats = active.reduce((n, v) => n + v.seat_capacity, 0)
  const activeDrivers = drivers.filter((d) => d.is_active)

  const editVehicle = (v: Vehicle) =>
    setVehicleModal({
      id: v.id,
      form: {
        registration_number: v.registration_number,
        make_model: v.make_model || '',
        vehicle_class: v.vehicle_class || '',
        seat_capacity: v.seat_capacity,
        luggage_capacity: v.luggage_capacity == null ? '' : String(v.luggage_capacity),
        has_ac: v.has_ac,
        wheelchair_accessible: v.wheelchair_accessible,
        has_luggage_carrier: Boolean(v.has_luggage_carrier),
        default_driver_id: v.default_driver_id || '',
      },
    })

  const editDriver = (d: Driver) =>
    setDriverModal({
      id: d.id,
      form: {
        full_name: d.full_name,
        phone: d.phone,
        alternate_phone: d.alternate_phone || '',
        licence_number: d.licence_number || '',
        languages: (d.languages || []).join(', '),
        notes: d.notes || '',
      },
    })

  return (
    <section aria-labelledby="fleet-title" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="fleet-title" className="text-lg font-semibold text-[#281327]">Travel Master — Fleet &amp; Capacity</h2>
          <p className="text-xs text-[#7D7992]">
            {active.length} active vehicles · {totalSeats} total seats · {activeDrivers.length} drivers rostered
          </p>
        </div>
        {canManage && tab !== 'capacity' && (
          <button
            type="button"
            className={primaryBtn}
            onClick={() =>
              tab === 'fleet' ? setVehicleModal({ id: null, form: EMPTY_VEHICLE }) : setDriverModal({ id: null, form: EMPTY_DRIVER })
            }
          >
            <Plus size={14} /> {tab === 'fleet' ? 'Add vehicle' : 'Add driver'}
          </button>
        )}
      </div>
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div role="tablist" aria-label="Travel master" className="flex flex-wrap gap-2">
        {(
          [
            ['fleet', `Fleet Inventory (${vehicles.length})`, CarFront],
            ['drivers', `Driver Roster (${drivers.length})`, UserRound],
            ['capacity', 'Capacity Control', AlertTriangle],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold ${
              tab === key ? 'bg-[#5E3D5C] text-white' : 'border border-[#E5E0E2] bg-white text-[#5E3D5C] hover:bg-[#FFF2F0]'
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="p-4 text-sm text-[#7D7992]">Loading…</p>
      ) : tab === 'fleet' ? (
        vehicles.length === 0 ? (
          <EmptyState icon={<CarFront size={28} />} title="No vehicles yet" text="Add the cars used for guest pickups: registration, model and seats." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
            <table className="w-full min-w-[820px]">
              <thead className="border-b border-[#E5E0E2] bg-[#FFFDFD]">
                <tr>
                  <th scope="col" className={th}>Vehicle</th>
                  <th scope="col" className={th}>Class</th>
                  <th scope="col" className={`${th} text-center`}>Seats</th>
                  <th scope="col" className={`${th} text-center`}>Features</th>
                  <th scope="col" className={th}>Default driver</th>
                  <th scope="col" className={`${th} text-center`}>Carrier</th>
                  {canManage && <th scope="col" className={th}><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className={`border-b border-[#F0E6E8] last:border-0 ${v.is_active ? '' : 'opacity-50'}`}>
                    <td className={td}>
                      <p className="font-mono text-sm font-bold text-[#281327]">{v.registration_number}</p>
                      <p className="text-xs text-[#7D7992]">{v.make_model || 'Model not set'}</p>
                    </td>
                    <td className={td}>
                      <span className="rounded-md bg-[#FFF2F0] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#5E3D5C]">
                        {v.vehicle_class || '—'}
                      </span>
                    </td>
                    <td className={`${td} text-center`}>
                      <p className="text-lg font-semibold text-[#281327]">{v.seat_capacity}</p>
                      {v.luggage_capacity != null && <p className="text-[11px] text-[#7D7992]">+{v.luggage_capacity} bags</p>}
                    </td>
                    <td className={`${td} text-center`}>
                      <span className="inline-flex gap-1.5 text-[#3B82F6]">
                        {v.has_ac && <Snowflake size={15} aria-label="Air-conditioned" />}
                        {v.wheelchair_accessible && <Accessibility size={15} className="text-emerald-600" aria-label="Wheelchair accessible" />}
                        {!v.has_ac && !v.wheelchair_accessible && <span className="text-xs text-[#7D7992]">—</span>}
                      </span>
                    </td>
                    <td className={td}>
                      {v.default_driver ? (
                        <span className="flex items-center gap-2 text-sm text-[#281327]">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5E3D5C] text-[10px] font-bold text-white">
                            {v.default_driver.full_name.slice(0, 1)}
                          </span>
                          {v.default_driver.full_name}
                        </span>
                      ) : (
                        <span className="text-xs italic text-[#7D7992]">Unassigned</span>
                      )}
                    </td>
                    <td className={`${td} text-center`}>
                      {v.has_luggage_carrier ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          <Briefcase size={11} /> Yes
                        </span>
                      ) : (
                        <span className="text-xs text-[#7D7992]">No</span>
                      )}
                    </td>
                    {canManage && (
                      <td className={`${td} text-right`}>
                        <div className="flex justify-end gap-1.5">
                          <button type="button" aria-label={`Edit ${v.registration_number}`} className={secondaryBtn} onClick={() => editVehicle(v)}>
                            <Pencil size={13} />
                          </button>
                          <button type="button" disabled={busy} className={secondaryBtn} onClick={() => void toggleActive('vehicle', v.id, !v.is_active)}>
                            {v.is_active ? 'Out of service' : 'In service'}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : tab === 'drivers' ? (
        drivers.length === 0 ? (
          <EmptyState icon={<UserRound size={28} />} title="No drivers yet" text="Add drivers with their phone number and the languages they speak." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-[#E5E0E2] bg-[#FFFDFD]">
                <tr>
                  <th scope="col" className={th}>Driver</th>
                  <th scope="col" className={th}>Contact</th>
                  <th scope="col" className={th}>Languages</th>
                  <th scope="col" className={th}>Licence</th>
                  <th scope="col" className={th}>Regular car</th>
                  <th scope="col" className={th}>Status</th>
                  {canManage && <th scope="col" className={th}><span className="sr-only">Actions</span></th>}
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => {
                  const cars = vehicles.filter((v) => v.default_driver_id === d.id).map((v) => v.registration_number)
                  return (
                    <tr key={d.id} className={`border-b border-[#F0E6E8] last:border-0 ${d.is_active ? '' : 'opacity-50'}`}>
                      <td className={`${td} text-sm font-semibold text-[#281327]`}>{d.full_name}</td>
                      <td className={td}>
                        <a href={`tel:${d.phone}`} className="text-sm text-[#D97387] hover:underline">{d.phone}</a>
                        {d.alternate_phone && <p className="text-[11px] text-[#7D7992]">Alt {d.alternate_phone}</p>}
                      </td>
                      <td className={`${td} text-xs text-[#5E3D5C]`}>{d.languages?.length ? d.languages.join(', ') : '—'}</td>
                      <td className={`${td} font-mono text-xs text-[#7D7992]`}>{d.licence_number || '—'}</td>
                      <td className={`${td} font-mono text-xs text-[#281327]`}>{cars.length ? cars.join(', ') : '—'}</td>
                      <td className={td}>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${d.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-[#F0E6E8] text-[#7D7992]'}`}>
                          {d.is_active ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      {canManage && (
                        <td className={`${td} text-right`}>
                          <div className="flex justify-end gap-1.5">
                            <button type="button" aria-label={`Edit ${d.full_name}`} className={secondaryBtn} onClick={() => editDriver(d)}>
                              <Pencil size={13} />
                            </button>
                            <button type="button" disabled={busy} className={secondaryBtn} onClick={() => void toggleActive('driver', d.id, !d.is_active)}>
                              {d.is_active ? 'Unavailable' : 'Available'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <CapacityControl pickups={pickups} totalSeats={totalSeats} vehicleCount={active.length} />
      )}

      {vehicleModal && (
        <Modal
          title={vehicleModal.id ? 'Edit vehicle' : 'Add vehicle'}
          subtitle="Registration, model, capacity and features"
          onClose={() => setVehicleModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setVehicleModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void saveVehicle()}>
                {busy ? 'Saving…' : 'Save vehicle'}
              </button>
            </>
          }
        >
          <VehicleFields
            form={vehicleModal.form}
            drivers={drivers.filter((d) => d.is_active || d.id === vehicleModal.form.default_driver_id)}
            onChange={(form) => setVehicleModal((m) => (m ? { ...m, form } : m))}
          />
        </Modal>
      )}

      {driverModal && (
        <Modal
          title={driverModal.id ? 'Edit driver' : 'Add driver'}
          subtitle="Contact and languages"
          onClose={() => setDriverModal(null)}
          footer={
            <>
              <button type="button" className={secondaryBtn} onClick={() => setDriverModal(null)}>Cancel</button>
              <button type="button" className={primaryBtn} disabled={busy} onClick={() => void saveDriver()}>
                {busy ? 'Saving…' : 'Save driver'}
              </button>
            </>
          }
        >
          <DriverFields form={driverModal.form} onChange={(form) => setDriverModal((m) => (m ? { ...m, form } : m))} />
        </Modal>
      )}
    </section>
  )
}

/** Guests needing a ShadiVyaha car each day, against seats in service. */
function CapacityControl({ pickups, totalSeats, vehicleCount }: { pickups: TravelPickup[]; totalSeats: number; vehicleCount: number }) {
  const byDay = new Map<string, { arrivals: number; guests: number; assigned: number }>()
  for (const p of pickups) {
    const key = p.travel_date || 'Date not given'
    const row = byDay.get(key) ?? { arrivals: 0, guests: 0, assigned: 0 }
    row.arrivals += 1
    row.guests += p.pax
    if (p.driver_name) row.assigned += 1
    byDay.set(key, row)
  }
  const days = Array.from(byDay.entries()).sort(([a], [b]) => a.localeCompare(b))
  if (days.length === 0) {
    return <EmptyState icon={<AlertTriangle size={28} />} title="No arrivals yet" text="Capacity is checked once guests add arrival details needing a ShadiVyaha pickup." />
  }
  return (
    <div className="space-y-3">
      <p className="text-xs text-[#7D7992]">
        {vehicleCount} vehicles in service seat {totalSeats} guests per trip. Days where arriving guests exceed that need more trips or more cars.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
        <table className="w-full min-w-[620px]">
          <thead className="border-b border-[#E5E0E2] bg-[#FFFDFD]">
            <tr>
              <th scope="col" className={th}>Arrival day</th>
              <th scope="col" className={`${th} text-center`}>Parties</th>
              <th scope="col" className={`${th} text-center`}>Guests</th>
              <th scope="col" className={`${th} text-center`}>Seats (one trip)</th>
              <th scope="col" className={`${th} text-center`}>Cars assigned</th>
              <th scope="col" className={th}>Check</th>
            </tr>
          </thead>
          <tbody>
            {days.map(([day, r]) => {
              const short = r.guests - totalSeats
              return (
                <tr key={day} className="border-b border-[#F0E6E8] last:border-0">
                  <td className={`${td} text-sm font-semibold text-[#281327]`}>{day}</td>
                  <td className={`${td} text-center`}>{r.arrivals}</td>
                  <td className={`${td} text-center font-semibold`}>{r.guests}</td>
                  <td className={`${td} text-center`}>{totalSeats}</td>
                  <td className={`${td} text-center`}>{r.assigned}/{r.arrivals}</td>
                  <td className={td}>
                    {short > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                        <AlertTriangle size={11} /> {short} more seats needed, or plan repeat trips
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">Enough seats</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function VehicleFields({ form, drivers, onChange }: { form: VehicleForm; drivers: Driver[]; onChange: (f: VehicleForm) => void }) {
  const set = <K extends keyof VehicleForm>(k: K, v: VehicleForm[K]) => onChange({ ...form, [k]: v })
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Registration number *">
        {(id) => (
          <input id={id} value={form.registration_number} onChange={(e) => set('registration_number', e.target.value)} placeholder="e.g. RJ14 AB 1234" autoCapitalize="characters" className={inputCls} />
        )}
      </Field>
      <Field label="Model name">
        {(id) => <input id={id} value={form.make_model} onChange={(e) => set('make_model', e.target.value)} placeholder="e.g. Toyota Innova Crysta" className={inputCls} />}
      </Field>
      <Field label="Capacity (guests) *" hint="Passengers, not counting the driver">
        {(id) => (
          <input id={id} type="number" inputMode="numeric" min={1} max={60} value={form.seat_capacity} onChange={(e) => set('seat_capacity', Number(e.target.value))} className={inputCls} />
        )}
      </Field>
      <Field label="Class">
        {(id) => (
          <select id={id} value={form.vehicle_class} onChange={(e) => set('vehicle_class', e.target.value)} className={inputCls}>
            {VEHICLE_CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
      </Field>
      <Field label="Luggage (bags)">
        {(id) => (
          <input id={id} type="number" inputMode="numeric" min={0} max={60} value={form.luggage_capacity} onChange={(e) => set('luggage_capacity', e.target.value)} className={inputCls} />
        )}
      </Field>
      <Field label="Default driver">
        {(id) => (
          <select id={id} value={form.default_driver_id} onChange={(e) => set('default_driver_id', e.target.value)} className={inputCls}>
            <option value="">Unassigned</option>
            {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name} · {d.phone}</option>)}
          </select>
        )}
      </Field>
      <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#281327]">
        <input type="checkbox" checked={form.has_ac} onChange={(e) => set('has_ac', e.target.checked)} className="h-4 w-4 accent-[#D97387]" /> Air-conditioned
      </label>
      <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#281327]">
        <input type="checkbox" checked={form.wheelchair_accessible} onChange={(e) => set('wheelchair_accessible', e.target.checked)} className="h-4 w-4 accent-[#D97387]" /> Wheelchair accessible
      </label>
      <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-[#281327] sm:col-span-2">
        <input type="checkbox" checked={form.has_luggage_carrier} onChange={(e) => set('has_luggage_carrier', e.target.checked)} className="h-4 w-4 accent-[#D97387]" /> Roof luggage carrier fitted
      </label>
    </div>
  )
}

function DriverFields({ form, onChange }: { form: DriverForm; onChange: (f: DriverForm) => void }) {
  const set = <K extends keyof DriverForm>(k: K, v: DriverForm[K]) => onChange({ ...form, [k]: v })
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Driver name *">
        {(id) => <input id={id} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} autoComplete="off" className={inputCls} />}
      </Field>
      <Field label="Driver contact *">
        {(id) => <input id={id} type="tel" inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98290 55555" className={inputCls} />}
      </Field>
      <Field label="Alternate contact">
        {(id) => <input id={id} type="tel" inputMode="tel" value={form.alternate_phone} onChange={(e) => set('alternate_phone', e.target.value)} className={inputCls} />}
      </Field>
      <Field label="Licence number">
        {(id) => <input id={id} value={form.licence_number} onChange={(e) => set('licence_number', e.target.value)} className={inputCls} />}
      </Field>
      <div className="sm:col-span-2">
        <Field label="Languages spoken" hint="Separate with commas, e.g. Hindi, English, Marwari">
          {(id) => <input id={id} value={form.languages} onChange={(e) => set('languages', e.target.value)} className={inputCls} />}
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Notes">
          {(id) => <textarea id={id} rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} className={`${inputCls} h-auto py-2.5`} />}
        </Field>
      </div>
    </div>
  )
}
