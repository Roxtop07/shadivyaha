'use client'

/**
 * Hospitality & Rooms Desk — Coordinator & Accommodations Operations:
 * Realtime synchronization with backend /api/v1/admin/events/{event_id}/rooms.
 * 
 * Features:
 * 1. Live room inventory grouped by venue / palace wing with real occupancy metrics.
 * 2. Room assignment modal with conflict detection (409 handling for already-occupied rooms).
 * 3. Vacate room action returning guests back to the unassigned pool.
 * 4. Automated WhatsApp room alert dispatch (keys, hotel confirmation & check-in times).
 * 5. Unassigned guests queue requiring accommodation.
 * 6. Step-by-step Room Allotment: country → state → city → premises type →
 *    premises → how many rooms and where → allot guests.
 */

import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  BedDouble,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Edit3,
  Hotel,
  KeyRound,
  LogIn,
  LogOut,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient } from '@/lib/api/backendClient'
import { PermissionButton, StatCard, StatusPill } from '@/components/dashboard/widgets'
import RoomAllotmentWizard, { type RoomsSnapshot } from '@/components/rooms/RoomAllotmentWizard'
import TimelinePanel from '@/components/desk/TimelinePanel'
import { PREMISES_TYPES, citiesFor, countryName, countryOptions, regionsFor } from '@/lib/locations'

interface VenueRoom {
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

interface Venue {
  id: string
  name: string
  slug: string
  venue_type?: string | null
  country?: string | null
  state?: string | null
  city?: string | null
  address?: string | null
  contact_name?: string | null
  contact_phone?: string | null
  contact_designation?: string | null
  contact_email?: string | null
  star_rating?: number | null
  google_maps_url?: string | null
  distance_from_airport_km?: number | null
  distance_from_station_km?: number | null
  notes?: string | null
  total_rooms?: number | null
  rooms: VenueRoom[]
  /** This wedding's booking with the hotel. */
  stay?: {
    check_in_date?: string | null
    check_out_date?: string | null
    check_in_time?: string | null
    check_out_time?: string | null
    rooms_blocked?: number | null
    room_rate?: number | null
    cancellation_policy?: string | null
    inclusions?: string | null
  } | null
}

interface RoomAllocation {
  id: string
  event_id: string
  event_venue_id: string
  venue_name?: string | null
  room_id: string
  room_number?: string | null
  room_type?: string | null
  floor?: string | null
  guest_id?: string | null
  guest_name?: string | null
  guest_pax?: number | null
  guest_phone?: string | null
  is_vip: boolean
  status: string
  check_in_date?: string | null
  check_out_date?: string | null
  occupancy: number
  extra_bed_count: number
  notes?: string | null
}

interface UnassignedGuest {
  id: string
  full_name: string
  phone: string
  pax: number
  side?: string | null
  is_vip?: boolean
  overall_rsvp_status: string
}

export default function HospitalityPage() {
  const { can, context, loading: authLoading } = useAuth()
  const activeWeddingId = context?.activeWeddingId || ''

  const [venues, setVenues] = useState<Venue[]>([])
  const [allocations, setAllocations] = useState<RoomAllocation[]>([])
  const [unassignedGuests, setUnassignedGuests] = useState<UnassignedGuest[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedVenueId, setSelectedVenueId] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'occupied' | 'vacant'>('all')
  const [filterCountry, setFilterCountry] = useState('all')
  const [filterState, setFilterState] = useState('all')
  const [filterCity, setFilterCity] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [allotOpen, setAllotOpen] = useState(false)

  // Modals & Action states
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [selectedRoomForAssign, setSelectedRoomForAssign] = useState<{ room: VenueRoom; venue: Venue } | null>(null)
  const [selectedGuestId, setSelectedGuestId] = useState<string>('')
  const [conflictPrompt, setConflictPrompt] = useState<{ message: string; roomId: string; guestId: string } | null>(null)

  // Hotel creation / editing state
  const [addHotelModalOpen, setAddHotelModalOpen] = useState(false)
  const [editingHotel, setEditingHotel] = useState<Venue | null>(null)
  const emptyHotelForm = {
    name: '',
    venue_type: 'Hotel',
    country: 'IN',
    state: '',
    city: context?.activeWedding?.city || '',
    address: '',
    contact_name: '',
    contact_phone: '',
    total_rooms: 25,
    // Full hotel entry (kept as text in the form; converted on save).
    contact_designation: '',
    contact_email: '',
    star_rating: '',
    google_maps_url: '',
    distance_from_airport_km: '',
    distance_from_station_km: '',
    check_in_date: '',
    check_out_date: '',
    check_in_time: '',
    check_out_time: '',
    rooms_blocked: '',
    room_rate: '',
    inclusions: '',
    cancellation_policy: '',
    notes: '',
  }
  const [hotelForm, setHotelForm] = useState(emptyHotelForm)

  /** Form -> API body: blank optional fields become null, numbers become numbers. */
  const hotelPayload = () => {
    const f = hotelForm
    const n = (v: string) => (v.trim() === '' ? null : Number(v))
    const t = (v: string) => (v.trim() === '' ? null : v.trim())
    return {
      name: f.name.trim(),
      venue_type: f.venue_type,
      country: f.country,
      state: t(f.state),
      city: f.city.trim(),
      address: t(f.address),
      contact_name: t(f.contact_name),
      contact_phone: t(f.contact_phone),
      contact_designation: t(f.contact_designation),
      contact_email: t(f.contact_email),
      star_rating: n(f.star_rating),
      google_maps_url: t(f.google_maps_url),
      distance_from_airport_km: n(f.distance_from_airport_km),
      distance_from_station_km: n(f.distance_from_station_km),
      notes: t(f.notes),
      total_rooms: f.total_rooms,
      check_in_date: t(f.check_in_date),
      check_out_date: t(f.check_out_date),
      check_in_time: f.check_in_time ? `${f.check_in_time.slice(0, 5)}:00` : null,
      check_out_time: f.check_out_time ? `${f.check_out_time.slice(0, 5)}:00` : null,
      rooms_blocked: n(f.rooms_blocked),
      room_rate: n(f.room_rate),
      inclusions: t(f.inclusions),
      cancellation_policy: t(f.cancellation_policy),
    }
  }

  // Room creation / editing state
  const [addRoomModalOpen, setAddRoomModalOpen] = useState(false)
  const [editingRoom, setEditingRoom] = useState<VenueRoom | null>(null)
  const [roomForm, setRoomForm] = useState({
    venue_id: '',
    room_number: '',
    floor: '1st Floor',
    room_type: 'Deluxe Palace Suite',
    building: 'Main Wing',
    max_occupancy: 2,
    is_accessible: false,
  })

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [busyAction, setBusyAction] = useState<string | null>(null)

  // Load the rooms board from the backend. A failure is shown, never papered over with sample data.
  const loadRoomsData = async (isManualRefresh = false): Promise<RoomsSnapshot | null> => {
    if (!activeWeddingId) return null
    if (isManualRefresh) setRefreshing(true)
    else setLoading(true)

    try {
      const data = await backendClient.admin.getRooms(activeWeddingId)
      const nextVenues: Venue[] = data.venues || []
      const nextAllocations: RoomAllocation[] = data.allocations || []
      const nextUnassigned: UnassignedGuest[] = data.unassignedGuests || data.unassigned_guests || []
      setVenues(nextVenues)
      setAllocations(nextAllocations)
      setUnassignedGuests(nextUnassigned)
      return {
        venues: nextVenues,
        occupiedRoomIds: new Set(nextAllocations.map((a) => a.room_id).filter(Boolean)),
        unassignedGuests: nextUnassigned,
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || 'Unable to load rooms. Check your connection and press Sync.',
      })
      return null
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const activeRole = context?.activeRoleKeys?.[0]
  useEffect(() => {
    if (!authLoading && can('hospitality.view') && activeWeddingId) {
      void loadRoomsData()
    }
  }, [authLoading, can, activeWeddingId, activeRole])

  // Map allocations by room_id for fast lookup
  const allocationByRoomId = useMemo(() => {
    const map = new Map<string, RoomAllocation>()
    for (const alloc of allocations) {
      if (alloc.room_id) {
        map.set(alloc.room_id, alloc)
      }
    }
    return map
  }, [allocations])

  // Flattened rooms list with attached allocation
  const allRoomsWithStatus = useMemo(() => {
    const list: Array<{
      room: VenueRoom
      venue: Venue
      allocation?: RoomAllocation
      isOccupied: boolean
    }> = []

    for (const v of venues) {
      for (const r of v.rooms || []) {
        const alloc = allocationByRoomId.get(r.id)
        list.push({
          room: r,
          venue: v,
          allocation: alloc,
          isOccupied: !!alloc,
        })
      }
    }
    return list
  }, [venues, allocationByRoomId])

  // Cascading location filters, built from the premises booked for this wedding.
  const venueCountry = (v: Venue) => v.country || 'IN'
  const countryChoices = useMemo(
    () => Array.from(new Set(venues.map(venueCountry))).sort(),
    [venues]
  )
  const venuesInCountry = venues.filter((v) => filterCountry === 'all' || venueCountry(v) === filterCountry)
  const stateChoices = Array.from(new Set(venuesInCountry.map((v) => v.state).filter(Boolean) as string[])).sort()
  const venuesInState = venuesInCountry.filter((v) => filterState === 'all' || v.state === filterState)
  const cityChoices = Array.from(new Set(venuesInState.map((v) => v.city).filter(Boolean) as string[])).sort()
  const venuesInCity = venuesInState.filter((v) => filterCity === 'all' || v.city === filterCity)
  const typeChoices = Array.from(new Set(venuesInCity.map((v) => v.venue_type).filter(Boolean) as string[])).sort()
  const venuesInScope = venuesInCity.filter((v) => filterType === 'all' || v.venue_type === filterType)
  const scopeIds = new Set(venuesInScope.map((v) => v.id))

  // Filtered rooms
  const filteredRooms = allRoomsWithStatus.filter((item) => {
    if (!scopeIds.has(item.venue.id)) return false
    if (selectedVenueId !== 'all' && item.venue.id !== selectedVenueId) return false
    if (statusFilter === 'occupied' && !item.isOccupied) return false
    if (statusFilter === 'vacant' && item.isOccupied) return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const matchesRoom = item.room.room_number.toLowerCase().includes(q)
      const matchesType = (item.room.room_type || '').toLowerCase().includes(q)
      const matchesBuilding = (item.room.building || item.room.floor || '').toLowerCase().includes(q)
      const matchesGuest = (item.allocation?.guest_name || '').toLowerCase().includes(q)
      const matchesPhone = (item.allocation?.guest_phone || '').toLowerCase().includes(q)
      return matchesRoom || matchesType || matchesBuilding || matchesGuest || matchesPhone
    }
    return true
  })

  // Honest metrics
  const totalRooms = allRoomsWithStatus.length
  const totalOccupied = allRoomsWithStatus.filter((r) => r.isOccupied).length
  const totalVacant = totalRooms - totalOccupied
  const totalUnassigned = unassignedGuests.length

  // Handle Room Assignment
  const handleAssignSubmit = async (replaceExisting = false) => {
    if (!selectedRoomForAssign || !selectedGuestId) return
    setBusyAction('assign')
    setFeedback(null)

    try {
      try {
        await backendClient.admin.assignRoom(activeWeddingId, {
          room_id: selectedRoomForAssign.room.id,
          guest_id: selectedGuestId,
          replace_existing: replaceExisting,
        })
      } catch (err: any) {
        if (err.status === 409) {
          setConflictPrompt({
            message: err.detail || 'This room is already occupied.',
            roomId: selectedRoomForAssign.room.id,
            guestId: selectedGuestId,
          })
          return
        }
        throw err
      }

      setFeedback({
        type: 'success',
        message: `Room ${selectedRoomForAssign.room.room_number} successfully allocated.`,
      })
      setAssignModalOpen(false)
      setSelectedRoomForAssign(null)
      setSelectedGuestId('')
      setConflictPrompt(null)
      await loadRoomsData(true)
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || 'Failed to assign room.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  // Handle Vacate Room
  const handleVacateRoom = async (roomId: string, roomNumber?: string, allocationId?: string) => {
    if (!confirm(`Are you sure you want to vacate Room ${roomNumber || ''}? The allocated guest will be moved back to the unassigned pool.`)) {
      return
    }

    setBusyAction(`vacate-${roomId}`)
    setFeedback(null)

    try {
      await backendClient.admin.vacateRoom(activeWeddingId, {
        room_id: roomId,
        allocation_id: allocationId,
      })

      setFeedback({
        type: 'success',
        message: `Room ${roomNumber || ''} has been vacated and guest returned to unassigned pool.`,
      })
      await loadRoomsData(true)
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || 'Failed to vacate room.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  // Handle WhatsApp Room Alert Trigger
  const handleSendRoomAlert = async (guestId: string, guestName: string) => {
    setBusyAction(`alert-${guestId}`)
    setFeedback(null)

    try {
      await backendClient.admin.triggerRoomAlert(activeWeddingId, guestId)
      setFeedback({
        type: 'success',
        message: `WhatsApp hotel confirmation & room key details dispatched to ${guestName}.`,
      })
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || `Failed to send WhatsApp alert to ${guestName}.`,
      })
    } finally {
      setBusyAction(null)
    }
  }

  // Handle Hotel Create / Update
  const handleHotelSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusyAction('hotel')
    setFeedback(null)
    try {
      if (editingHotel) {
        await backendClient.admin.updateHotel(activeWeddingId, editingHotel.id, hotelPayload() as any)
        setFeedback({ type: 'success', message: `Hotel "${hotelForm.name}" updated successfully.` })
      } else {
        await backendClient.admin.createHotel(activeWeddingId, hotelPayload() as any)
        setFeedback({ type: 'success', message: `Hotel "${hotelForm.name}" added to wedding master.` })
      }
      setAddHotelModalOpen(false)
      setEditingHotel(null)
      await loadRoomsData(true)
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.detail || err.message || 'Failed to save hotel.' })
    } finally {
      setBusyAction(null)
    }
  }

  // Handle Room Create / Update
  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusyAction('room')
    setFeedback(null)
    try {
      if (editingRoom) {
        await backendClient.admin.updateRoom(activeWeddingId, editingRoom.id, {
          room_number: roomForm.room_number,
          floor: roomForm.floor,
          building: roomForm.building,
          room_type: roomForm.room_type,
          max_occupancy: Number(roomForm.max_occupancy) || 2,
          is_accessible: roomForm.is_accessible,
        })
        setFeedback({ type: 'success', message: `Room ${roomForm.room_number} updated successfully.` })
      } else {
        const venueId = roomForm.venue_id || venues[0]?.id
        if (!venueId) throw new Error('Please select a hotel venue')
        await backendClient.admin.createRoom(activeWeddingId, venueId, {
          room_number: roomForm.room_number,
          floor: roomForm.floor,
          building: roomForm.building,
          room_type: roomForm.room_type,
          max_occupancy: Number(roomForm.max_occupancy) || 2,
          is_accessible: roomForm.is_accessible,
        })
        setFeedback({ type: 'success', message: `Room ${roomForm.room_number} created successfully.` })
      }
      setAddRoomModalOpen(false)
      setEditingRoom(null)
      await loadRoomsData(true)
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.detail || err.message || 'Failed to save room.' })
    } finally {
      setBusyAction(null)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('hospitality.view')) return <ForbiddenPanel permission="hospitality.view" />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Hospitality &amp; Rooms Desk</h1>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
              Live Room Master
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#7D7992]">
            Hotel room inventory, guest check-ins, automated keys &amp; WhatsApp hospitality alerts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => void loadRoomsData(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3 py-2 text-xs font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2] hover:text-[#281327] disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingHotel(null)
              setHotelForm(emptyHotelForm)
              setAddHotelModalOpen(true)
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2 text-xs font-semibold text-[#5E3D5C] transition-colors hover:border-[#D97387]/40 hover:bg-[#FFF2F0]"
          >
            <Building2 size={13} className="text-[#D97387]" />
            <span>Add Hotel</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingRoom(null)
              setRoomForm({
                venue_id: venues[0]?.id || '',
                room_number: '',
                floor: '1st Floor',
                room_type: 'Deluxe Palace Suite',
                building: 'Main Wing',
                max_occupancy: 2,
                is_accessible: false,
              })
              setAddRoomModalOpen(true)
            }}
            className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2 text-xs font-semibold text-[#5E3D5C] transition-colors hover:border-[#D97387]/40 hover:bg-[#FFF2F0]"
          >
            <BedDouble size={13} className="text-[#D97387]" />
            <span>Add Room</span>
          </button>

          <button
            type="button"
            onClick={() => setAllotOpen(true)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#281327] px-4 py-2 text-xs font-semibold text-white shadow-md transition-colors hover:bg-[#3a1d39]"
          >
            <KeyRound size={13} />
            <span>Room Allotment</span>
          </button>

          {(can('hospitality.assign') || can('rooms.assign') || can('hospitality.manage')) && (
            <PermissionButton
              onClick={() => {
                setSelectedRoomForAssign(null)
                setSelectedGuestId('')
                setAssignModalOpen(true)
              }}
            >
              <span className="flex items-center gap-1.5">
                <Plus size={13} /> Allocate Room
              </span>
            </PermissionButton>
          )}
        </div>
      </div>

      {/* Feedback Alert Toast */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800'
              : 'border-red-500/30 bg-red-50 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={16} className="shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="opacity-60 hover:opacity-100">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Wedding timeline — the hospitality desk plans check-ins around it */}
      {can('showflow.view') && (
        <details className="group rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-xs" open>
          <summary className="flex min-h-[40px] cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#281327]">
            <span className="flex items-center gap-2">
              <CalendarClock size={16} className="text-[#D97387]" /> Wedding timeline
            </span>
            <span className="text-xs font-medium text-[#7D7992] group-open:hidden">Show</span>
            <span className="hidden text-xs font-medium text-[#7D7992] group-open:inline">Hide</span>
          </summary>
          <div className="mt-3">
            <TimelinePanel weddingId={activeWeddingId} compact />
          </div>
        </details>
      )}

      {/* Honest Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total Rooms" value={totalRooms} sub="across all venues" />
        <StatCard label="Occupied / Booked" value={totalOccupied} sub="checked in / allocated" />
        <StatCard label="Ready / Vacant" value={totalVacant} sub="available for guests" />
        <StatCard
          label="Unassigned Guests"
          value={totalUnassigned}
          sub={totalUnassigned > 0 ? 'awaiting room' : 'all accommodated'}
        />
      </div>

      {/* Unassigned Guests Attention Bar (if any) */}
      {totalUnassigned > 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-50/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users size={16} className="text-amber-700" />
              <p className="text-sm font-medium text-amber-900">
                {totalUnassigned} guest {totalUnassigned === 1 ? 'party requires' : 'parties require'} room allocation
              </p>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {unassignedGuests.slice(0, 5).map((g) => (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedGuestId(g.id)
                    setAssignModalOpen(true)
                  }}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/30 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-100"
                >
                  <UserPlus size={11} />
                  <span>{g.full_name}</span>
                  <span className="text-amber-700/70">({g.pax} pax)</span>
                </button>
              ))}
              {totalUnassigned > 5 && (
                <span className="text-xs font-medium text-amber-800">+{totalUnassigned - 5} more</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filters & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E0E2] bg-white p-3 shadow-sm">
        <div className="flex min-w-[240px] flex-1 items-center gap-2">
          <Search size={15} className="text-[#7D7992]" />
          <input
            type="text"
            placeholder="Search by room #, wing, guest name, or phone…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-[#7D7992] hover:text-[#281327]">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {countryChoices.length > 1 && (
            <select
              aria-label="Filter by country"
              value={filterCountry}
              onChange={(e) => {
                setFilterCountry(e.target.value)
                setFilterState('all')
                setFilterCity('all')
                setFilterType('all')
                setSelectedVenueId('all')
              }}
              className="min-h-[40px] rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 py-1.5 text-xs font-medium text-[#281327] focus:border-[#D97387] focus:outline-none"
            >
              <option value="all">All countries</option>
              {countryChoices.map((c) => (
                <option key={c} value={c}>{countryName(c)}</option>
              ))}
            </select>
          )}
          {stateChoices.length > 1 && (
            <select
              aria-label="Filter by state"
              value={filterState}
              onChange={(e) => {
                setFilterState(e.target.value)
                setFilterCity('all')
                setFilterType('all')
                setSelectedVenueId('all')
              }}
              className="min-h-[40px] rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 py-1.5 text-xs font-medium text-[#281327] focus:border-[#D97387] focus:outline-none"
            >
              <option value="all">All states</option>
              {stateChoices.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          )}
          {cityChoices.length > 1 && (
            <select
              aria-label="Filter by city"
              value={filterCity}
              onChange={(e) => {
                setFilterCity(e.target.value)
                setFilterType('all')
                setSelectedVenueId('all')
              }}
              className="min-h-[40px] rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 py-1.5 text-xs font-medium text-[#281327] focus:border-[#D97387] focus:outline-none"
            >
              <option value="all">All cities</option>
              {cityChoices.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
          {typeChoices.length > 1 && (
            <select
              aria-label="Filter by type of premises"
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value)
                setSelectedVenueId('all')
              }}
              className="min-h-[40px] rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 py-1.5 text-xs font-medium text-[#281327] focus:border-[#D97387] focus:outline-none"
            >
              <option value="all">All premises types</option>
              {typeChoices.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          )}
          {venuesInScope.length > 1 && (
            <select
              aria-label="Filter by premises"
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className="min-h-[40px] rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 py-1.5 text-xs font-medium text-[#281327] focus:border-[#D97387] focus:outline-none"
            >
              <option value="all">All premises ({venuesInScope.length})</option>
              {venuesInScope.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          )}

          <div className="flex rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] p-0.5">
            {(['all', 'occupied', 'vacant'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                  statusFilter === filter ? 'bg-white text-[#D97387] shadow-xs' : 'text-[#7D7992] hover:text-[#281327]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Room Grid Content */}
      {loading ? (
        <RbacLoading />
      ) : filteredRooms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-12 text-center">
          <BedDouble size={28} className="mx-auto text-[#D97387]" />
          <h3 className="mt-3 text-base font-semibold text-[#281327]">No rooms found</h3>
          <p className="mt-1 text-sm text-[#7D7992]">
            {searchQuery ? 'Try adjusting your search filters.' : 'No rooms configured for this event venue.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {venues.map((venue) => {
            const venueRooms = filteredRooms.filter((r) => r.venue.id === venue.id)
            if (venueRooms.length === 0) return null

            // Group by Wing / Floor / Block
            const blocks = Array.from(new Set(venueRooms.map((r) => r.room.building || r.room.floor || 'Main Wing')))

            return (
              <div key={venue.id} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E0E2] bg-white p-4 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2F0] text-[#D97387]">
                      <Hotel size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-semibold tracking-tight text-[#281327]">{venue.name}</h2>
                        {venue.city && (
                          <span className="rounded-full bg-[#FFF9F9] border border-[#E5E0E2] px-2.5 py-0.5 text-xs font-medium text-[#7D7992]">
                            {[venue.city, venue.state, countryName(venue.country || 'IN')].filter(Boolean).join(', ')}
                          </span>
                        )}
                        {venue.venue_type && (
                          <span className="rounded-full bg-[#FFF2F0] border border-[#D97387]/20 px-2.5 py-0.5 text-xs font-medium text-[#5E3D5C]">
                            {venue.venue_type}
                          </span>
                        )}
                      </div>
                      {venue.stay && (venue.stay.check_in_date || venue.stay.rooms_blocked != null || venue.stay.room_rate != null) && (
                        <p className="mt-0.5 text-xs text-[#5E3D5C]">
                          {[
                            venue.stay.check_in_date &&
                              `Check-in ${venue.stay.check_in_date}${venue.stay.check_in_time ? ` ${venue.stay.check_in_time.slice(0, 5)}` : ''}`,
                            venue.stay.check_out_date &&
                              `out ${venue.stay.check_out_date}${venue.stay.check_out_time ? ` ${venue.stay.check_out_time.slice(0, 5)}` : ''}`,
                            venue.stay.rooms_blocked != null && `${venue.stay.rooms_blocked} rooms blocked`,
                            venue.stay.room_rate != null && `₹${Math.round(venue.stay.room_rate).toLocaleString('en-IN')}/night`,
                            venue.star_rating && `${venue.star_rating}★`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-[#7D7992]">
                        {venueRooms.length} Rooms configured · {venueRooms.filter((r) => r.isOccupied).length} Occupied · {venueRooms.filter((r) => !r.isOccupied).length} Ready
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingHotel(venue)
                        setHotelForm({
                          name: venue.name,
                          venue_type: venue.venue_type || 'Hotel',
                          country: venue.country || 'IN',
                          state: venue.state || '',
                          city: venue.city || '',
                          address: venue.address || '',
                          contact_name: venue.contact_name || '',
                          contact_phone: venue.contact_phone || '',
                          total_rooms: venue.total_rooms || 25,
                          contact_designation: venue.contact_designation || '',
                          contact_email: venue.contact_email || '',
                          star_rating: venue.star_rating == null ? '' : String(venue.star_rating),
                          google_maps_url: venue.google_maps_url || '',
                          distance_from_airport_km: venue.distance_from_airport_km == null ? '' : String(venue.distance_from_airport_km),
                          distance_from_station_km: venue.distance_from_station_km == null ? '' : String(venue.distance_from_station_km),
                          notes: venue.notes || '',
                          check_in_date: venue.stay?.check_in_date || '',
                          check_out_date: venue.stay?.check_out_date || '',
                          check_in_time: (venue.stay?.check_in_time || '').slice(0, 5),
                          check_out_time: (venue.stay?.check_out_time || '').slice(0, 5),
                          rooms_blocked: venue.stay?.rooms_blocked == null ? '' : String(venue.stay.rooms_blocked),
                          room_rate: venue.stay?.room_rate == null ? '' : String(venue.stay.room_rate),
                          inclusions: venue.stay?.inclusions || '',
                          cancellation_policy: venue.stay?.cancellation_policy || '',
                        })
                        setAddHotelModalOpen(true)
                      }}
                      className="flex items-center gap-1 rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 py-1.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2]"
                    >
                      <Edit3 size={12} /> Edit Hotel
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoom(null)
                        setRoomForm({
                          venue_id: venue.id,
                          room_number: '',
                          floor: '1st Floor',
                          room_type: 'Deluxe Suite',
                          building: 'Main Wing',
                          max_occupancy: 2,
                          is_accessible: false,
                        })
                        setAddRoomModalOpen(true)
                      }}
                      className="flex items-center gap-1 rounded-xl border border-[#D97387]/30 bg-[#FFF2F0] px-3 py-1.5 text-xs font-semibold text-[#D97387] hover:bg-[#D97387] hover:text-white"
                    >
                      <Plus size={12} /> Add Room
                    </button>
                  </div>
                </div>

                {blocks.map((block) => {
                  const blockRooms = venueRooms.filter(
                    (r) => (r.room.building || r.room.floor || 'Main Wing') === block
                  )

                  return (
                    <div key={block} className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-xs">
                      <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
                        <div className="flex items-center gap-2">
                          <Building2 size={14} className="text-[#5E3D5C]" />
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E3D5C]">{block}</h3>
                        </div>
                        <span className="text-[11px] font-medium text-[#7D7992]">
                          {blockRooms.filter((r) => r.isOccupied).length} / {blockRooms.length} Occupied
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {blockRooms.map(({ room, venue, allocation, isOccupied }) => (
                          <div
                            key={room.id}
                            className={`group relative rounded-xl border p-4 transition-all duration-200 ${
                              isOccupied
                                ? 'border-[#E5E0E2] bg-[#FFFDFD] shadow-xs hover:border-[#D97387]/40'
                                : 'border-dashed border-[#E5E0E2] bg-[#FFF9F9] hover:border-[#D97387]/40 hover:bg-[#FFF2F0]/30'
                            }`}
                          >
                            {/* Room Header */}
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-base font-bold text-[#281327]">
                                  {room.room_number}
                                </span>
                                {room.room_type && (
                                  <p className="text-[11px] text-[#7D7992]">{room.room_type}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingRoom(room)
                                    setRoomForm({
                                      venue_id: room.venue_id,
                                      room_number: room.room_number,
                                      floor: room.floor || '1st Floor',
                                      room_type: room.room_type || 'Deluxe Suite',
                                      building: room.building || room.floor || 'Main Wing',
                                      max_occupancy: room.max_occupancy || 2,
                                      is_accessible: room.is_accessible || false,
                                    })
                                    setAddRoomModalOpen(true)
                                  }}
                                  title="Edit room specifications"
                                  className="rounded p-1 text-[#7D7992] hover:bg-[#FFF2F0] hover:text-[#D97387]"
                                >
                                  <Edit3 size={12} />
                                </button>
                                <StatusPill status={isOccupied ? 'OCCUPIED' : 'READY'} />
                              </div>
                            </div>

                            {/* Guest Details or Vacant State */}
                            <div className="mt-3.5 min-h-[58px]">
                              {isOccupied && allocation ? (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <UserRound size={12} className="text-[#5E3D5C]" />
                                    <p className="truncate text-xs font-medium text-[#281327]">
                                      {allocation.guest_name}
                                    </p>
                                    {allocation.is_vip && (
                                      <span className="rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-800">
                                        VIP
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-2 text-[11px] text-[#7D7992]">
                                    <span>{allocation.guest_pax || allocation.occupancy || 1} Pax</span>
                                    {allocation.guest_phone && (
                                      <>
                                        <span>·</span>
                                        <span className="font-mono">{allocation.guest_phone}</span>
                                      </>
                                    )}
                                  </div>

                                  {(allocation.check_in_date || allocation.check_out_date) && (
                                    <p className="text-[10px] text-[#7D7992]">
                                      Stay: {allocation.check_in_date || 'Arrival'} →{' '}
                                      {allocation.check_out_date || 'Departure'}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div className="flex h-full flex-col justify-center">
                                  <p className="text-xs text-[#7D7992]">Vacant &amp; ready</p>
                                  <p className="text-[10px] text-[#7D7992]/80">Max {room.max_occupancy} guests</p>
                                </div>
                              )}
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-3 flex items-center justify-between border-t border-[#E5E0E2] pt-2.5">
                              {isOccupied && allocation?.guest_id ? (
                                <>
                                  <button
                                    onClick={() =>
                                      handleSendRoomAlert(allocation.guest_id!, allocation.guest_name || 'Guest')
                                    }
                                    disabled={busyAction === `alert-${allocation.guest_id}`}
                                    className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 transition-colors hover:text-emerald-800 disabled:opacity-50"
                                    title="Send WhatsApp confirmation & key details"
                                  >
                                    <Send size={11} className={busyAction === `alert-${allocation.guest_id}` ? 'animate-spin' : ''} />
                                    <span>WhatsApp Key</span>
                                  </button>

                                  <button
                                    onClick={() => handleVacateRoom(room.id, room.room_number, allocation?.id)}
                                    disabled={busyAction === `vacate-${room.id}`}
                                    className="flex items-center gap-1 text-[11px] font-medium text-rose-700 transition-colors hover:text-rose-800 disabled:opacity-50"
                                    title="Vacate room"
                                  >
                                    <LogOut size={11} className={busyAction === `vacate-${room.id}` ? 'animate-spin' : ''} />
                                    <span>Vacate</span>
                                  </button>
                                </>
                              ) : (
                                (can('hospitality.assign') || can('rooms.assign') || can('hospitality.manage')) && (
                                  <button
                                    onClick={() => {
                                      setSelectedRoomForAssign({ room, venue })
                                      setSelectedGuestId('')
                                      setAssignModalOpen(true)
                                    }}
                                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D97387]/30 bg-[#FFF2F0] py-1 text-xs font-semibold text-[#D97387] transition-colors hover:bg-[#D97387] hover:text-white"
                                  >
                                    <UserPlus size={11} />
                                    <span>Allocate Guest</span>
                                  </button>
                                )
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}

      {allotOpen && (
        <RoomAllotmentWizard
          weddingId={activeWeddingId}
          defaultCity={context?.activeWedding?.city}
          snapshot={{
            venues,
            occupiedRoomIds: new Set(allocations.map((a) => a.room_id).filter(Boolean)),
            unassignedGuests,
          }}
          reload={() => loadRoomsData(true)}
          onClose={() => setAllotOpen(false)}
          onDone={(summary, venueId) => {
            setAllotOpen(false)
            setFeedback({ type: 'success', message: summary })
            if (venueId) {
              setFilterCountry('all')
              setFilterState('all')
              setFilterCity('all')
              setFilterType('all')
              setSelectedVenueId(venueId)
            }
          }}
        />
      )}

      {/* Assign Room Modal */}
      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              setAssignModalOpen(false)
              setConflictPrompt(null)
            }}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-lg space-y-5 rounded-2xl sv-modal-card">
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#281327]">Allocate Room</h3>
                <p className="text-xs text-[#7D7992]">Assign an arriving wedding party to a hotel room</p>
              </div>
              <button
                onClick={() => {
                  setAssignModalOpen(false)
                  setConflictPrompt(null)
                }}
                className="text-[#7D7992] hover:text-[#281327]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Conflict Resolution Prompt */}
            {conflictPrompt ? (
              <div className="space-y-4 rounded-xl border border-amber-500/30 bg-amber-50 p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-amber-900">Room Reassignment Conflict</p>
                    <p className="text-xs leading-relaxed text-amber-800">{conflictPrompt.message}</p>
                    <p className="text-xs text-amber-700">
                      Would you like to re-allocate this room and return the previous occupant to the unassigned queue?
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setConflictPrompt(null)}
                    className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3.5 py-1.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleAssignSubmit(true)}
                    disabled={busyAction === 'assign'}
                    className="rounded-xl bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    {busyAction === 'assign' ? 'Reassigning…' : 'Yes, Reassign Room'}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void handleAssignSubmit(false)
                }}
                className="space-y-4"
              >
                {/* Selected Room Details */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#5E3D5C]">Target Room</label>
                  {selectedRoomForAssign ? (
                    <div className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] p-3">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#281327]">
                          Room {selectedRoomForAssign.room.room_number}{' '}
                          <span className="text-xs font-normal text-[#7D7992]">
                            ({selectedRoomForAssign.room.room_type || 'Standard'})
                          </span>
                        </p>
                        <p className="text-xs text-[#7D7992]">{selectedRoomForAssign.venue.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRoomForAssign(null)}
                        className="text-xs font-medium text-[#D97387] hover:underline"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <select
                      required
                      value=""
                      onChange={(e) => {
                        const targetRoom = allRoomsWithStatus.find((r) => r.room.id === e.target.value)
                        if (targetRoom) {
                          setSelectedRoomForAssign({ room: targetRoom.room, venue: targetRoom.venue })
                        }
                      }}
                      className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                    >
                      <option value="">Select a room…</option>
                      {allRoomsWithStatus.map((r) => (
                        <option key={r.room.id} value={r.room.id}>
                          Room {r.room.room_number} · {r.venue.name} ({r.room.room_type || 'Standard'}){' '}
                          {r.isOccupied ? `[Occupied by ${r.allocation?.guest_name}]` : '[Available]'}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Guest Selection */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#5E3D5C]">Guest Party</label>
                    <span className="text-[11px] text-[#7D7992]">{unassignedGuests.length} unassigned</span>
                  </div>
                  <select
                    required
                    value={selectedGuestId}
                    onChange={(e) => setSelectedGuestId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  >
                    <option value="">Select unassigned guest party…</option>
                    {unassignedGuests.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.full_name} ({g.pax} pax) · {g.phone} {g.is_vip ? '★ VIP' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setAssignModalOpen(false)}
                    className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busyAction === 'assign' || !selectedGuestId || !selectedRoomForAssign}
                    className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
                  >
                    {busyAction === 'assign' ? 'Assigning…' : 'Confirm Allocation'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Hotel Modal */}
      {addHotelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              setAddHotelModalOpen(false)
              setEditingHotel(null)
            }}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleHotelSubmit}
            className="relative max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl sv-modal-card p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <div>
                <h3 className="text-base font-semibold text-[#281327]">
                  {editingHotel ? 'Edit Hotel Details' : 'Add Hotel / Palace Property'}
                </h3>
                <p className="text-xs text-[#7D7992]">
                  Manage hotel properties, palace wings, and room blocks for this celebration
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAddHotelModalOpen(false)
                  setEditingHotel(null)
                }}
                className="text-[#7D7992] hover:text-[#281327]"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label htmlFor="hotel-name" className="text-xs font-semibold text-[#5E3D5C]">Hotel / Venue Name *</label>
              <input
                required
                id="hotel-name"
                value={hotelForm.name}
                onChange={(e) => setHotelForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Taj Jai Mahal Palace, Rambagh Palace"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="hotel-type" className="text-xs font-semibold text-[#5E3D5C]">Type of premises</label>
                <select
                  id="hotel-type"
                  value={hotelForm.venue_type}
                  onChange={(e) => setHotelForm((p) => ({ ...p, venue_type: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                >
                  {Array.from(new Set([...PREMISES_TYPES, hotelForm.venue_type].filter(Boolean))).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hotel-country" className="text-xs font-semibold text-[#5E3D5C]">Country *</label>
                <select
                  id="hotel-country"
                  value={hotelForm.country}
                  onChange={(e) => setHotelForm((p) => ({ ...p, country: e.target.value, state: '', city: '' }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                >
                  {countryOptions().map((c) => (
                    <option key={c.code} value={c.code}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="hotel-state" className="text-xs font-semibold text-[#5E3D5C]">State / Region</label>
                <input
                  id="hotel-state"
                  list="hotel-state-list"
                  value={hotelForm.state}
                  onChange={(e) => setHotelForm((p) => ({ ...p, state: e.target.value }))}
                  placeholder="e.g. Rajasthan"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
                <datalist id="hotel-state-list">
                  {regionsFor(hotelForm.country).map((reg) => (
                    <option key={reg.name} value={reg.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="hotel-city" className="text-xs font-semibold text-[#5E3D5C]">City *</label>
                <input
                  id="hotel-city"
                  required
                  list="hotel-city-list"
                  value={hotelForm.city}
                  onChange={(e) => setHotelForm((p) => ({ ...p, city: e.target.value }))}
                  placeholder="e.g. Jaipur"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
                <datalist id="hotel-city-list">
                  {citiesFor(hotelForm.country, hotelForm.state).map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label htmlFor="hotel-address" className="text-xs font-semibold text-[#5E3D5C]">Full Address</label>
              <input
                id="hotel-address"
                value={hotelForm.address}
                onChange={(e) => setHotelForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="e.g. Jacob Road, Civil Lines, Jaipur"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="hotel-contact" className="text-xs font-semibold text-[#5E3D5C]">Hospitality Lead / Manager</label>
                <input
                  id="hotel-contact"
                value={hotelForm.contact_name}
                  onChange={(e) => setHotelForm((p) => ({ ...p, contact_name: e.target.value }))}
                  placeholder="e.g. Vikramaditya Rathore"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="hotel-phone" className="text-xs font-semibold text-[#5E3D5C]">Desk Phone</label>
                <input
                  id="hotel-phone"
                value={hotelForm.contact_phone}
                  onChange={(e) => setHotelForm((p) => ({ ...p, contact_phone: e.target.value }))}
                  placeholder="+91 141 660 1111"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="hotel-capacity" className="text-xs font-semibold text-[#5E3D5C]">Total Room Capacity</label>
              <input
                type="number"
                min="1"
                max="1000"
                id="hotel-capacity"
                value={hotelForm.total_rooms}
                onChange={(e) => setHotelForm((p) => ({ ...p, total_rooms: parseInt(e.target.value, 10) || 10 }))}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none"
              />
            </div>

            <fieldset className="space-y-3 rounded-xl border border-[#E5E0E2] p-4">
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-[#5E3D5C]">Contact &amp; property</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="hotel-contact_designation" className="text-xs font-semibold text-[#5E3D5C]">Contact designation</label>
                <input
                  id="hotel-contact_designation"
                  type="text"
                  value={hotelForm.contact_designation}
                  onChange={(e) => setHotelForm((p) => ({ ...p, contact_designation: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-contact_email" className="text-xs font-semibold text-[#5E3D5C]">Contact email</label>
                <input
                  id="hotel-contact_email"
                  type="email"
                  value={hotelForm.contact_email}
                  onChange={(e) => setHotelForm((p) => ({ ...p, contact_email: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-star_rating" className="text-xs font-semibold text-[#5E3D5C]">Star rating (1–7)</label>
                <input
                  id="hotel-star_rating"
                  type="number" inputMode="numeric" min={1} max={7}
                  value={hotelForm.star_rating}
                  onChange={(e) => setHotelForm((p) => ({ ...p, star_rating: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-google_maps_url" className="text-xs font-semibold text-[#5E3D5C]">Google Maps link</label>
                <input
                  id="hotel-google_maps_url"
                  type="url"
                  value={hotelForm.google_maps_url}
                  onChange={(e) => setHotelForm((p) => ({ ...p, google_maps_url: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-distance_from_airport_km" className="text-xs font-semibold text-[#5E3D5C]">Distance from airport (km)</label>
                <input
                  id="hotel-distance_from_airport_km"
                  type="number" inputMode="decimal" min={0}
                  value={hotelForm.distance_from_airport_km}
                  onChange={(e) => setHotelForm((p) => ({ ...p, distance_from_airport_km: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-distance_from_station_km" className="text-xs font-semibold text-[#5E3D5C]">Distance from station (km)</label>
                <input
                  id="hotel-distance_from_station_km"
                  type="number" inputMode="decimal" min={0}
                  value={hotelForm.distance_from_station_km}
                  onChange={(e) => setHotelForm((p) => ({ ...p, distance_from_station_km: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              </div>
            </fieldset>

            <fieldset className="space-y-3 rounded-xl border border-[#E5E0E2] p-4">
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-[#5E3D5C]">This wedding&rsquo;s booking</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="hotel-check_in_date" className="text-xs font-semibold text-[#5E3D5C]">Check-in date</label>
                <input
                  id="hotel-check_in_date"
                  type="date"
                  value={hotelForm.check_in_date}
                  onChange={(e) => setHotelForm((p) => ({ ...p, check_in_date: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-check_out_date" className="text-xs font-semibold text-[#5E3D5C]">Check-out date</label>
                <input
                  id="hotel-check_out_date"
                  type="date"
                  value={hotelForm.check_out_date}
                  onChange={(e) => setHotelForm((p) => ({ ...p, check_out_date: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-check_in_time" className="text-xs font-semibold text-[#5E3D5C]">Check-in time</label>
                <input
                  id="hotel-check_in_time"
                  type="time"
                  value={hotelForm.check_in_time}
                  onChange={(e) => setHotelForm((p) => ({ ...p, check_in_time: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-check_out_time" className="text-xs font-semibold text-[#5E3D5C]">Check-out time</label>
                <input
                  id="hotel-check_out_time"
                  type="time"
                  value={hotelForm.check_out_time}
                  onChange={(e) => setHotelForm((p) => ({ ...p, check_out_time: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-rooms_blocked" className="text-xs font-semibold text-[#5E3D5C]">Rooms blocked</label>
                <input
                  id="hotel-rooms_blocked"
                  type="number" inputMode="numeric" min={0}
                  value={hotelForm.rooms_blocked}
                  onChange={(e) => setHotelForm((p) => ({ ...p, rooms_blocked: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-room_rate" className="text-xs font-semibold text-[#5E3D5C]">Room rate per night (₹)</label>
                <input
                  id="hotel-room_rate"
                  type="number" inputMode="decimal" min={0}
                  value={hotelForm.room_rate}
                  onChange={(e) => setHotelForm((p) => ({ ...p, room_rate: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              </div>
              <div>
                <label htmlFor="hotel-inclusions" className="text-xs font-semibold text-[#5E3D5C]">Inclusions (breakfast, transfers…)</label>
                <input
                  id="hotel-inclusions"
                  type="text"
                  value={hotelForm.inclusions}
                  onChange={(e) => setHotelForm((p) => ({ ...p, inclusions: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-cancellation_policy" className="text-xs font-semibold text-[#5E3D5C]">Cancellation policy</label>
                <input
                  id="hotel-cancellation_policy"
                  type="text"
                  value={hotelForm.cancellation_policy}
                  onChange={(e) => setHotelForm((p) => ({ ...p, cancellation_policy: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="hotel-notes" className="text-xs font-semibold text-[#5E3D5C]">Notes</label>
                <input
                  id="hotel-notes"
                  type="text"
                  value={hotelForm.notes}
                  onChange={(e) => setHotelForm((p) => ({ ...p, notes: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </fieldset>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAddHotelModalOpen(false)
                  setEditingHotel(null)
                }}
                className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-medium text-[#5E3D5C] hover:bg-[#FCE5E2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'hotel'}
                className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busyAction === 'hotel' ? 'Saving…' : editingHotel ? 'Update Hotel' : 'Add Hotel'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {addRoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              setAddRoomModalOpen(false)
              setEditingRoom(null)
            }}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleRoomSubmit}
            className="relative w-full max-w-lg space-y-4 rounded-2xl sv-modal-card p-6"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <div>
                <h3 className="text-base font-semibold text-[#281327]">
                  {editingRoom ? `Edit Room ${editingRoom.room_number}` : 'Add New Room'}
                </h3>
                <p className="text-xs text-[#7D7992]">
                  Configure floor, room wing, category, and max occupancy
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAddRoomModalOpen(false)
                  setEditingRoom(null)
                }}
                className="text-[#7D7992] hover:text-[#281327]"
              >
                <X size={16} />
              </button>
            </div>

            {!editingRoom && (
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Hotel / Palace Property *</label>
                <select
                  required
                  value={roomForm.venue_id}
                  onChange={(e) => setRoomForm((p) => ({ ...p, venue_id: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none"
                >
                  <option value="">Select hotel…</option>
                  {venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}{v.city ? ` (${v.city})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Room Number / Code *</label>
                <input
                  required
                  value={roomForm.room_number}
                  onChange={(e) => setRoomForm((p) => ({ ...p, room_number: e.target.value }))}
                  placeholder="e.g. 101, 204, Suite 305"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm font-mono text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Floor *</label>
                <input
                  required
                  value={roomForm.floor}
                  onChange={(e) => setRoomForm((p) => ({ ...p, floor: e.target.value }))}
                  placeholder="e.g. Ground Floor, 1st Floor, 2nd Floor"
                  list="floors-list"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
                <datalist id="floors-list">
                  <option value="Ground Floor" />
                  <option value="1st Floor" />
                  <option value="2nd Floor" />
                  <option value="3rd Floor" />
                  <option value="Royal Wing" />
                  <option value="Poolside Wing" />
                  <option value="Heritage Courtyard" />
                </datalist>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Room Category / Type</label>
                <input
                  value={roomForm.room_type}
                  onChange={(e) => setRoomForm((p) => ({ ...p, room_type: e.target.value }))}
                  placeholder="e.g. Deluxe Suite"
                  list="room-types-list"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
                <datalist id="room-types-list">
                  <option value="Deluxe Palace Suite" />
                  <option value="Royal Heritage King" />
                  <option value="Luxury Garden Villa" />
                  <option value="Standard Double Room" />
                  <option value="Presidential Maharaja Suite" />
                </datalist>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Building / Palace Wing</label>
                <input
                  value={roomForm.building}
                  onChange={(e) => setRoomForm((p) => ({ ...p, building: e.target.value }))}
                  placeholder="e.g. Main Palace, East Wing"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="text-xs font-semibold text-[#5E3D5C]">Max Occupancy (Pax)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={roomForm.max_occupancy}
                  onChange={(e) => setRoomForm((p) => ({ ...p, max_occupancy: parseInt(e.target.value, 10) || 2 }))}
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none"
                />
              </div>

              <div className="pt-5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#281327]">
                  <input
                    type="checkbox"
                    checked={roomForm.is_accessible}
                    onChange={(e) => setRoomForm((p) => ({ ...p, is_accessible: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#D97387]"
                  />
                  <span>Wheelchair Accessible</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAddRoomModalOpen(false)
                  setEditingRoom(null)
                }}
                className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-medium text-[#5E3D5C] hover:bg-[#FCE5E2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'room'}
                className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busyAction === 'room' ? 'Saving…' : editingRoom ? 'Save Room Specs' : 'Create Room'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
