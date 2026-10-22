'use client'

/**
 * Travel Desk: Coordinator & Fleet operations:
 * Realtime synchronization with backend /api/v1/admin/events/{event_id}/travel.
 * 
 * Features:
 * 1. Live pickup board with mode (flight/train/road), PNR/flight numbers, and scheduled arrivals.
 * 2. Assign chauffeur modal with driver contact, vehicle registration, and pickup bay.
 * 3. 7-step SOP checklist with live staff stamping and arrival milestone tracking.
 * 4. Direct WhatsApp driver alert dispatch to guests.
 */

import { useEffect, useMemo, useState, Fragment } from 'react'
import {
  AlertCircle,
  Bell,
  Bus,
  Car,
  CarFront,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  MapPin,
  Plane,
  Plus,
  Printer,
  Send,
  Train,
  Truck,
  UserCheck,
  UserRound,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type Driver, type TravelPickup, type Vehicle } from '@/lib/api/backendClient'
import FleetMaster from '@/components/travel/FleetMaster'
import DutyTasks from '@/components/travel/DutyTasks'
import { DataTable, PermissionButton, StatCard, StatusPill } from '@/components/dashboard/widgets'

const MANUAL = '__manual__'

type DriveArrangement = 'company_pickup' | 'chauffeur' | 'self_drive' | 'not_required'

/** Arrangements where ShadiVyaha supplies the car — the only ones the desk handles. */
function isVehicle(arrangement?: string | null): boolean {
  return !arrangement || arrangement === 'company_pickup' || arrangement === 'chauffeur'
}

export default function TravelPage() {
  const { can, context, loading: authLoading } = useAuth()
  const activeWeddingId = context?.activeWeddingId || ''

  const [pickups, setPickups] = useState<TravelPickup[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPickup, setSelectedPickup] = useState<TravelPickup | null>(null)
  const [editingPickup, setEditingPickup] = useState<TravelPickup | null>(null)
  const [assignForm, setAssignForm] = useState({
    vehicle_id: '',
    driver_id: '',
    driver_name: '',
    driver_phone: '',
    vehicle_number: '',
    pickup_point: '',
    placard_text: '',
  })
  // Vehicle master, picked from when assigning a car.
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [editTripForm, setEditTripForm] = useState({
    mode: 'flight',
    carrier: '',
    service_number: '',
    travel_date: '',
    scheduled_time_text: '',
    origin_city: '',
    destination_city: '',
    drive_arrangement: 'company_pickup' as DriveArrangement,
    terminal: '',
    pickup_point: '',
    pax: 2,
    luggage_details: '',
    special_requirements: '',
    notes: '',
  })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [expandedSopId, setExpandedSopId] = useState<string | null>(null)
  const [showOwnTransport, setShowOwnTransport] = useState(false)
  const [hubTab, setHubTab] = useState<'ops' | 'master' | 'duties'>('ops')
  // Deep links: /dashboard/travel?tab=master
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab')
    if (t === 'master' || t === 'duties') setHubTab(t)
  }, [])

  async function loadFleet() {
    if (!can('fleet.view')) return
    try {
      const [v, d] = await Promise.all([backendClient.admin.listVehicles(), backendClient.admin.listDrivers()])
      setVehicles(v.filter((x) => x.is_active))
      setDrivers(d.filter((x) => x.is_active))
    } catch {
      // Typed-in car and driver still work without the master.
    }
  }

  async function loadPickups() {
    if (!activeWeddingId) return
    setLoading(true)
    try {
      const res = await backendClient.admin.getTravelPickups(activeWeddingId, showOwnTransport)
      setPickups(res || [])
    } catch (err: any) {
      console.warn('Backend travel pickups fetch error:', err.message)
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Unable to load real travel pickups from server.',
      })
    } finally {
      setLoading(false)
    }
  }

  const activeRole = context?.activeRoleKeys?.[0]
  useEffect(() => {
    if (!authLoading && can('travel.view') && activeWeddingId) {
      void loadPickups()
      void loadFleet()
    }
  }, [authLoading, activeWeddingId, can, activeRole, showOwnTransport])

  async function setArrangement(p: TravelPickup, arrangement: DriveArrangement) {
    setBusy(true)
    setNotice(null)
    try {
      await backendClient.admin.updateTrip(activeWeddingId, p.id, { drive_arrangement: arrangement })
      setNotice({
        type: 'success',
        text: isVehicle(arrangement)
          ? `${p.guest_name} now gets a ShadiVyaha vehicle and is on the travel desk.`
          : `${p.guest_name} is marked as arranging their own transport.`,
      })
      void loadPickups()
    } catch (err: any) {
      setNotice({ type: 'error', text: err.detail || err.message || 'Could not change the transport arrangement.' })
    } finally {
      setBusy(false)
    }
  }

  async function handleAssignSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedPickup) return
    const manualCar = assignForm.vehicle_id === MANUAL || !assignForm.vehicle_id
    const manualDriver = assignForm.driver_id === MANUAL || (!assignForm.driver_id && !selectedVehicle?.default_driver)
    if (manualDriver && (!assignForm.driver_name.trim() || !assignForm.driver_phone.trim())) {
      setNotice({ type: 'error', text: "Choose a driver or enter the driver's name and phone." })
      return
    }
    setBusy(true)
    setNotice(null)

    try {
      const saved = await backendClient.admin.assignChauffeur(activeWeddingId, selectedPickup.id, {
        vehicle_id: manualCar ? null : assignForm.vehicle_id,
        driver_id: !manualDriver && assignForm.driver_id ? assignForm.driver_id : null,
        driver_name: manualDriver ? assignForm.driver_name.trim() : null,
        driver_phone: manualDriver ? assignForm.driver_phone.trim() : null,
        vehicle_number: manualCar ? assignForm.vehicle_number.trim() || null : null,
        pickup_point: assignForm.pickup_point.trim() || null,
        placard_text: assignForm.placard_text.trim() || null,
      })
      setNotice({
        type: 'success',
        text: `${saved.vehicle_model || saved.vehicle_number || 'Car'} with ${saved.driver_name} assigned to ${selectedPickup.guest_name}.`,
      })
      setSelectedPickup(null)
      void loadPickups()
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Failed to assign chauffeur.',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleEditTripSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!editingPickup) return
    setBusy(true)
    setNotice(null)

    try {
      await backendClient.admin.updateTrip(activeWeddingId, editingPickup.id, {
        mode: editTripForm.mode,
        carrier: editTripForm.carrier || null,
        service_number: editTripForm.service_number || null,
        travel_date: editTripForm.travel_date || null,
        scheduled_time_text: editTripForm.scheduled_time_text || null,
        origin_city: editTripForm.origin_city || null,
        destination_city: editTripForm.destination_city || null,
        terminal: editTripForm.terminal || null,
        pickup_point: editTripForm.pickup_point || null,
        pax: Number(editTripForm.pax) || 1,
        luggage_details: editTripForm.luggage_details || null,
        special_requirements: editTripForm.special_requirements || null,
        notes: editTripForm.notes || null,
        drive_arrangement: editTripForm.drive_arrangement,
      })
      setNotice({
        type: 'success',
        text: `Travel details updated for ${editingPickup.guest_name}.`,
      })
      setEditingPickup(null)
      void loadPickups()
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Failed to update travel details.',
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleToggleSop(pickupId: string, sopCode: string, currentChecked: boolean) {
    try {
      const nextChecked = !currentChecked
      // Optimistic update
      setPickups((prev) =>
        prev.map((p) => {
          if (p.id !== pickupId) return p
          return {
            ...p,
            sop_checklist: p.sop_checklist.map((s) =>
              s.code === sopCode
                ? {
                    ...s,
                    is_checked: nextChecked,
                    checked_at: nextChecked ? new Date().toISOString() : null,
                    checked_by_staff_name: nextChecked ? context?.user?.name || 'Staff' : null,
                  }
                : s
            ),
          }
        })
      )

      await backendClient.admin.toggleSop(activeWeddingId, pickupId, sopCode, nextChecked)
    } catch (err) {
      console.warn('SOP toggle warning:', err)
      void loadPickups()
    }
  }

  async function handleSendChauffeurAlert(guestId: string, guestName: string) {
    try {
      await backendClient.admin.triggerPickupAlert(activeWeddingId, guestId)
      setNotice({
        type: 'success',
        text: `WhatsApp chauffeur details dispatched directly to ${guestName}!`,
      })
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Failed to send WhatsApp alert.',
      })
    }
  }

  async function handleUpdateStatus(
    pickupId: string,
    nextStatus: TravelPickup['status'],
    guestName: string
  ) {
    try {
      setPickups((prev) =>
        prev.map((p) => (p.id === pickupId ? { ...p, status: nextStatus } : p))
      )
      await backendClient.admin.updatePickupStatus(activeWeddingId, pickupId, nextStatus)
      const label =
        nextStatus === 'dropped'
          ? 'Checked In at Palace'
          : nextStatus === 'en_route'
          ? 'Marked In Transit'
          : 'Status Updated'
      setNotice({
        type: 'success',
        text: `${guestName} ${label}!`,
      })
      void loadPickups()
    } catch (err: any) {
      console.warn('Status update error:', err)
      void loadPickups()
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('travel.view')) return <ForbiddenPanel permission="travel.view" />

  const selectedVehicle = vehicles.find((v) => v.id === assignForm.vehicle_id) ?? null
  const party = selectedPickup?.pax ?? 0

  async function downloadSheet() {
    try {
      await backendClient.admin.downloadTravelSheet(activeWeddingId)
    } catch (err: any) {
      setNotice({ type: 'error', text: err.detail || err.message || 'Could not download the travel sheet.' })
    }
  }

  // The desk's numbers count only guests travelling in ShadiVyaha vehicles.
  const vehiclePickups = pickups.filter((p) => isVehicle(p.drive_arrangement))
  const ownTransportCount = pickups.length - vehiclePickups.length
  const totalPickups = vehiclePickups.length
  const assignedCount = vehiclePickups.filter((p) => p.status !== 'unassigned').length
  const enRouteCount = vehiclePickups.filter((p) => p.status === 'en_route').length

  const openEdit = (p: TravelPickup) => {
    setEditingPickup(p)
    setEditTripForm({
      mode: p.mode || 'flight',
      carrier: '',
      service_number: p.service_number || '',
      travel_date: p.travel_date || '',
      scheduled_time_text: p.scheduled_time_text || '',
      origin_city: p.origin_city || '',
      destination_city: '',
      drive_arrangement: (p.drive_arrangement as DriveArrangement) || 'company_pickup',
      terminal: p.terminal || '',
      pickup_point: p.pickup_point || '',
      pax: p.pax || 2,
      luggage_details: '',
      special_requirements: p.special_requirements || '',
      notes: '',
    })
  }

  const openAssign = (p: TravelPickup) => {
    setSelectedPickup(p)
    setAssignForm({
      vehicle_id: p.vehicle_id || '',
      driver_id: '',
      driver_name: '',
      driver_phone: '',
      vehicle_number: '',
      pickup_point: p.pickup_point || '',
      placard_text: p.placard_text || p.guest_name,
    })
  }

  const placardHref = (p: TravelPickup) =>
    `/placard?name=${encodeURIComponent(p.placard_text || p.guest_name)}&wedding=${encodeURIComponent(context?.activeWedding?.name || '')}`

  const HUB_TABS = [
    ['ops', 'Travel Ops Board', 'SOP'],
    ['master', 'Travel Master', 'FLEET'],
    ['duties', 'Vehicle Duty Tasks', null],
  ] as const

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Travel Coordinator Hub</h1>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">LIVE</span>
          </div>
          <p className="mt-0.5 text-sm text-[#7D7992]">
            Pickups · Fleet management · Vehicle duty tasks — only guests travelling in ShadiVyaha vehicles
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void downloadSheet()}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#281327] px-3.5 text-xs font-semibold text-white hover:bg-[#3a1d39]"
          >
            <Download size={13} /> Travel sheet (Excel)
          </button>
          <button
            type="button"
            onClick={loadPickups}
            className="min-h-[40px] rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3.5 text-xs font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2]"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Hub tabs */}
      <div role="tablist" aria-label="Travel desk" className="flex flex-wrap gap-2 rounded-2xl border border-[#E5E0E2] bg-white p-2 shadow-xs">
        {HUB_TABS.map(([key, label, badge]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={hubTab === key}
            onClick={() => setHubTab(key)}
            className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold ${
              hubTab === key ? 'bg-[#5E3D5C] text-white shadow-md' : 'text-[#5E3D5C] hover:bg-[#FFF2F0]'
            }`}
          >
            {key === 'ops' ? <CarFront size={14} /> : key === 'master' ? <Truck size={14} /> : <ClipboardList size={14} />}
            {label}
            {badge && (
              <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${hubTab === key ? 'bg-white/20' : 'bg-[#FCE5E2] text-[#C45A6F]'}`}>
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notice Alert */}
      {notice && (
        <div
          role={notice.type === 'success' ? 'status' : 'alert'}
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-500/20 bg-emerald-50 text-emerald-800'
              : 'border-rose-500/20 bg-rose-50 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <p className="font-medium">{notice.text}</p>
          </div>
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {hubTab === 'master' && (
        <FleetMaster canManage={can('fleet.manage')} pickups={vehiclePickups} onFleetChanged={() => void loadFleet()} />
      )}

      {hubTab === 'duties' && <DutyTasks pickups={vehiclePickups} />}

      {hubTab === 'ops' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Arrivals in Our Vehicles"
              value={totalPickups}
              sub={showOwnTransport ? `${ownTransportCount} on own transport (not counted)` : 'ShadiVyaha pickups'}
            />
            <StatCard label="Cars Assigned" value={assignedCount} sub={`${totalPickups - assignedCount} pending allocation`} />
            <StatCard label="En Route" value={enRouteCount} sub="In transit to the venue" />
          </div>

          <div className="rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0E2] px-4 py-3">
              <h2 className="text-base font-semibold text-[#281327]">Arrivals board</h2>
              <label className="flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-semibold text-[#5E3D5C]">
                <input
                  type="checkbox"
                  checked={showOwnTransport}
                  onChange={(e) => setShowOwnTransport(e.target.checked)}
                  className="h-4 w-4 accent-[#D97387]"
                />
                Also show guests on own transport
              </label>
            </div>

            {loading ? (
              <RbacLoading />
            ) : pickups.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#7D7992]">
                <CarFront size={24} className="mx-auto mb-2 text-[#D97387]" />
                <p>
                  No guests need a ShadiVyaha vehicle yet. Guests who choose &ldquo;ShadiVyaha pickup&rdquo; on their travel
                  form appear here automatically.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead className="border-b border-[#E5E0E2] bg-[#FFFDFD]">
                    <tr>
                      <th scope="col" className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">Guest / family</th>
                      <th scope="col" className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">Arrival</th>
                      <th scope="col" className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">Arriving by</th>
                      <th scope="col" className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">Car &amp; driver</th>
                      <th scope="col" className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]">Status</th>
                      <th scope="col" className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pickups.map((p) => {
                      const isExpanded = expandedSopId === p.id
                      const hasDriver = Boolean(p.driver_name)
                      const ownTransport = !isVehicle(p.drive_arrangement)
                      const completedSopCount = p.sop_checklist.filter((st) => st.is_checked).length
                      return (
                        <Fragment key={p.id}>
                          <tr className={`border-b border-[#F0E6E8] ${ownTransport ? 'bg-[#FAF6F6] text-[#7D7992]' : 'hover:bg-[#FFF9F9]'}`}>
                            <td className="px-3 py-3 align-top text-sm">
                              <p className="font-semibold text-[#281327]">{p.guest_name}</p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#7D7992]">
                                {p.pax} {p.pax === 1 ? 'guest' : 'guests'}
                                {p.is_vip && <span className="rounded bg-amber-500/20 px-1.5 text-[10px] font-bold text-amber-800">VIP</span>}
                                {ownTransport && (
                                  <span className="rounded border border-[#E5E0E2] bg-white px-1.5 text-[10px] font-semibold">
                                    {p.drive_arrangement === 'not_required' ? 'No transport needed' : 'Own transport'}
                                  </span>
                                )}
                              </p>
                              {p.placard_text && p.placard_text !== p.guest_name && (
                                <p className="text-[11px] text-[#5E3D5C]">Placard: {p.placard_text}</p>
                              )}
                            </td>
                            <td className="px-3 py-3 align-top text-sm">
                              <p className="flex items-center gap-1 font-semibold text-[#281327]">
                                <Clock size={12} className="text-[#7D7992]" /> {p.scheduled_time_text || 'time not given'}
                              </p>
                              <p className="text-xs text-[#7D7992]">{p.travel_date}</p>
                            </td>
                            <td className="px-3 py-3 align-top text-sm">
                              <p className="flex items-center gap-1 text-xs font-semibold text-[#5E3D5C]">
                                {p.mode === 'train' ? <Train size={12} /> : p.mode === 'car' || p.mode === 'bus' ? <CarFront size={12} /> : <Plane size={12} />}
                                {p.service_number || p.mode.toUpperCase()}
                              </p>
                              <p className="text-xs text-[#7D7992]">From {p.origin_city}{p.terminal ? ` · ${p.terminal}` : ''}</p>
                              {p.pickup_point && (
                                <p className="flex items-center gap-1 text-[11px] text-[#7D7992]"><MapPin size={11} /> {p.pickup_point}</p>
                              )}
                            </td>
                            <td className="px-3 py-3 align-top text-sm">
                              {ownTransport ? (
                                <span className="text-xs">Not on the travel desk</span>
                              ) : hasDriver ? (
                                <>
                                  <p className="font-mono text-xs font-bold text-[#281327]">
                                    {p.vehicle_number || 'Car not recorded'}
                                    {p.vehicle_model && <span className="font-sans font-normal text-[#7D7992]"> · {p.vehicle_model}</span>}
                                  </p>
                                  <p className="text-xs text-[#281327]">{p.driver_name} · <a href={`tel:${p.driver_phone}`} className="text-[#D97387] hover:underline">{p.driver_phone}</a></p>
                                  {p.driver_languages && p.driver_languages.length > 0 && (
                                    <p className="text-[11px] text-[#7D7992]">Speaks {p.driver_languages.join(', ')}</p>
                                  )}
                                </>
                              ) : (
                                <span className="rounded-md border border-dashed border-[#D97387]/50 px-2 py-0.5 text-[11px] font-semibold text-[#C45A6F]">Car not assigned</span>
                              )}
                            </td>
                            <td className="px-3 py-3 align-top text-sm">
                              {!ownTransport && (
                                <div className="flex flex-col items-start gap-1.5">
                                  <StatusPill status={p.status.toUpperCase()} />
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      aria-expanded={isExpanded}
                                      onClick={() => setExpandedSopId(isExpanded ? null : p.id)}
                                      className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold ${
                                        completedSopCount === p.sop_checklist.length
                                          ? 'border-emerald-500/40 bg-emerald-50 text-emerald-800'
                                          : 'border-[#E5E0E2] bg-white text-[#5E3D5C] hover:bg-[#FFF2F0]'
                                      }`}
                                    >
                                      SOP {completedSopCount}/{p.sop_checklist.length}
                                    </button>
                                    {can('travel.update') && (
                                      <button
                                        type="button"
                                        onClick={() => handleUpdateStatus(p.id, p.status === 'dropped' ? 'en_route' : 'dropped', p.guest_name)}
                                        className={`flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                                          p.status === 'dropped'
                                            ? 'border border-emerald-500/30 bg-emerald-100 text-emerald-900'
                                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                                        }`}
                                      >
                                        <UserCheck size={13} /> {p.status === 'dropped' ? 'Checked in' : 'Check in'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-3 align-top text-sm">
                              <div className="flex flex-wrap justify-end gap-1.5">
                                {ownTransport ? (
                                  can('travel.manage') && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => void setArrangement(p, 'company_pickup')}
                                      className="min-h-[36px] rounded-lg border border-[#D97387]/40 bg-[#FFF2F0] px-2.5 text-xs font-semibold text-[#D97387] hover:bg-[#D97387] hover:text-white disabled:opacity-50"
                                    >
                                      Provide vehicle
                                    </button>
                                  )
                                ) : (
                                  <>
                                    {can('travel.assign') && (
                                      <button
                                        type="button"
                                        onClick={() => openAssign(p)}
                                        className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold ${
                                          hasDriver
                                            ? 'border border-[#E5E0E2] bg-white text-[#5E3D5C] hover:bg-[#FFF2F0]'
                                            : 'bg-[#D97387] text-white hover:bg-[#C45A6F]'
                                        }`}
                                      >
                                        {hasDriver ? 'Change car' : 'Assign car'}
                                      </button>
                                    )}
                                    {can('travel.manage') && (
                                      <button
                                        type="button"
                                        aria-label={`Edit travel for ${p.guest_name}`}
                                        onClick={() => openEdit(p)}
                                        className="flex min-h-[36px] items-center rounded-lg border border-[#E5E0E2] bg-white px-2 text-[#5E3D5C] hover:bg-[#FFF2F0]"
                                      >
                                        <Edit3 size={13} />
                                      </button>
                                    )}
                                    {hasDriver && can('travel.manage') && (
                                      <button
                                        type="button"
                                        aria-label={`Send car details to ${p.guest_name} on WhatsApp`}
                                        onClick={() => handleSendChauffeurAlert(p.guest_id, p.guest_name)}
                                        className="flex min-h-[36px] items-center rounded-lg border border-emerald-500/30 bg-emerald-50 px-2 text-emerald-800 hover:bg-emerald-100"
                                      >
                                        <Send size={13} />
                                      </button>
                                    )}
                                    <a
                                      href={placardHref(p)}
                                      target="_blank"
                                      rel="noopener"
                                      aria-label={`Print placard for ${p.guest_name}`}
                                      className="flex min-h-[36px] items-center rounded-lg border border-[#E5E0E2] bg-white px-2 text-[#5E3D5C] hover:bg-[#FFF2F0]"
                                    >
                                      <Printer size={13} />
                                    </a>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="border-b border-[#F0E6E8] bg-[#FFFDFD]">
                              <td colSpan={6} className="px-3 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#5E3D5C]">
                                  Arrival SOP — ticked by staff on the ground
                                </p>
                                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                                  {p.sop_checklist.map((step) => (
                                    <label
                                      key={step.code}
                                      className={`flex cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-xs ${
                                        step.is_checked
                                          ? 'border-emerald-500/30 bg-emerald-50 text-emerald-900'
                                          : 'border-[#E5E0E2] bg-white text-[#7D7992] hover:border-[#D97387]/40'
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={step.is_checked}
                                        disabled={!can('travel.update')}
                                        onChange={() => handleToggleSop(p.id, step.code, step.is_checked)}
                                        className="mt-0.5 h-4 w-4 accent-[#D97387]"
                                      />
                                      <span>
                                        <span className="font-medium text-[#281327]">{step.question}</span>
                                        {step.checked_at && (
                                          <span className="mt-0.5 block text-[10px] text-emerald-700">
                                            ✓ {step.checked_by_staff_name || 'Staff'},{' '}
                                            {new Date(step.checked_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                                          </span>
                                        )}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Assign Car & Chauffeur Modal */}
      {selectedPickup && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setSelectedPickup(null)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleAssignSubmit}
            className="relative max-h-[100dvh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl sv-modal-card sm:max-h-[92vh] sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <h3 className="text-base font-semibold text-[#281327]">Car &amp; driver for {selectedPickup.guest_name}</h3>
              <button type="button" aria-label="Close" onClick={() => setSelectedPickup(null)} className="flex h-10 w-10 items-center justify-center text-[#7D7992] hover:text-[#281327]">
                <X size={16} />
              </button>
            </div>

            <div className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] p-3 text-xs text-[#7D7992]">
              <p>Flight / Train: <span className="font-medium text-[#281327]">{selectedPickup.service_number || 'Not given'}</span></p>
              <p className="mt-0.5">Arrival: <span className="font-medium text-[#281327]">{selectedPickup.travel_date} · {selectedPickup.scheduled_time_text || 'time not given'}</span></p>
              <p className="mt-0.5">Party: <span className="font-medium text-[#281327]">{party} {party === 1 ? 'guest' : 'guests'}</span></p>
            </div>

            <div>
              <label htmlFor="assign_vehicle" className="text-xs font-semibold text-[#5E3D5C]">Car</label>
              <select
                id="assign_vehicle"
                value={assignForm.vehicle_id}
                onChange={(e) => setAssignForm((p) => ({ ...p, vehicle_id: e.target.value, driver_id: '' }))}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              >
                <option value="">Choose from vehicle master…</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id} disabled={v.seat_capacity < party}>
                    {v.registration_number} · {v.make_model || v.vehicle_class || 'Car'} · seats {v.seat_capacity}
                    {v.seat_capacity < party ? ' (too small)' : ''}
                  </option>
                ))}
                <option value={MANUAL}>Other car (type the number)</option>
              </select>
              {vehicles.length === 0 && (
                <p className="mt-1 text-[11px] text-[#7D7992]">
                  No cars in the vehicle master yet. Add them under Travel Desk → Vehicle Master, or type one in.
                </p>
              )}
            </div>

            {assignForm.vehicle_id === MANUAL && (
              <div>
                <label htmlFor="vehicle_number" className="text-xs font-semibold text-[#5E3D5C]">Vehicle registration</label>
                <input
                  id="vehicle_number"
                  value={assignForm.vehicle_number}
                  onChange={(e) => setAssignForm((p) => ({ ...p, vehicle_number: e.target.value }))}
                  placeholder="e.g. RJ14 AB 1234"
                  autoCapitalize="characters"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            )}

            <div>
              <label htmlFor="assign_driver" className="text-xs font-semibold text-[#5E3D5C]">Driver</label>
              <select
                id="assign_driver"
                value={assignForm.driver_id}
                onChange={(e) => setAssignForm((p) => ({ ...p, driver_id: e.target.value }))}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              >
                {selectedVehicle?.default_driver ? (
                  <option value="">Regular driver: {selectedVehicle.default_driver.full_name}</option>
                ) : (
                  <option value="">Choose a driver…</option>
                )}
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name} · {d.phone}{d.languages?.length ? ` · ${d.languages.join(', ')}` : ''}
                  </option>
                ))}
                <option value={MANUAL}>Other driver (type name and phone)</option>
              </select>
            </div>

            {(assignForm.driver_id === MANUAL || (!assignForm.driver_id && !selectedVehicle?.default_driver)) && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="driver_name" className="text-xs font-semibold text-[#5E3D5C]">Driver name *</label>
                  <input
                    id="driver_name"
                    value={assignForm.driver_name}
                    onChange={(e) => setAssignForm((p) => ({ ...p, driver_name: e.target.value }))}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
                <div>
                  <label htmlFor="driver_phone" className="text-xs font-semibold text-[#5E3D5C]">Driver phone *</label>
                  <input
                    id="driver_phone"
                    type="tel"
                    inputMode="tel"
                    value={assignForm.driver_phone}
                    onChange={(e) => setAssignForm((p) => ({ ...p, driver_phone: e.target.value }))}
                    placeholder="+91 98290 55555"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="pickup_point" className="text-xs font-semibold text-[#5E3D5C]">Pickup point</label>
              <input
                id="pickup_point"
                value={assignForm.pickup_point}
                onChange={(e) => setAssignForm((p) => ({ ...p, pickup_point: e.target.value }))}
                placeholder="e.g. Arrivals, Gate 2"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              />
            </div>

            <div>
              <label htmlFor="placard_text" className="text-xs font-semibold text-[#5E3D5C]">Name on placard</label>
              <input
                id="placard_text"
                value={assignForm.placard_text}
                onChange={(e) => setAssignForm((p) => ({ ...p, placard_text: e.target.value }))}
                placeholder="Couple or family name"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              />
              <p className="mt-1 text-[11px] text-[#7D7992]">The driver holds this at arrivals, e.g. &ldquo;Malhotra Family&rdquo;.</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPickup(null)}
                className="min-h-[44px] rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 text-xs font-medium text-[#5E3D5C] hover:bg-[#FCE5E2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busy ? 'Assigning…' : 'Assign car & driver'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Travel Details Modal */}
      {editingPickup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setEditingPickup(null)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleEditTripSubmit}
            className="relative max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl sv-modal-card p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <div>
                <h3 className="text-base font-semibold text-[#281327]">Edit Travel &amp; Arrival Details</h3>
                <p className="text-xs text-[#7D7992]">Guest: {editingPickup.guest_name} ({editingPickup.guest_phone})</p>
              </div>
              <button type="button" onClick={() => setEditingPickup(null)} className="text-[#7D7992] hover:text-[#281327]">
                <X size={16} />
              </button>
            </div>

            {/* Travel Mode Selector */}
            <div>
              <label className="text-xs font-semibold text-[#5E3D5C]">Mode of Travel</label>
              <div className="mt-1.5 grid grid-cols-4 gap-2">
                {[
                  { id: 'flight', label: 'Flight', icon: Plane },
                  { id: 'train', label: 'Train', icon: Train },
                  { id: 'car', label: 'Car / Road', icon: Car },
                  { id: 'bus', label: 'Bus / Coach', icon: Bus },
                ].map((m) => {
                  const Icon = m.icon
                  const isSelected = editTripForm.mode === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setEditTripForm((prev) => ({ ...prev, mode: m.id }))}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition-all ${
                        isSelected
                          ? 'border-[#D97387] bg-[#FFF2F0] font-semibold text-[#D97387]'
                          : 'border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992] hover:bg-white'
                      }`}
                    >
                      <Icon size={16} />
                      <span>{m.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label htmlFor="edit-transport" className="text-xs font-semibold text-[#5E3D5C]">Transport on arrival</label>
              <select
                id="edit-transport"
                value={editTripForm.drive_arrangement}
                onChange={(e) => setEditTripForm((p) => ({ ...p, drive_arrangement: e.target.value as DriveArrangement }))}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none"
              >
                <option value="company_pickup">ShadiVyaha pickup (on travel desk)</option>
                <option value="chauffeur">ShadiVyaha dedicated chauffeur (on travel desk)</option>
                <option value="self_drive">Guest drives / own arrangement (not on desk)</option>
                <option value="not_required">No transport needed (not on desk)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Carrier / Operator</label>
                <input
                  value={editTripForm.carrier}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, carrier: e.target.value }))}
                  placeholder="e.g. IndiGo / Air India"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Flight / Train / Service #</label>
                <input
                  value={editTripForm.service_number}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, service_number: e.target.value }))}
                  placeholder="e.g. 6E-2415"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Origin City</label>
                <input
                  value={editTripForm.origin_city}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, origin_city: e.target.value }))}
                  placeholder="e.g. Mumbai (BOM)"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Destination City</label>
                <input
                  value={editTripForm.destination_city}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, destination_city: e.target.value }))}
                  placeholder="e.g. Jaipur"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Arrival Date</label>
                <input
                  type="date"
                  value={editTripForm.travel_date}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, travel_date: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Scheduled Arrival Time</label>
                <input
                  value={editTripForm.scheduled_time_text}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, scheduled_time_text: e.target.value }))}
                  placeholder="e.g. 11:30 AM"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Terminal / Station</label>
                <input
                  value={editTripForm.terminal}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, terminal: e.target.value }))}
                  placeholder="e.g. Terminal 2"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Pickup Bay / Meeting Point</label>
                <input
                  value={editTripForm.pickup_point}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, pickup_point: e.target.value }))}
                  placeholder="e.g. Bay 4 / Gate 2"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Guests in Party (Pax)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={editTripForm.pax}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, pax: parseInt(e.target.value, 10) || 1 }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Luggage Count / Details</label>
                <input
                  value={editTripForm.luggage_details}
                  onChange={(e) => setEditTripForm((p) => ({ ...p, luggage_details: e.target.value }))}
                  placeholder="e.g. 2 large bags, 1 pram"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#5E3D5C]">Special Assistance &amp; Notes</label>
              <textarea
                rows={2}
                value={editTripForm.special_requirements}
                onChange={(e) => setEditTripForm((p) => ({ ...p, special_requirements: e.target.value }))}
                placeholder="e.g. Senior citizen, wheelchair assistance requested at arrival gate"
                className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-3 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPickup(null)}
                className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-medium text-[#5E3D5C] hover:bg-[#FCE5E2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busy ? 'Saving…' : 'Save Travel Details'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

