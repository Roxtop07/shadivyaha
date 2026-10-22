'use client'

/**
 * Room allotment, step by step:
 *   1. Where   — country → state / region → city
 *   2. Premises — type of premises, then pick a booked one or add a new one
 *   3. Rooms    — how many rooms and where they are (building / wing, floor, numbers)
 *   4. Allot    — give each vacant room to a guest party
 *
 * Every write goes to the backend and its answer is shown as-is: a room that
 * could not be allotted is reported, never shown as done.
 */

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Check,
  CheckCircle2,
  Hotel,
  MapPin,
  Plus,
  Wand2,
  X,
} from 'lucide-react'
import { backendClient } from '@/lib/api/backendClient'
import {
  FLOOR_OPTIONS,
  PREMISES_TYPES,
  citiesFor,
  countryName,
  countryOptions,
  regionsFor,
} from '@/lib/locations'

export interface WizardRoom {
  id: string
  venue_id: string
  room_number: string
  room_type?: string | null
  floor?: string | null
  building?: string | null
  max_occupancy: number
  is_accessible: boolean
  is_active: boolean
}

export interface WizardVenue {
  id: string
  name: string
  venue_type?: string | null
  country?: string | null
  state?: string | null
  city?: string | null
  address?: string | null
  rooms: WizardRoom[]
}

export interface WizardGuest {
  id: string
  full_name: string
  phone: string
  pax: number
  is_vip?: boolean
}

export interface RoomsSnapshot {
  venues: WizardVenue[]
  occupiedRoomIds: Set<string>
  unassignedGuests: WizardGuest[]
}

interface Props {
  weddingId: string
  snapshot: RoomsSnapshot
  /** Re-fetch the rooms board and return the fresh state. */
  reload: () => Promise<RoomsSnapshot | null>
  defaultCity?: string
  onClose: () => void
  /** Called once with a summary when the user finishes. */
  onDone: (summary: string, venueId: string | null) => void
}

const OTHER = '__other__'
const STEPS = ['Where', 'Premises', 'Rooms', 'Allot'] as const

const inputCls =
  'h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20 disabled:opacity-50'
const labelCls = 'text-xs font-semibold text-[#5E3D5C]'

function same(a?: string | null, b?: string | null) {
  return (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase()
}

/** Group a venue's rooms by building, then floor, for the "where" summary. */
function layoutOf(rooms: WizardRoom[], occupied: Set<string>) {
  const groups = new Map<string, { building: string; floor: string; total: number; vacant: number; numbers: string[] }>()
  for (const room of rooms) {
    const building = room.building || 'Main building'
    const floor = room.floor || 'Floor not set'
    const key = `${building}|${floor}`
    const g = groups.get(key) ?? { building, floor, total: 0, vacant: 0, numbers: [] }
    g.total += 1
    if (!occupied.has(room.id)) g.vacant += 1
    g.numbers.push(room.room_number)
    groups.set(key, g)
  }
  return Array.from(groups.values()).sort((a, b) =>
    a.building === b.building ? a.floor.localeCompare(b.floor) : a.building.localeCompare(b.building)
  )
}

/** Start at the wedding's city when it is one we list for India. */
function initialLocation(defaultCity?: string): { state: string; city: string } {
  if (!defaultCity) return { state: '', city: '' }
  for (const reg of regionsFor('IN')) {
    const city = reg.cities.find((c) => same(c, defaultCity) || same(c, defaultCity.split(',')[0]))
    if (city) return { state: reg.name, city }
  }
  return { state: '', city: '' }
}

function numberRange(prefix: string, start: number, count: number) {
  if (count <= 0 || Number.isNaN(start)) return ''
  const first = `${prefix}${start}`
  return count === 1 ? first : `${first} to ${prefix}${start + count - 1}`
}

export default function RoomAllotmentWizard({ weddingId, snapshot, reload, defaultCity, onClose, onDone }: Props) {
  const ids = {
    country: useId(),
    state: useId(),
    stateOther: useId(),
    city: useId(),
    cityOther: useId(),
    type: useId(),
    name: useId(),
    address: useId(),
    contact: useId(),
    phone: useId(),
    count: useId(),
    building: useId(),
    floor: useId(),
    floorOther: useId(),
    start: useId(),
    prefix: useId(),
    roomType: useId(),
    occupancy: useId(),
  }
  const [step, setStep] = useState(0)
  const [data, setData] = useState(snapshot)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  // Step 1 — where
  const countries = useMemo(() => countryOptions(), [])
  const [country, setCountry] = useState('IN')
  const [startAt] = useState(() => initialLocation(defaultCity))
  const [stateChoice, setStateChoice] = useState(startAt.state)
  const [stateOther, setStateOther] = useState('')
  const [cityChoice, setCityChoice] = useState(startAt.city)
  const [cityOther, setCityOther] = useState('')

  // Step 2 — premises
  const [premisesType, setPremisesType] = useState('')
  const [venueId, setVenueId] = useState<string | null>(null)
  const [addingVenue, setAddingVenue] = useState(false)
  const [venueForm, setVenueForm] = useState({ name: '', address: '', contact_name: '', contact_phone: '' })

  // Step 3 — rooms
  const [roomForm, setRoomForm] = useState({
    count: 10,
    building: '',
    floor: '1st Floor',
    floorOther: '',
    start: 101,
    prefix: '',
    room_type: 'Deluxe Room',
    max_occupancy: 2,
    is_accessible: false,
  })
  const [createdRoomIds, setCreatedRoomIds] = useState<string[]>([])
  const [log, setLog] = useState<string[]>([])

  // Step 4 — allot
  const [picks, setPicks] = useState<Record<string, string>>({})
  const [results, setResults] = useState<Record<string, { ok: boolean; message: string }>>({})

  // Close on Escape; keep focus inside the dialog.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  const regions = regionsFor(country)
  const stateName = stateChoice === OTHER || regions.length === 0 ? stateOther.trim() : stateChoice
  const cities = regions.length ? citiesFor(country, stateChoice) : []
  const cityName = cityChoice === OTHER || cities.length === 0 ? cityOther.trim() : cityChoice
  const whereReady = Boolean(country && cityName)

  // Types already used by booked premises in this city show up even if not in our list.
  const typeOptions = useMemo(() => {
    const extra = data.venues
      .filter((v) => same(v.city, cityName) && v.venue_type && !PREMISES_TYPES.includes(v.venue_type as any))
      .map((v) => v.venue_type as string)
    return [...PREMISES_TYPES, ...Array.from(new Set(extra))]
  }, [data.venues, cityName])

  const matchingVenues = useMemo(
    () =>
      data.venues.filter(
        (v) =>
          same(v.country || 'IN', country) &&
          same(v.city, cityName) &&
          (!v.state || !stateName || same(v.state, stateName)) &&
          (!premisesType || same(v.venue_type, premisesType))
      ),
    [data.venues, country, cityName, stateName, premisesType]
  )

  const venue = data.venues.find((v) => v.id === venueId) ?? null
  const layout = venue ? layoutOf(venue.rooms, data.occupiedRoomIds) : []
  const floorName = roomForm.floor === OTHER ? roomForm.floorOther.trim() : roomForm.floor

  // Vacant rooms here: those created in this session first, then by number.
  const createdSet = new Set(createdRoomIds)
  const vacantRooms = (venue?.rooms ?? [])
    .filter((r) => r.is_active && !data.occupiedRoomIds.has(r.id))
    .sort((a, b) => {
      const ca = createdSet.has(a.id) ? 0 : 1
      const cb = createdSet.has(b.id) ? 0 : 1
      return ca - cb || a.room_number.localeCompare(b.room_number, undefined, { numeric: true })
    })

  async function refresh() {
    const fresh = await reload()
    if (fresh) setData(fresh)
    return fresh
  }

  async function createVenue() {
    if (!venueForm.name.trim()) {
      setError('Enter the name of the premises.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const created = await backendClient.admin.createHotel(weddingId, {
        name: venueForm.name.trim(),
        venue_type: premisesType,
        country,
        state: stateName || undefined,
        city: cityName,
        address: venueForm.address.trim() || undefined,
        contact_name: venueForm.contact_name.trim() || undefined,
        contact_phone: venueForm.contact_phone.trim() || undefined,
        total_rooms: 0,
      })
      await refresh()
      setVenueId(created.id)
      setAddingVenue(false)
      setLog((l) => [...l, `Added ${created.name} (${premisesType}, ${cityName})`])
      setStep(2)
    } catch (err: any) {
      setError(err.detail || err.message || 'Could not add the premises.')
    } finally {
      setBusy(false)
    }
  }

  async function createRooms() {
    if (!venue) return
    const count = Math.floor(Number(roomForm.count))
    const start = Math.floor(Number(roomForm.start))
    if (!(count >= 1 && count <= 200)) {
      setError('Number of rooms must be between 1 and 200.')
      return
    }
    if (!(start >= 0)) {
      setError('Enter the first room number, e.g. 101.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const created = await backendClient.admin.bulkCreateRooms(weddingId, venue.id, {
        count,
        start_number: start,
        prefix: roomForm.prefix.trim(),
        building: roomForm.building.trim() || undefined,
        floor: floorName || undefined,
        room_type: roomForm.room_type.trim() || undefined,
        max_occupancy: Number(roomForm.max_occupancy) || 2,
        is_accessible: roomForm.is_accessible,
      })
      await refresh()
      setCreatedRoomIds((prev) => [...prev, ...created.map((r: WizardRoom) => r.id)])
      const where = [roomForm.building.trim(), floorName].filter(Boolean).join(', ')
      setLog((l) => [
        ...l,
        `Created ${created.length} room${created.length === 1 ? '' : 's'} ${numberRange(roomForm.prefix.trim(), start, count)}${where ? ` in ${where}` : ''}`,
      ])
      // Ready the form for the next block of rooms.
      setRoomForm((f) => ({ ...f, start: start + count }))
    } catch (err: any) {
      setError(err.detail || err.message || 'Could not create the rooms.')
    } finally {
      setBusy(false)
    }
  }

  const pickedGuestIds = new Set(Object.values(picks).filter(Boolean))

  function suggestAllotment() {
    // Largest parties first, each into the smallest vacant room that fits them.
    const guests = [...data.unassignedGuests].sort((a, b) => b.pax - a.pax)
    const rooms = vacantRooms.filter((r) => !results[r.id]?.ok)
    const free = [...rooms].sort((a, b) => a.max_occupancy - b.max_occupancy)
    const next: Record<string, string> = {}
    for (const g of guests) {
      const idx = free.findIndex((r) => r.max_occupancy >= g.pax)
      if (idx === -1) continue
      next[free[idx].id] = g.id
      free.splice(idx, 1)
    }
    setPicks(next)
  }

  async function saveAllotments() {
    const entries = Object.entries(picks).filter(([roomId, guestId]) => guestId && !results[roomId]?.ok)
    if (entries.length === 0) {
      setError('Choose a guest for at least one room.')
      return
    }
    setBusy(true)
    setError(null)
    const out = { ...results }
    let done = 0
    for (const [roomId, guestId] of entries) {
      const room = vacantRooms.find((r) => r.id === roomId)
      const guest = data.unassignedGuests.find((g) => g.id === guestId)
      try {
        await backendClient.admin.assignRoom(weddingId, { room_id: roomId, guest_id: guestId })
        out[roomId] = { ok: true, message: `${guest?.full_name ?? 'Guest'} → Room ${room?.room_number ?? ''}` }
        done += 1
      } catch (err: any) {
        out[roomId] = { ok: false, message: err.detail || err.message || 'Could not allot this room.' }
      }
    }
    setResults(out)
    if (done > 0) setLog((l) => [...l, `Allotted ${done} room${done === 1 ? '' : 's'}`])
    const fresh = await refresh()
    if (fresh) {
      // Keep only failed picks so they can be retried.
      setPicks((p) => Object.fromEntries(Object.entries(p).filter(([roomId]) => !out[roomId]?.ok)))
    }
    setBusy(false)
  }

  function finish() {
    const summary = log.length ? log.join(' · ') : 'No changes made'
    onDone(summary, venueId)
  }

  function goNext() {
    setError(null)
    if (step === 0 && !whereReady) {
      setError('Choose a country and city first.')
      return
    }
    if (step === 1) {
      if (!premisesType) {
        setError('Choose the type of premises.')
        return
      }
      if (addingVenue) {
        void createVenue()
        return
      }
      if (!venueId) {
        setError('Pick one of the premises or add a new one.')
        return
      }
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  const whereLabel = [cityName, stateName, countryName(country)].filter(Boolean).join(', ')

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close room allotment"
        onClick={onClose}
        className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="allot-title"
        tabIndex={-1}
        className="sv-modal-card relative flex max-h-[100dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl !p-0 outline-none sm:max-h-[92vh] sm:rounded-3xl"
      >
        {/* Header + steps */}
        <div className="border-b border-[#E5E0E2] px-5 pb-4 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="allot-title" className="text-lg font-semibold text-[#281327]">
                Room Allotment
              </h2>
              <p className="text-xs text-[#7D7992]">
                {whereReady ? whereLabel : 'Choose where your guests will stay'}
                {venue ? ` · ${venue.name}` : ''}
              </p>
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
          <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Steps">
            {STEPS.map((label, i) => (
              <li key={label} aria-current={i === step ? 'step' : undefined}>
                <div className={`h-1.5 rounded-full ${i <= step ? 'bg-[#D97387]' : 'bg-[#F0E6E8]'}`} />
                <p className={`mt-1.5 text-[11px] font-semibold ${i === step ? 'text-[#281327]' : 'text-[#7D7992]'}`}>
                  {i + 1}. {label}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 0 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor={ids.country} className={labelCls}>Country</label>
                <select
                  id={ids.country}
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value)
                    setStateChoice('')
                    setStateOther('')
                    setCityChoice('')
                    setCityOther('')
                  }}
                  className={inputCls}
                >
                  <optgroup label="India & wedding destinations">
                    {countries.filter((c) => c.hasRegions).map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="All other countries">
                    {countries.filter((c) => !c.hasRegions).map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor={ids.state} className={labelCls}>State / Region</label>
                  {regions.length > 0 ? (
                    <>
                      <select
                        id={ids.state}
                        value={stateChoice}
                        onChange={(e) => {
                          setStateChoice(e.target.value)
                          setCityChoice('')
                          setCityOther('')
                        }}
                        className={inputCls}
                      >
                        <option value="">Select state…</option>
                        {regions.map((reg) => (
                          <option key={reg.name} value={reg.name}>{reg.name}</option>
                        ))}
                        <option value={OTHER}>Other (type it)</option>
                      </select>
                      {stateChoice === OTHER && (
                        <input
                          id={ids.stateOther}
                          aria-label="State or region name"
                          value={stateOther}
                          onChange={(e) => setStateOther(e.target.value)}
                          placeholder="State or region"
                          className={`${inputCls} mt-2`}
                        />
                      )}
                    </>
                  ) : (
                    <input
                      id={ids.state}
                      value={stateOther}
                      onChange={(e) => setStateOther(e.target.value)}
                      placeholder="State or region (optional)"
                      className={inputCls}
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor={ids.city} className={labelCls}>City *</label>
                  {cities.length > 0 ? (
                    <>
                      <select
                        id={ids.city}
                        value={cityChoice}
                        onChange={(e) => setCityChoice(e.target.value)}
                        className={inputCls}
                      >
                        <option value="">Select city…</option>
                        {cities.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                        <option value={OTHER}>Other (type it)</option>
                      </select>
                      {cityChoice === OTHER && (
                        <input
                          id={ids.cityOther}
                          aria-label="City name"
                          value={cityOther}
                          onChange={(e) => setCityOther(e.target.value)}
                          placeholder="City or town"
                          className={`${inputCls} mt-2`}
                        />
                      )}
                    </>
                  ) : (
                    <input
                      id={ids.city}
                      value={cityOther}
                      onChange={(e) => setCityOther(e.target.value)}
                      placeholder={regions.length > 0 && !stateChoice ? 'Select a state first' : 'City or town'}
                      disabled={regions.length > 0 && !stateChoice}
                      className={inputCls}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor={ids.type} className={labelCls}>Type of premises *</label>
                <select
                  id={ids.type}
                  value={premisesType}
                  onChange={(e) => {
                    setPremisesType(e.target.value)
                    setVenueId(null)
                  }}
                  className={inputCls}
                >
                  <option value="">Select type…</option>
                  {typeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {premisesType && (
                <fieldset className="space-y-2">
                  <legend className={`${labelCls} mb-2`}>
                    {matchingVenues.length > 0
                      ? `${premisesType} booked in ${cityName}`
                      : `No ${premisesType.toLowerCase()} booked in ${cityName} yet`}
                  </legend>
                  {matchingVenues.map((v) => {
                    const vacant = v.rooms.filter((r) => !data.occupiedRoomIds.has(r.id)).length
                    const selected = venueId === v.id && !addingVenue
                    return (
                      <label
                        key={v.id}
                        className={`flex min-h-[56px] cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                          selected ? 'border-[#D97387] bg-[#FFF2F0]' : 'border-[#E5E0E2] bg-white hover:border-[#D97387]/40'
                        }`}
                      >
                        <input
                          type="radio"
                          name="premises"
                          checked={selected}
                          onChange={() => {
                            setVenueId(v.id)
                            setAddingVenue(false)
                          }}
                          className="mt-1 h-4 w-4 accent-[#D97387]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#281327]">
                            <Hotel size={14} className="shrink-0 text-[#D97387]" /> {v.name}
                          </span>
                          {v.address && (
                            <span className="mt-0.5 flex items-start gap-1 text-xs text-[#7D7992]">
                              <MapPin size={12} className="mt-0.5 shrink-0" /> {v.address}
                            </span>
                          )}
                          <span className="mt-1 block text-xs text-[#5E3D5C]">
                            {v.rooms.length} rooms · {vacant} vacant
                          </span>
                        </span>
                      </label>
                    )
                  })}

                  <label
                    className={`flex min-h-[56px] cursor-pointer items-start gap-3 rounded-xl border border-dashed p-3.5 transition-colors ${
                      addingVenue ? 'border-[#D97387] bg-[#FFF2F0]' : 'border-[#E5E0E2] bg-[#FFF9F9] hover:border-[#D97387]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="premises"
                      checked={addingVenue}
                      onChange={() => {
                        setAddingVenue(true)
                        setVenueId(null)
                      }}
                      className="mt-1 h-4 w-4 accent-[#D97387]"
                    />
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#281327]">
                      <Plus size={14} className="text-[#D97387]" /> Add a new {premisesType.toLowerCase()}
                    </span>
                  </label>

                  {addingVenue && (
                    <div className="space-y-3 rounded-xl border border-[#E5E0E2] bg-white p-4">
                      <div className="space-y-1.5">
                        <label htmlFor={ids.name} className={labelCls}>Name *</label>
                        <input
                          id={ids.name}
                          value={venueForm.name}
                          onChange={(e) => setVenueForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="e.g. Taj Lake Palace"
                          className={inputCls}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label htmlFor={ids.address} className={labelCls}>Where it is (address / area)</label>
                        <input
                          id={ids.address}
                          value={venueForm.address}
                          onChange={(e) => setVenueForm((f) => ({ ...f, address: e.target.value }))}
                          placeholder="e.g. Pichola Lake, near City Palace"
                          className={inputCls}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label htmlFor={ids.contact} className={labelCls}>Front desk contact</label>
                          <input
                            id={ids.contact}
                            value={venueForm.contact_name}
                            onChange={(e) => setVenueForm((f) => ({ ...f, contact_name: e.target.value }))}
                            placeholder="Name"
                            className={inputCls}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label htmlFor={ids.phone} className={labelCls}>Desk phone</label>
                          <input
                            id={ids.phone}
                            type="tel"
                            inputMode="tel"
                            value={venueForm.contact_phone}
                            onChange={(e) => setVenueForm((f) => ({ ...f, contact_phone: e.target.value }))}
                            placeholder="+91 …"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </fieldset>
              )}
            </div>
          )}

          {step === 2 && venue && (
            <div className="space-y-5">
              <section aria-labelledby="layout-title" className="rounded-xl border border-[#E5E0E2] bg-white p-4">
                <h3 id="layout-title" className="flex items-center gap-1.5 text-sm font-semibold text-[#281327]">
                  <Building2 size={14} className="text-[#D97387]" /> Rooms at {venue.name}
                </h3>
                {layout.length === 0 ? (
                  <p className="mt-1 text-xs text-[#7D7992]">No rooms added yet. Add them below.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-[#F0E6E8]">
                    {layout.map((g) => (
                      <li key={`${g.building}|${g.floor}`} className="flex items-center justify-between gap-3 py-2 text-xs">
                        <span className="min-w-0">
                          <span className="font-semibold text-[#281327]">{g.building}</span>
                          <span className="text-[#7D7992]"> · {g.floor}</span>
                          <span className="block truncate font-mono text-[11px] text-[#7D7992]">
                            {g.numbers.slice(0, 8).join(', ')}
                            {g.numbers.length > 8 ? ' …' : ''}
                          </span>
                        </span>
                        <span className="shrink-0 font-medium text-[#5E3D5C]">
                          {g.vacant}/{g.total} vacant
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section aria-labelledby="add-rooms-title" className="space-y-4">
                <h3 id="add-rooms-title" className="text-sm font-semibold text-[#281327]">
                  How many rooms, and where are they?
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor={ids.count} className={labelCls}>Number of rooms *</label>
                    <input
                      id={ids.count}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={200}
                      value={roomForm.count}
                      onChange={(e) => setRoomForm((f) => ({ ...f, count: Number(e.target.value) }))}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor={ids.occupancy} className={labelCls}>Guests per room</label>
                    <input
                      id={ids.occupancy}
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={20}
                      value={roomForm.max_occupancy}
                      onChange={(e) => setRoomForm((f) => ({ ...f, max_occupancy: Number(e.target.value) }))}
                      className={inputCls}
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5 sm:col-span-1">
                    <label htmlFor={ids.building} className={labelCls}>Building / wing / block</label>
                    <input
                      id={ids.building}
                      list={`${ids.building}-list`}
                      value={roomForm.building}
                      onChange={(e) => setRoomForm((f) => ({ ...f, building: e.target.value }))}
                      placeholder="e.g. Garden Wing, Tower B"
                      className={inputCls}
                    />
                    <datalist id={`${ids.building}-list`}>
                      {Array.from(new Set(venue.rooms.map((r) => r.building).filter(Boolean))).map((b) => (
                        <option key={b as string} value={b as string} />
                      ))}
                    </datalist>
                  </div>
                  <div className="col-span-2 space-y-1.5 sm:col-span-1">
                    <label htmlFor={ids.floor} className={labelCls}>Floor</label>
                    <select
                      id={ids.floor}
                      value={roomForm.floor}
                      onChange={(e) => setRoomForm((f) => ({ ...f, floor: e.target.value }))}
                      className={inputCls}
                    >
                      {FLOOR_OPTIONS.map((fl) => (
                        <option key={fl} value={fl}>{fl}</option>
                      ))}
                      <option value={OTHER}>Other (type it)</option>
                    </select>
                    {roomForm.floor === OTHER && (
                      <input
                        id={ids.floorOther}
                        aria-label="Floor name"
                        value={roomForm.floorOther}
                        onChange={(e) => setRoomForm((f) => ({ ...f, floorOther: e.target.value }))}
                        placeholder="e.g. Basement, Cottage row"
                        className={`${inputCls} mt-2`}
                      />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor={ids.start} className={labelCls}>First room number *</label>
                    <input
                      id={ids.start}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      value={roomForm.start}
                      onChange={(e) => setRoomForm((f) => ({ ...f, start: Number(e.target.value) }))}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor={ids.prefix} className={labelCls}>Prefix (optional)</label>
                    <input
                      id={ids.prefix}
                      maxLength={10}
                      value={roomForm.prefix}
                      onChange={(e) => setRoomForm((f) => ({ ...f, prefix: e.target.value }))}
                      placeholder="e.g. G-"
                      className={inputCls}
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label htmlFor={ids.roomType} className={labelCls}>Room type</label>
                    <input
                      id={ids.roomType}
                      value={roomForm.room_type}
                      onChange={(e) => setRoomForm((f) => ({ ...f, room_type: e.target.value }))}
                      placeholder="e.g. Deluxe Room, Suite, Villa"
                      className={inputCls}
                    />
                  </div>
                  <label className="col-span-2 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#281327]">
                    <input
                      type="checkbox"
                      checked={roomForm.is_accessible}
                      onChange={(e) => setRoomForm((f) => ({ ...f, is_accessible: e.target.checked }))}
                      className="h-4 w-4 accent-[#D97387]"
                    />
                    Wheelchair accessible / suitable for elders
                  </label>
                </div>

                <div className="flex flex-col gap-3 rounded-xl bg-[#FFF2F0] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#5E3D5C]">
                    Will add{' '}
                    <strong className="font-mono text-[#281327]">
                      {numberRange(roomForm.prefix.trim(), Math.floor(roomForm.start), Math.floor(roomForm.count)) || '—'}
                    </strong>
                    {roomForm.building.trim() || floorName
                      ? ` in ${[roomForm.building.trim(), floorName].filter(Boolean).join(', ')}`
                      : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => void createRooms()}
                    disabled={busy}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#281327] px-4 text-xs font-semibold text-white hover:bg-[#3a1d39] disabled:opacity-50"
                  >
                    <BedDouble size={14} />
                    {busy ? 'Adding rooms…' : `Add ${Math.max(0, Math.floor(roomForm.count)) || ''} rooms`}
                  </button>
                </div>
              </section>
            </div>
          )}

          {step === 3 && venue && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-[#5E3D5C]">
                  {vacantRooms.length} vacant room{vacantRooms.length === 1 ? '' : 's'} ·{' '}
                  {data.unassignedGuests.length} guest part{data.unassignedGuests.length === 1 ? 'y' : 'ies'} waiting
                </p>
                {vacantRooms.length > 0 && data.unassignedGuests.length > 0 && (
                  <button
                    type="button"
                    onClick={suggestAllotment}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D97387]/40 bg-white px-3 text-xs font-semibold text-[#D97387] hover:bg-[#FFF2F0]"
                  >
                    <Wand2 size={13} /> Suggest by party size
                  </button>
                )}
              </div>

              {vacantRooms.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-6 text-center text-sm text-[#7D7992]">
                  No vacant rooms here. Go back and add rooms first.
                </p>
              ) : (
                <ul className="space-y-2">
                  {vacantRooms.map((room) => {
                    const pick = picks[room.id] || ''
                    const guest = data.unassignedGuests.find((g) => g.id === pick)
                    const result = results[room.id]
                    const tooSmall = guest && guest.pax > room.max_occupancy
                    return (
                      <li key={room.id} className="rounded-xl border border-[#E5E0E2] bg-white p-3">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <div className="min-w-0 sm:w-56">
                            <p className="font-mono text-sm font-bold text-[#281327]">Room {room.room_number}</p>
                            <p className="truncate text-[11px] text-[#7D7992]">
                              {[room.building, room.floor, room.room_type].filter(Boolean).join(' · ')} · fits{' '}
                              {room.max_occupancy}
                            </p>
                          </div>
                          {result?.ok ? (
                            <p className="flex flex-1 items-center gap-1.5 text-sm font-medium text-emerald-700">
                              <CheckCircle2 size={15} /> {result.message}
                            </p>
                          ) : (
                            <select
                              aria-label={`Guest for room ${room.room_number}`}
                              value={pick}
                              onChange={(e) => setPicks((p) => ({ ...p, [room.id]: e.target.value }))}
                              className={`${inputCls} flex-1`}
                            >
                              <option value="">Leave vacant</option>
                              {data.unassignedGuests
                                .filter((g) => g.id === pick || !pickedGuestIds.has(g.id))
                                .map((g) => (
                                  <option key={g.id} value={g.id}>
                                    {g.full_name} ({g.pax} {g.pax === 1 ? 'guest' : 'guests'}){g.is_vip ? ' · VIP' : ''}
                                  </option>
                                ))}
                            </select>
                          )}
                        </div>
                        {tooSmall && !result?.ok && (
                          <p className="mt-1.5 text-[11px] font-medium text-amber-700">
                            {guest!.pax} guests, room fits {room.max_occupancy}. Add an extra bed or pick a larger room.
                          </p>
                        )}
                        {result && !result.ok && (
                          <p role="alert" className="mt-1.5 text-[11px] font-medium text-red-700">{result.message}</p>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )}

          {log.length > 0 && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-50 p-3 text-xs text-emerald-900" aria-live="polite">
              {log.map((line, i) => (
                <p key={i} className="flex items-start gap-1.5">
                  <Check size={13} className="mt-0.5 shrink-0" /> {line}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#E5E0E2] bg-white px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
          <button
            type="button"
            onClick={() => {
              setError(null)
              if (step === 0) onClose()
              else setStep((s) => s - 1)
            }}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2]"
          >
            <ArrowLeft size={14} /> {step === 0 ? 'Cancel' : 'Back'}
          </button>

          {step < 2 && (
            <button
              type="button"
              onClick={goNext}
              disabled={busy}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
            >
              {busy ? 'Saving…' : step === 1 && addingVenue ? 'Add premises & continue' : 'Next'}
              <ArrowRight size={14} />
            </button>
          )}
          {step === 2 && (
            <button
              type="button"
              onClick={goNext}
              disabled={busy || !venue || venue.rooms.length === 0}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
            >
              Allot guests <ArrowRight size={14} />
            </button>
          )}
          {step === 3 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={finish}
                className="min-h-[44px] rounded-xl border border-[#E5E0E2] bg-white px-4 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FFF2F0]"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => void saveAllotments()}
                disabled={busy || Object.values(picks).every((v) => !v)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busy ? 'Allotting…' : 'Save allotment'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
