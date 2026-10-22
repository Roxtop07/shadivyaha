'use client'

/**
 * Guest module — My Travel & Pickup (guest.self.travel.view).
 * Realtime synchronization with backend /api/v1/portal/travel.
 * 
 * Key fixes:
 * 1. Enables guests to self-report arrival flight/train details directly to the backend.
 * 2. Reopens with saved arrival info so travel data is never lost or ignored.
 * 3. Shows chauffeur assignment, pickup point, and live status once coordinator assigns.
 */

import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Bus,
  Car,
  CarFront,
  CheckCircle2,
  Clock,
  MapPin,
  Plane,
  Save,
  Train,
  UserRound,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type GuestPickupView, type GuestTravelSubmission } from '@/lib/api/backendClient'
import { StatusPill } from '@/components/dashboard/widgets'

export default function MyTravelPage() {
  const { can, loading: authLoading, context } = useAuth()

  const [form, setForm] = useState<GuestTravelSubmission>({
    arrival_date: '',
    arrival_time: '',
    mode: 'flight',
    origin_city: '',
    carrier: '',
    service_number: '',
    terminal: '',
    pnr: '',
    drive_arrangement: 'company_pickup',
    pax_travelling: 2,
    elders_count: 0,
    children_count: 0,
    luggage_details: '',
    special_requirements: '',
  })

  const [pickup, setPickup] = useState<GuestPickupView | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Load saved travel details and scheduled pickups from backend
  useEffect(() => {
    let cancelled = false
    async function loadData() {
      setLoading(true)
      try {
        // 1. Try real backend portal travel
        const savedTravel = await backendClient.portal.getTravel().catch(() => null)
        if (cancelled) return

        if (savedTravel && savedTravel.arrival_date) {
          setForm({
            arrival_date: savedTravel.arrival_date,
            arrival_time: savedTravel.arrival_time || '',
            mode: savedTravel.mode || 'flight',
            origin_city: savedTravel.origin_city || '',
            carrier: savedTravel.carrier || '',
            service_number: savedTravel.service_number || '',
            terminal: savedTravel.terminal || '',
            pnr: savedTravel.pnr || '',
            drive_arrangement: savedTravel.drive_arrangement || 'company_pickup',
            pax_travelling: savedTravel.pax_travelling || 1,
            elders_count: savedTravel.elders_count || 0,
            children_count: savedTravel.children_count || 0,
            luggage_details: savedTravel.luggage_details || '',
            special_requirements: savedTravel.special_requirements || '',
          })
          setSavedAt('Saved in wedding database')
        }

        // 2. The car, driver and placard the travel desk assigned.
        const assigned = await backendClient.portal.getPickup().catch(() => null)
        if (!cancelled) setPickup(assigned)
      } catch (err: any) {
        console.error('Failed to load travel:', err)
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
  }, [authLoading])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.arrival_date.trim()) {
      setNotice({ type: 'error', text: 'Please enter your arrival date (YYYY-MM-DD).' })
      return
    }
    if (!form.origin_city.trim()) {
      setNotice({ type: 'error', text: 'Please enter your origin city.' })
      return
    }

    setBusy(true)
    setNotice(null)

    try {
      // Submit to FastAPI backend: POST /api/v1/portal/travel
      const res = await backendClient.portal.submitTravel(form)
      setSavedAt(res.saved_at || new Date().toISOString())
      setNotice({
        type: 'success',
        text: 'Arrival details saved. They now appear on the wedding travel desk, and the team will confirm your pickup.',
      })
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Failed to save travel details.',
      })
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('guest.self.travel.view') && !context?.isGuest) {
    return <ForbiddenPanel permission="guest.self.travel.view" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#281327]">My Travel &amp; Pickup</h1>
          <p className="mt-0.5 text-sm text-[#7D7992]">
            Submit your arrival details so our chauffeur fleet can receive you seamlessly
          </p>
        </div>
        {savedAt && (
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 size={13} /> {savedAt.includes('T') ? `Updated on ${new Date(savedAt).toLocaleDateString('en-IN')}` : savedAt}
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
            <AlertCircle size={18} className="shrink-0 text-rose-600" />
          )}
          <p className="font-medium">{notice.text}</p>
        </div>
      )}

      {loading ? (
        <RbacLoading />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main Travel Submission Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm">
              <div>
                <h2 className="text-base font-semibold text-[#281327]">Your Arrival Schedule</h2>
                <p className="text-xs text-[#7D7992]">Enter your flight, train, or road travel information</p>
              </div>

              {/* Mode of Transport Selection */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#5E3D5C]">Transport Mode</label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { id: 'flight', label: 'Flight', icon: Plane },
                    { id: 'train', label: 'Train', icon: Train },
                    { id: 'car', label: 'Self Drive / Car', icon: Car },
                    { id: 'bus', label: 'Charter / Bus', icon: Bus },
                  ].map((m) => {
                    const Icon = m.icon
                    const isSelected = form.mode === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, mode: m.id as any }))}
                        className={`flex items-center justify-center gap-2 rounded-xl p-3 text-xs font-semibold transition-all ${
                          isSelected
                            ? 'border-2 border-[#D97387] bg-gradient-to-r from-[#D97387] to-[#C45A6F] text-white shadow-xs'
                            : 'border border-[#E5E0E2] bg-[#FFF2F0] text-[#5E3D5C] hover:bg-[#FCE5E2]'
                        }`}
                      >
                        <Icon size={15} />
                        <span>{m.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="arrival_date" className="text-xs font-semibold text-[#5E3D5C]">Arrival Date (YYYY-MM-DD) *</label>
                  <input
                    id="arrival_date"
                    type="date"
                    required
                    value={form.arrival_date}
                    onChange={(e) => setForm((p) => ({ ...p, arrival_date: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>

                <div>
                  <label htmlFor="arrival_time" className="text-xs font-semibold text-[#5E3D5C]">Scheduled Arrival Time</label>
                  <input
                    id="arrival_time"
                    placeholder="e.g. 10:15 AM or 18:30"
                    value={form.arrival_time || ''}
                    onChange={(e) => setForm((p) => ({ ...p, arrival_time: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
              </div>

              {/* Origin City & Carrier */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="origin_city" className="text-xs font-semibold text-[#5E3D5C]">Origin City *</label>
                  <input
                    id="origin_city"
                    required
                    placeholder="e.g. Mumbai, New Delhi, London"
                    value={form.origin_city}
                    onChange={(e) => setForm((p) => ({ ...p, origin_city: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>

                <div>
                  <label htmlFor="carrier" className="text-xs font-semibold text-[#5E3D5C]">Carrier / Airline / Train Name</label>
                  <input
                    id="carrier"
                    placeholder="e.g. IndiGo, Air India, Vande Bharat"
                    value={form.carrier || ''}
                    onChange={(e) => setForm((p) => ({ ...p, carrier: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
              </div>

              {/* Service Number, Terminal, PNR */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="service_number" className="text-xs font-semibold text-[#5E3D5C]">Flight / Train No.</label>
                  <input
                    id="service_number"
                    placeholder="e.g. 6E-2415, 12015"
                    value={form.service_number || ''}
                    onChange={(e) => setForm((p) => ({ ...p, service_number: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>

                <div>
                  <label htmlFor="terminal" className="text-xs font-semibold text-[#5E3D5C]">Terminal / Platform</label>
                  <input
                    id="terminal"
                    placeholder="e.g. Terminal 2, Platform 1"
                    value={form.terminal || ''}
                    onChange={(e) => setForm((p) => ({ ...p, terminal: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>

                <div>
                  <label htmlFor="pnr" className="text-xs font-semibold text-[#5E3D5C]">PNR / Booking Reference</label>
                  <input
                    id="pnr"
                    placeholder="e.g. ABC12D"
                    value={form.pnr || ''}
                    onChange={(e) => setForm((p) => ({ ...p, pnr: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
              </div>

              {/* Drive Arrangement */}
              <div>
                <p className="text-xs font-semibold text-[#5E3D5C]">How will you reach the venue?</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, drive_arrangement: 'company_pickup' }))}
                    aria-pressed={form.drive_arrangement === 'company_pickup'}
                    className={`flex items-center gap-2.5 rounded-xl p-3.5 text-left text-xs transition-all ${
                      form.drive_arrangement === 'company_pickup'
                        ? 'border-2 border-[#D97387] bg-[#FFF2F0] font-semibold text-[#281327] shadow-xs'
                        : 'border border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992] hover:bg-[#FFF2F0]'
                    }`}
                  >
                    <CarFront size={16} className="text-[#D97387]" />
                    <div>
                      <p className="font-semibold text-[#281327]">ShadiVyaha pickup</p>
                      <p className="text-[11px] text-[#7D7992]">Our car and driver meet you at the airport or station</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, drive_arrangement: 'self_drive' }))}
                    aria-pressed={form.drive_arrangement === 'self_drive'}
                    className={`flex items-center gap-2.5 rounded-xl p-3.5 text-left text-xs transition-all ${
                      form.drive_arrangement === 'self_drive'
                        ? 'border-2 border-[#D97387] bg-[#FFF2F0] font-semibold text-[#281327] shadow-xs'
                        : 'border border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992] hover:bg-[#FFF2F0]'
                    }`}
                  >
                    <MapPin size={16} className="text-[#D97387]" />
                    <div>
                      <p className="font-semibold text-[#281327]">My own transport</p>
                      <p className="text-[11px] text-[#7D7992]">I will drive or arrange my own way to the venue</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Party Breakdown */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="pax_travelling" className="text-xs font-semibold text-[#5E3D5C]">Travelling Pax</label>
                  <input
                    id="pax_travelling"
                    type="number"
                    min={1}
                    max={10}
                    value={form.pax_travelling}
                    onChange={(e) => setForm((p) => ({ ...p, pax_travelling: Number(e.target.value) }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
                <div>
                  <label htmlFor="elders_count" className="text-xs font-semibold text-[#5E3D5C]">Elders / Seniors</label>
                  <input
                    id="elders_count"
                    type="number"
                    min={0}
                    max={10}
                    value={form.elders_count}
                    onChange={(e) => setForm((p) => ({ ...p, elders_count: Number(e.target.value) }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
                <div>
                  <label htmlFor="children_count" className="text-xs font-semibold text-[#5E3D5C]">Children</label>
                  <input
                    id="children_count"
                    type="number"
                    min={0}
                    max={10}
                    value={form.children_count}
                    onChange={(e) => setForm((p) => ({ ...p, children_count: Number(e.target.value) }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
              </div>

              {/* Luggage & Special Requirements */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="luggage_details" className="text-xs font-semibold text-[#5E3D5C]">Luggage details</label>
                  <input
                    id="luggage_details"
                    placeholder="e.g. 3 large suitcases, 2 carry-ons"
                    value={form.luggage_details || ''}
                    onChange={(e) => setForm((p) => ({ ...p, luggage_details: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>

                <div>
                  <label htmlFor="special_requirements" className="text-xs font-semibold text-[#5E3D5C]">Special requirements / assistance</label>
                  <input
                    id="special_requirements"
                    placeholder="e.g. Wheelchair assistance required at arrival, baby car seat..."
                    value={form.special_requirements || ''}
                    onChange={(e) => setForm((p) => ({ ...p, special_requirements: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#D97387]/20 transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
                >
                  <Save size={16} />
                  <span>{busy ? 'Saving Travel Details...' : 'Save & Submit Arrival Details'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Side Column: Chauffeur & Pickup Status */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-[#281327]">Your pickup</h3>
              <p className="text-xs text-[#7D7992]">Car and driver from the ShadiVyaha travel desk</p>

              <div className="mt-4 space-y-3">
                {pickup?.is_assigned ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/60 p-4 text-sm shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#281327]">Your car is booked</span>
                      <StatusPill status="ASSIGNED" />
                    </div>
                    {(pickup.vehicle_model || pickup.vehicle_number) && (
                      <p className="mt-2 font-semibold text-[#281327]">
                        {pickup.vehicle_model}
                        {pickup.vehicle_number ? ` · ${pickup.vehicle_number}` : ''}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-[#5E3D5C]">
                      Driver: {pickup.driver_name}
                      {pickup.driver_languages.length > 0 ? ` (speaks ${pickup.driver_languages.join(', ')})` : ''}
                    </p>
                    {pickup.driver_phone && (
                      <a href={`tel:${pickup.driver_phone}`} className="mt-1 inline-flex min-h-[36px] items-center text-sm font-semibold text-[#D97387] hover:underline">
                        Call driver {pickup.driver_phone}
                      </a>
                    )}
                    {pickup.pickup_point && <p className="mt-1 text-xs text-[#7D7992]">Meet at: {pickup.pickup_point}</p>}
                    {pickup.placard_text && (
                      <div className="mt-3 rounded-lg border border-[#E5E0E2] bg-white p-3 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#7D7992]">Look for the placard</p>
                        <p className="mt-0.5 text-lg font-bold text-[#281327]">{pickup.placard_text}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-5 text-center text-xs text-[#7D7992]">
                    <CarFront size={20} className="mx-auto mb-2 text-[#D97387]" />
                    <p>
                      {form.drive_arrangement === 'self_drive'
                        ? 'You are arranging your own transport, so no car will be sent. Choose "ShadiVyaha pickup" above if you would like one.'
                        : 'Once you save your arrival date and time, our travel desk will assign your car and driver.'}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 text-xs text-[#7D7992] shadow-sm">
              <h4 className="font-semibold text-[#281327]">Palace Hospitality Protocol</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[#7D7992]">
                <li>Chauffeurs hold placards with the family wedding crest.</li>
                <li>Luggage tags are matched upon arrival for direct suite delivery.</li>
                <li>For any flight delay, the operations team tracks flights automatically.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
