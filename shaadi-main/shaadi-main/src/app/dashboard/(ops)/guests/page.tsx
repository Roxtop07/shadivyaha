'use client'

/**
 * Guest Master — full RBAC and realtime backend integration:
 *  - guest.view gates the page
 *  - Individual WhatsApp RSVP reminder button with honest provider feedback (no faking!)
 *  - Bulk WhatsApp reminder trigger with dispatch counts
 *  - Guest spreadsheet / CSV bulk import
 *  - Room allocation alert trigger
 *  - Live CRUD, status changes, and sensitive Govt ID modal
 */

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  AlertCircle,
  BedDouble,
  Bell,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileDown,
  FileUp,
  Hotel,
  MessageSquareText,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { useApi } from '@/hooks/useApi'
import { DataTable, PermissionButton, StatusPill } from '@/components/dashboard/widgets'
import { backendClient } from '@/lib/api/backendClient'

interface GuestRow {
  id: string
  name: string
  phone: string
  email: string | null
  city: string | null
  category: string
  rsvpStatus: string
  arrivalMode: string | null
  notes: string | null
  room: { block: string; number: string; roomType: string } | null
  _count: { pickups: number }
}

export default function GuestsPage() {
  const { can, context, loading: authLoading } = useAuth()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams?.get('q') || '')

  useEffect(() => {
    const q = searchParams?.get('q')
    if (q !== null && q !== undefined && q !== query) {
      setQuery(q)
    }
  }, [searchParams])
  const [statusFilter, setStatusFilter] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [importCsvText, setImportCsvText] = useState('')
  const [importing, setImporting] = useState(false)
  const [govtPanel, setGovtPanel] = useState<{ guestId: string; name: string } | null>(null)
  const [govtData, setGovtData] = useState<Record<string, string> | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [actionBusyId, setActionBusyId] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [roomModalGuest, setRoomModalGuest] = useState<{ id: string; name: string; currentRoom?: string } | null>(null)
  const [selectedBlock, setSelectedBlock] = useState('')
  const [selectedRoomNumber, setSelectedRoomNumber] = useState('101')
  const [selectedRoomType, setSelectedRoomType] = useState('Deluxe Palace Room')
  const [allocatingRoom, setAllocatingRoom] = useState(false)

  const hasGuestView = can('guest.view')
  const canAssignRooms = can('rooms.assign') || can('hospitality.manage') || can('hospitality.assign')
  const activeWeddingId = context?.activeWeddingId || ''

  const [venues, setVenues] = useState<any[]>([])
  const [allocations, setAllocations] = useState<any[]>([])

  useEffect(() => {
    async function loadHotelInventory() {
      if (!activeWeddingId) return
      try {
        const data = await backendClient.admin.getRooms(activeWeddingId)
        if (data && Array.isArray(data.venues) && data.venues.length > 0) {
          setVenues(data.venues)
          setAllocations(data.allocations || [])
          return
        }
      } catch {
        // ignore
      }
      try {
        const res = await fetch(`/api/hospitality?weddingId=${activeWeddingId}`)
        if (res.ok) {
          const hData = await res.json()
          if (Array.isArray(hData.venues) && hData.venues.length > 0) {
            setVenues(hData.venues)
            setAllocations(hData.allocations || [])
          }
        }
      } catch {
        // ignore
      }
    }
    void loadHotelInventory()
  }, [activeWeddingId])

  const currentVenue = useMemo(() => {
    if (venues.length === 0) return null
    return venues.find((v) => v.name === selectedBlock || v.slug === selectedBlock) || venues[0]
  }, [venues, selectedBlock])

  const venueRooms = useMemo(() => {
    return currentVenue?.rooms || []
  }, [currentVenue])

  const occupiedRoomNumbers = useMemo(() => {
    return new Set(
      allocations
        .filter((a) => !currentVenue || a.event_venue_id === currentVenue.id || a.venue_name === currentVenue.name)
        .map((a) => a.room_number)
    )
  }, [allocations, currentVenue])

  const vacantRooms = useMemo(() => {
    return venueRooms.filter((r: any) => !occupiedRoomNumbers.has(r.room_number))
  }, [venueRooms, occupiedRoomNumbers])

  const url = useMemo(() => {
    if (authLoading || !hasGuestView || !activeWeddingId) return null
    const params = new URLSearchParams({ weddingId: activeWeddingId })
    if (query.trim()) params.set('q', query.trim())
    if (statusFilter) params.set('status', statusFilter)
    return `/api/guests?${params.toString()}`
  }, [authLoading, hasGuestView, activeWeddingId, query, statusFilter])

  const { data, loading, error, reload } = useApi<{ guests: GuestRow[]; count: number }>(url)

  async function createGuest(form: FormData) {
    const name = form.get('name') as string
    const phone = form.get('phone') as string
    const email = form.get('email') as string
    const city = form.get('city') as string
    const category = form.get('category') as string

    const cleanPhone = (raw: string) => {
      const digits = raw.replace(/\D/g, '')
      if (digits.length === 10) return `+91${digits}`
      if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`
      return raw.startsWith('+') ? raw : `+${raw}`
    }

    try {
      const formattedPhone = cleanPhone(phone)
      const res = await fetch('/api/guests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weddingId: activeWeddingId,
          name,
          phone: formattedPhone,
          email,
          city,
          category,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setNotice({ type: 'error', text: json.error ?? 'Create failed' })
        return
      }
      setShowCreate(false)
      setNotice({ type: 'success', text: `Guest "${name}" added to the wedding list.` })
      void reload()
    } catch (err: any) {
      setNotice({ type: 'error', text: err.detail || err.message || 'Failed to create guest' })
    }
  }

  async function handleAllocateRoomSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!roomModalGuest) return
    // Never allot a room in a hotel that was not added for this wedding.
    if (venues.length === 0 || !selectedBlock) {
      setNotice({ type: 'error', text: 'Add a hotel under Hospitality & Rooms before allotting rooms.' })
      return
    }
    setAllocatingRoom(true)
    try {
      const res = await fetch('/api/guests/allocate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestId: roomModalGuest.id,
          block: selectedBlock,
          number: selectedRoomNumber,
          roomType: selectedRoomType,
          weddingId: activeWeddingId,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setNotice({ type: 'error', text: json.error || 'Failed to allocate room' })
        return
      }

      setNotice({
        type: 'success',
        text: `Room "${selectedBlock} ${selectedRoomNumber}" successfully allocated to ${roomModalGuest.name}! WhatsApp room alert ready to dispatch.`,
      })
      setRoomModalGuest(null)
      void reload()
    } catch (err: any) {
      setNotice({ type: 'error', text: err.message || 'Room allocation failed' })
    } finally {
      setAllocatingRoom(false)
    }
  }

  async function updateRsvp(id: string, rsvpStatus: string) {
    try {
      const res = await fetch(`/api/guests/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rsvpStatus }),
      })
      if (res.ok) {
        void reload()
        setNotice({ type: 'success', text: `RSVP updated to ${rsvpStatus}.` })
      } else {
        const err = await res.json().catch(() => ({}))
        setNotice({ type: 'error', text: err.error || 'Update rejected by the server.' })
      }
    } catch {
      setNotice({ type: 'error', text: 'Failed to update RSVP.' })
    }
  }

  async function deleteGuest(id: string, name: string) {
    if (!confirm(`Are you sure you want to remove ${name} from this wedding?`)) return
    try {
      const res = await fetch(`/api/guests/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setNotice({ type: 'success', text: `Guest "${name}" removed. Recorded in audit log.` })
        void reload()
      } else {
        const err = await res.json().catch(() => ({}))
        setNotice({ type: 'error', text: err.error || 'Delete rejected by the server.' })
      }
    } catch {
      setNotice({ type: 'error', text: 'Failed to delete guest.' })
    }
  }

  /** Send single-guest WhatsApp reminder — reports genuine failure if WhatsApp rejects */
  async function handleSendReminder(guestId: string, guestName: string) {
    setActionBusyId(guestId)
    setNotice(null)
    try {
      // Calls FastAPI endpoint: POST /api/v1/admin/events/{event_id}/guests/{guest_id}/remind
      await backendClient.admin.sendGuestReminder(activeWeddingId, guestId)
      setNotice({
        type: 'success',
        text: `WhatsApp reminder dispatched to ${guestName}. Delivery tracked in audit log.`,
      })
    } catch (err: any) {
      // If WhatsApp did not accept the reminder, report honestly as required!
      const errorMsg = err.status === 502 || err.detail?.includes('WhatsApp')
        ? 'WhatsApp did not accept the reminder. Please try again.'
        : err.detail || err.message || 'WhatsApp did not accept the reminder. Please try again.'
      setNotice({ type: 'error', text: errorMsg })
    } finally {
      setActionBusyId(null)
    }
  }

  /** Trigger bulk RSVP reminders to all pending guests */
  async function handleBulkReminders() {
    setBulkBusy(true)
    setNotice(null)
    try {
      const res = await backendClient.admin.triggerBulkRsvpReminders(activeWeddingId)
      setNotice({
        type: 'success',
        text: `Bulk WhatsApp reminders complete: Dispatched ${res.dispatched_count} reminders (${res.failed_count} failed) out of ${res.total_targeted} pending guests.`,
      })
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Failed to dispatch bulk reminders.',
      })
    } finally {
      setBulkBusy(false)
    }
  }

  /** Send room allocation alert over WhatsApp */
  async function handleRoomAlert(guestId: string, guestName: string) {
    setActionBusyId(guestId)
    setNotice(null)
    try {
      await backendClient.admin.triggerRoomAlert(activeWeddingId, guestId)
      setNotice({
        type: 'success',
        text: `Room allocation WhatsApp alert sent to ${guestName}!`,
      })
    } catch (err: any) {
      setNotice({
        type: 'error',
        text: err.detail || err.message || 'Failed to send room alert.',
      })
    } finally {
      setActionBusyId(null)
    }
  }

  /** Bulk import guests from CSV */
  async function handleImportSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!importCsvText.trim()) return

    setImporting(true)
    setNotice(null)

    try {
      // Columns: Name, Phone, Category (optional), City (optional), Party size (optional).
      // Only what is in the file is sent; the backend rejects rows without a
      // phone, so a message can never go to a made-up number.
      const lines = importCsvText.trim().split(/\r?\n/).filter((l) => l.trim())
      const rows = lines
        .map((line) => line.split(',').map((cell) => cell.trim().replace(/^["']|["']$/g, '')))
        .filter((parts, i) => !(i === 0 && /^name$/i.test(parts[0] || '')))
        .map((parts) => {
          const category = (parts[2] || '').toUpperCase()
          const pax = Number.parseInt(parts[4] || '', 10)
          return {
            full_name: parts[0] || '',
            phone: parts[1] || '',
            is_vip: category === 'VIP',
            origin_city: parts[3] || '',
            ...(pax > 0 ? { pax } : {}),
          }
        })

      if (rows.length === 0) {
        setNotice({ type: 'error', text: 'No guest rows found. Use one guest per line: Name, Phone, Category, City, Party size.' })
        return
      }

      const result = await backendClient.admin.importGuests(activeWeddingId, rows)
      const skipped = result.errors?.length ?? 0
      setNotice({
        type: skipped && !result.imported ? 'error' : 'success',
        text:
          `Imported ${result.imported} of ${rows.length} guests.` +
          (skipped ? ` Skipped ${skipped}: ${result.errors.slice(0, 3).join('; ')}${skipped > 3 ? '; …' : ''}` : ''),
      })
      if (result.imported > 0) {
        setShowImport(false)
        setImportCsvText('')
        void reload()
      }
    } catch (err: any) {
      setNotice({ type: 'error', text: `Nothing was imported: ${err.detail || err.message || 'please try again.'}` })
    } finally {
      setImporting(false)
    }
  }

  async function openGovtId(guestId: string, name: string) {
    setGovtPanel({ guestId, name })
    setGovtData(null)
    const res = await fetch(`/api/guests/${guestId}/govt-id`)
    const json = await res.json().catch(() => ({}))
    setGovtData(res.ok ? json : { error: json.error ?? 'Access denied' })
  }

  function exportCsv() {
    if (!data) return
    const header = 'Name,Phone,Email,City,Category,RSVP,Arrival Mode,Room'
    const rows = data.guests.map((g) =>
      [g.name, g.phone, g.email ?? '', g.city ?? '', g.category, g.rsvpStatus, g.arrivalMode ?? '', g.room ? `${g.room.block} ${g.room.number}` : '']
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(',')
    )
    const blob = new Blob([`${header}\n${rows.join('\n')}`], { type: 'text/csv' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `guest-master-${Date.now()}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  if (authLoading) return <RbacLoading />
  if (!can('guest.view')) return <ForbiddenPanel permission="guest.view" />

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-white">Guest Master</h1>
          <p className="mt-0.5 text-sm text-white/40">
            {data ? `${data.count} guests` : 'Loading…'} · WhatsApp communications &amp; RSVP management
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {can('guest.update') && (
            <button
              type="button"
              disabled={bulkBusy}
              onClick={handleBulkReminders}
              className="flex items-center gap-1.5 rounded-full border border-emerald-600 bg-[#064e3b] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-emerald-950/20 transition-all hover:bg-[#065f46] hover:border-emerald-500 active:scale-95 disabled:opacity-50"
            >
              <Send size={13} className="text-emerald-300" />
              <span>{bulkBusy ? 'Dispatching…' : 'Bulk WhatsApp Reminders'}</span>
            </button>
          )}
          {can('guest.create') && (
            <button
              type="button"
              onClick={() => setShowImport(true)}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/10"
            >
              <FileUp size={13} /> Import CSV
            </button>
          )}
          {can('guest.export') && (
            <PermissionButton variant="ghost" onClick={exportCsv}>
              <span className="flex items-center gap-1.5">
                <FileDown size={13} /> Export
              </span>
            </PermissionButton>
          )}
          {can('guest.create') && (
            <PermissionButton onClick={() => setShowCreate(true)}>
              <span className="flex items-center gap-1.5">
                <Plus size={13} /> Add guest
              </span>
            </PermissionButton>
          )}
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/20 bg-rose-500/10 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notice.type === 'success' ? (
              <CheckCircle2 size={16} className="text-emerald-400" />
            ) : (
              <AlertCircle size={16} className="text-rose-400" />
            )}
            <p className="font-medium">{notice.text}</p>
          </div>
          <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>
            <X size={14} className="opacity-60 hover:opacity-100" />
          </button>
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7D7992]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, city…"
            aria-label="Search guests"
            className="h-10 w-64 rounded-xl border border-[#E5E0E2] bg-white pl-9 pr-8 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20 shadow-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7D7992] hover:text-[#281327]"
              title="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
        {['', 'CONFIRMED', 'PENDING', 'DECLINED'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              statusFilter === s
                ? 'bg-gradient-to-r from-[#D97387] to-[#C45A6F] text-white shadow-sm shadow-[#D97387]/30'
                : 'border border-[#E5E0E2] bg-[#FFF9F9] text-[#5E3D5C] hover:bg-[#FCE5E2] hover:text-[#281327]'
            }`}
          >
            {s ? s.charAt(0) + s.slice(1).toLowerCase() : 'All'}
          </button>
        ))}
      </div>

      {/* Main Guest Table */}
      <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-sm">
        {loading ? (
          <div className="h-40 animate-pulse rounded-xl bg-[#FFF2F0]" />
        ) : error ? (
          <p className="text-sm text-[#7D7992]">{error}</p>
        ) : (
          <DataTable
            headers={['Guest', 'Category', 'RSVP', 'Room', 'Arrival', 'Actions']}
            rows={(data?.guests ?? []).map((g) => {
              const isBusy = actionBusyId === g.id
              return [
                <span key="a">
                  <span className="block font-semibold text-[#281327]">{g.name}</span>
                  <span className="block text-xs text-[#7D7992]">{g.phone} · {g.city ?? 'Not specified'}</span>
                </span>,
                <StatusPill key="b" status={g.category} />,
                can('guest.update') ? (
                  <select
                    key="c"
                    value={g.rsvpStatus}
                    onChange={(e) => void updateRsvp(g.id, e.target.value)}
                    aria-label={`RSVP for ${g.name}`}
                    className="rounded-lg border border-[#E5E0E2] bg-[#FFF9F9] px-2 py-1 text-xs font-semibold text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none"
                  >
                    {['CONFIRMED', 'PENDING', 'DECLINED'].map((s) => (
                      <option key={s} value={s} className="bg-white text-[#281327]">
                        {s}
                      </option>
                    ))}
                  </select>
                ) : (
                  <StatusPill key="c" status={g.rsvpStatus} />
                ),
                <div key="d" className="flex items-center gap-1.5">
                  {g.room ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF2F0] px-2.5 py-1 text-xs font-semibold text-[#281327] border border-[#D97387]/30 shadow-2xs">
                      <Hotel size={12} className="text-[#D97387]" />
                      <span>{g.room.block} {g.room.number}</span>
                      {canAssignRooms && (
                        <button
                          type="button"
                          onClick={() => {
                            const defaultVenueName = g.room?.block || venues[0]?.name || ''
                            setRoomModalGuest({ id: g.id, name: g.name, currentRoom: `${g.room?.block} ${g.room?.number}` })
                            setSelectedBlock(defaultVenueName)
                            setSelectedRoomNumber(g.room?.number || '101')
                          }}
                          title="Change Room Allocation"
                          className="ml-1 text-[#7D7992] hover:text-[#D97387] transition-colors"
                        >
                          <Edit3 size={11} />
                        </button>
                      )}
                    </span>
                  ) : canAssignRooms ? (
                    <button
                      type="button"
                      onClick={() => {
                        const defaultVenueName = venues[0]?.name || ''
                        const v = venues.find((vn) => vn.name === defaultVenueName) || venues[0]
                        const vRooms = v?.rooms || []
                        const occ = new Set(allocations.filter((a) => a.event_venue_id === v?.id || a.venue_name === v?.name).map((a) => a.room_number))
                        const firstVacant = vRooms.find((r: any) => !occ.has(r.room_number))

                        setRoomModalGuest({ id: g.id, name: g.name })
                        setSelectedBlock(defaultVenueName)
                        setSelectedRoomNumber(firstVacant?.room_number || vRooms[0]?.room_number || '101')
                        if (firstVacant?.room_type || vRooms[0]?.room_type) {
                          setSelectedRoomType(firstVacant?.room_type || vRooms[0]?.room_type)
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#D97387]/70 bg-[#FFF9F9] px-2.5 py-1 text-[11px] font-semibold text-[#D97387] hover:bg-[#FFF2F0] transition-colors shadow-2xs"
                    >
                      <Plus size={11} /> Allocate Room
                    </button>
                  ) : (
                    <span className="text-xs text-[#7D7992] font-medium">Unassigned</span>
                  )}
                </div>,
                <span key="e" className="text-[#5E3D5C] text-xs font-medium">
                  {g.arrivalMode ?? 'Pending'}
                </span>,
                <span key="f" className="flex items-center gap-1.5">
                  {/* Single-guest WhatsApp reminder button */}
                  {can('guest.update') && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSendReminder(g.id, g.name)}
                      aria-label={`Send WhatsApp reminder to ${g.name}`}
                      title="Send WhatsApp RSVP reminder"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 transition-colors hover:bg-emerald-500/20 disabled:opacity-40"
                    >
                      <MessageSquareText size={13} />
                    </button>
                  )}

                  {/* Direct Room Allocation Action */}
                  {canAssignRooms && (
                    <button
                      type="button"
                      onClick={() => {
                        setRoomModalGuest({
                          id: g.id,
                          name: g.name,
                          currentRoom: g.room ? `${g.room.block} ${g.room.number}` : undefined,
                        })
                        if (g.room) {
                          setSelectedBlock(g.room.block)
                          setSelectedRoomNumber(g.room.number)
                        }
                      }}
                      aria-label={`Allocate or change room for ${g.name}`}
                      title={g.room ? `Change Room (${g.room.block} ${g.room.number})` : 'Allocate Room to Guest'}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D97387]/30 bg-[#FFF2F0] text-[#D97387] transition-colors hover:bg-[#FCE5E2]"
                    >
                      <BedDouble size={13} />
                    </button>
                  )}

                  {/* Room allocation alert button */}
                  {g.room && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleRoomAlert(g.id, g.name)}
                      aria-label={`Send room allocation alert to ${g.name}`}
                      title="Send WhatsApp Room Allocation alert"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-purple-500/30 bg-purple-500/10 text-purple-400 transition-colors hover:bg-purple-500/20"
                    >
                      <Bell size={13} />
                    </button>
                  )}

                  {/* Govt ID view */}
                  {can('guest.govt_id.view') && (
                    <button
                      type="button"
                      onClick={() => void openGovtId(g.id, g.name)}
                      aria-label={`Government ID for ${g.name}`}
                      title="View government ID (audited)"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <Eye size={13} />
                    </button>
                  )}

                  {/* Delete guest */}
                  {can('guest.delete') && (
                    <button
                      type="button"
                      onClick={() => void deleteGuest(g.id, g.name)}
                      aria-label={`Delete ${g.name}`}
                      title="Delete guest"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:bg-white/5 hover:text-rose-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </span>,
              ]
            })}
          />
        )}
      </div>

      {/* Add Guest Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setShowCreate(false)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void createGuest(new FormData(e.currentTarget))
            }}
            className="relative w-full max-w-md space-y-4 rounded-2xl sv-modal-card"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <h2 className="text-lg font-semibold tracking-tight text-[#281327]">Add Guest</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="text-[#7D7992] hover:text-[#281327]">
                <X size={16} />
              </button>
            </div>
            <input name="name" required placeholder="Full name *" className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:bg-white focus:outline-none" />
            <input name="phone" required placeholder="Phone (+91…) *" className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:bg-white focus:outline-none" />
            <input name="email" type="email" placeholder="Email (optional)" className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:bg-white focus:outline-none" />
            <input name="city" placeholder="City (optional)" className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:bg-white focus:outline-none" />
            <select name="category" defaultValue="STANDARD" className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none">
              {['STANDARD', 'VIP', 'FAMILY'].map((c) => (
                <option key={c} value={c} className="bg-white text-[#281327]">{c}</option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <PermissionButton variant="ghost" onClick={() => setShowCreate(false)}>Cancel</PermissionButton>
              <button type="submit" className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#D97387]/30 hover:from-[#E28A9C] hover:to-[#D97387] transition-all">
                Create guest
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setShowImport(false)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleImportSubmit}
            className="relative w-full max-w-lg space-y-4 rounded-2xl sv-modal-card"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <div className="flex items-center gap-2">
                <FileUp size={18} className="text-[#D97387]" />
                <h2 className="text-lg font-semibold tracking-tight text-[#281327]">Import Guest Spreadsheet</h2>
              </div>
              <button type="button" onClick={() => setShowImport(false)} className="text-[#7D7992] hover:text-[#281327]">
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-[#7D7992]">
              Paste CSV rows in the format: <span className="font-mono text-[#5E3D5C] font-semibold">Full Name, Phone, Category, City, Party size</span>
            </p>
            <textarea
              rows={8}
              required
              value={importCsvText}
              onChange={(e) => setImportCsvText(e.target.value)}
              placeholder={`Aarav Singhania, +91 98111 22233, VIP, Mumbai\nPooja Sharma, +91 98222 33344, FAMILY, Delhi\nVikram Malhotra, +91 98333 44455, STANDARD, Bangalore`}
              className="w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-3.5 font-mono text-xs text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <PermissionButton variant="ghost" onClick={() => setShowImport(false)}>Cancel</PermissionButton>
              <button
                type="submit"
                disabled={importing}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#D97387]/30 hover:from-[#E28A9C] hover:to-[#D97387] transition-all disabled:opacity-50"
              >
                <UploadCloud size={14} />
                <span>{importing ? 'Importing…' : 'Import Guests'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Govt ID panel — separate, audited access */}
      {govtPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setGovtPanel(null)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-brand-gray p-6">
            <div className="flex items-center gap-2.5">
              <ShieldAlert size={16} className="text-white/70" />
              <h2 className="text-base font-semibold tracking-tight text-white">Government ID: {govtPanel.name}</h2>
            </div>
            <p className="mt-1 text-xs text-white/40">Every access is written to the audit trail.</p>
            <div className="mt-4 space-y-2 rounded-xl bg-black/60 p-4 text-sm">
              {!govtData ? (
                <p className="text-white/50">Fetching…</p>
              ) : govtData.error ? (
                <p className="text-white/60">{govtData.error}</p>
              ) : (
                <>
                  <p className="text-white/60">Type: <span className="text-white">{govtData.govtIdType ?? 'Pending Verification'}</span></p>
                  <p className="text-white/60">Number: <span className="font-mono text-white">{govtData.govtIdNumber ?? 'Pending Verification'}</span></p>
                </>
              )}
            </div>
            <div className="mt-4 flex justify-end">
              <PermissionButton onClick={() => setGovtPanel(null)}>
                <span className="flex items-center gap-1.5">
                  <EyeOff size={13} /> Close
                </span>
              </PermissionButton>
            </div>
          </div>
        </div>
      )}

      {/* Allocate / Change Room Modal */}
      {roomModalGuest && canAssignRooms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setRoomModalGuest(null)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleAllocateRoomSubmit}
            className="relative w-full max-w-lg space-y-4 rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2F0] text-[#D97387]">
                  <Hotel size={20} />
                </div>
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-[#281327]">
                    {roomModalGuest.currentRoom ? 'Change Room Allocation' : 'Allocate Room to Guest'}
                  </h2>
                  <p className="text-xs text-[#7D7992]">
                    Guest: <span className="font-semibold text-[#281327]">{roomModalGuest.name}</span>
                    {roomModalGuest.currentRoom && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Currently: {roomModalGuest.currentRoom}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRoomModalGuest(null)}
                className="text-[#7D7992] hover:text-[#281327]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#5E3D5C] mb-1">
                  Palace Wing / Hotel Block
                </label>
                <select
                  value={selectedBlock}
                  onChange={(e) => {
                    const newBlock = e.target.value
                    setSelectedBlock(newBlock)
                    const v = venues.find((vn) => vn.name === newBlock)
                    if (v && v.rooms?.length > 0) {
                      const occ = new Set(allocations.filter((a) => a.event_venue_id === v.id || a.venue_name === v.name).map((a) => a.room_number))
                      const vVacant = v.rooms.filter((r: any) => !occ.has(r.room_number))
                      const nextRoom = vVacant[0] || v.rooms[0]
                      if (nextRoom) {
                        setSelectedRoomNumber(nextRoom.room_number)
                        if (nextRoom.room_type) setSelectedRoomType(nextRoom.room_type)
                      }
                    }
                  }}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm font-medium text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none"
                >
                  {venues.length > 0 ? (
                    venues.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name} {v.city ? `(${v.city})` : ''}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      No hotels yet: add one under Hospitality &amp; Rooms
                    </option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5E3D5C] mb-1">
                  Room Number
                </label>
                <input
                  type="text"
                  required
                  value={selectedRoomNumber}
                  onChange={(e) => setSelectedRoomNumber(e.target.value)}
                  placeholder="e.g. 101, 102, 201, 302"
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm font-medium text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#7D7992]">Quick pick vacant:</span>
                  {(vacantRooms.length > 0 ? vacantRooms.slice(0, 8) : venueRooms.slice(0, 8)).map((rm: any) => {
                    const num = typeof rm === 'string' ? rm : rm.room_number
                    const type = typeof rm === 'object' ? rm.room_type : null
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setSelectedRoomNumber(num)
                          if (type) setSelectedRoomType(type)
                        }}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          selectedRoomNumber === num
                            ? 'bg-[#D97387] text-white'
                            : 'border border-[#E5E0E2] bg-[#FFF9F9] text-[#5E3D5C] hover:bg-[#FCE5E2]'
                        }`}
                      >
                        {num}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5E3D5C] mb-1">
                  Suite / Room Category
                </label>
                <select
                  value={selectedRoomType}
                  onChange={(e) => setSelectedRoomType(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm font-medium text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none"
                >
                  {Array.from(new Set(venueRooms.map((r: any) => r.room_type).filter(Boolean))).map((rt: any) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                  <option value="Deluxe Palace Room">Deluxe Palace Room (2 Guests)</option>
                  <option value="Peacock Suite">Peacock Suite (VIP Heritage)</option>
                  <option value="Maharani Suite">Maharani Suite (Royal Luxury)</option>
                  <option value="Historical Suite">Historical Suite (Courtyard View)</option>
                  <option value="Royal Palace Suite">Royal Palace Suite (Palace Garden)</option>
                </select>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-800">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  Automatic Coordination Active
                </p>
                <p className="mt-0.5 text-emerald-700/80">
                  Assigning this room synchronizes with the Hospitality Desk and immediately enables the WhatsApp room key alert button.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5E0E2]">
              <button
                type="button"
                onClick={() => setRoomModalGuest(null)}
                className="rounded-xl border border-[#E5E0E2] bg-white px-4 py-2 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FFF9F9] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={allocatingRoom}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#D97387]/30 hover:from-[#E28A9C] hover:to-[#D97387] transition-all disabled:opacity-50"
              >
                <Hotel size={13} />
                <span>{allocatingRoom ? 'Allocating…' : 'Confirm Room Allocation'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
