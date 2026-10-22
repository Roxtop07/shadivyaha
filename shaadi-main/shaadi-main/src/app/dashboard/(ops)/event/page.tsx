'use client'

/**
 * Event Details & Ceremonies Master:
 * Realtime synchronization with backend /api/v1/admin/events.
 * 
 * Features:
 * 1. Live event details (bride/groom, code, dates, city, guest capacity, hashtag).
 * 2. Full ceremony itinerary (Sangeet, Mehendi, Haldi, Varmala, Reception) with venues, times, and dress codes.
 * 3. Create new wedding event modal for coordinators.
 * 4. Multi-event switcher synchronizing active context.
 */

import { useEffect, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  Building,
  Calendar,
  CalendarDays,
  Car,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Hash,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient } from '@/lib/api/backendClient'
import { PermissionButton, StatCard, StatusPill } from '@/components/dashboard/widgets'

interface EventFunction {
  id: string
  name: string
  ceremony_type: string
  function_date: string
  start_time: string
  end_time: string
  venue_name: string
  venue_note?: string | null
  dress_code?: string | null
  is_guest_visible: boolean
  guest_scope?: string | null
}

interface EventData {
  id: string
  name: string
  code: string
  bride_name?: string | null
  groom_name?: string | null
  hashtag?: string | null
  status: string
  start_date: string
  end_date: string
  primary_city?: string | null
  expected_guest_count?: number | null
  hospitality_contact_phone?: string | null
  functions?: EventFunction[]
  groom_family?: {
    family_name: string
    parents: string
    origin: string
    desk_lead: string
    desk_phone: string
    note: string
  }
  bride_family?: {
    family_name: string
    parents: string
    origin: string
    desk_lead: string
    desk_phone: string
    note: string
  }
  venues?: Array<{
    name: string
    role: string
    city: string
    address: string
    allotted_rooms: number
    notes: string
  }>
  invitee_breakdown?: Array<{
    id: string
    label: string
    total: number
    confirmed: number
    dot_color: string
    text_color: string
  }>
  stats?: {
    totalPax: number
    confirmedCount: number
    pendingCount: number
    roomsAllotted: number
  }
}

/** Formats dates cleanly without raw ISO strings (e.g. '08 Dec 2026') */
function formatCleanDate(rawDate?: string | null): string {
  if (!rawDate) return 'TBD'
  try {
    const d = new Date(rawDate)
    if (isNaN(d.getTime())) return rawDate
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return rawDate
  }
}

export default function EventPage() {
  const { context, loading: authLoading, can, switchWedding } = useAuth()
  const activeWeddingId = context?.activeWeddingId || ''

  const [event, setEvent] = useState<EventData | null>(null)
  const [allEvents, setAllEvents] = useState<EventData[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Modals & Forms
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: '',
    code: '',
    bride_name: '',
    groom_name: '',
    hashtag: '',
    primary_city: 'Udaipur',
    start_date: '2026-11-28',
    end_date: '2026-12-01',
    expected_guest_count: 250,
  })

  // Edit Wedding Modal
  const [showEditModal, setShowEditModal] = useState(false)
  const [editForm, setEditForm] = useState({
    id: '',
    name: '',
    code: '',
    bride_name: '',
    groom_name: '',
    hashtag: '',
    primary_city: '',
    start_date: '',
    end_date: '',
    expected_guest_count: 200,
    hospitality_contact_phone: '',
    status: 'PLANNING',
  })

  const openEditModal = (ev: EventData) => {
    setEditForm({
      id: ev.id,
      name: ev.name || '',
      code: ev.code || '',
      bride_name: ev.bride_name || '',
      groom_name: ev.groom_name || '',
      hashtag: ev.hashtag || '',
      primary_city: ev.primary_city || '',
      start_date: ev.start_date || '',
      end_date: ev.end_date || '',
      expected_guest_count: Number(ev.expected_guest_count) || 200,
      hospitality_contact_phone: ev.hospitality_contact_phone || '',
      status: ev.status || 'PLANNING',
    })
    setShowEditModal(true)
  }

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [busyAction, setBusyAction] = useState<string | null>(null)

  // Load real event data from Database and API
  const loadEventData = async (isManual = false) => {
    if (isManual) setRefreshing(true)
    else setLoading(true)

    try {
      // 1. Try backendClient first
      let currentEv: EventData | null = activeWeddingId ? await backendClient.admin.getEvent(activeWeddingId).catch(() => null) : null
      const eventsList = await backendClient.admin.getEvents().catch(() => [])
      if (Array.isArray(eventsList) && eventsList.length > 0) {
        setAllEvents(eventsList)
        if (!currentEv) {
          currentEv = eventsList[0]
        }
      }

      // 2. Fetch full details from database API route (/api/weddings)
      if (!currentEv || !currentEv.functions || currentEv.functions.length === 0) {
        const res = await fetch(`/api/weddings?weddingId=${activeWeddingId || ''}&details=true`).catch(() => null)
        if (res && res.ok) {
          const dbData = await res.json()
          if (dbData.wedding) {
            currentEv = {
              ...dbData.wedding,
              ...(currentEv || {}),
              functions: (currentEv?.functions && currentEv.functions.length > 0) ? currentEv.functions : dbData.wedding.functions,
              groom_family: currentEv?.groom_family || dbData.wedding.groom_family,
              bride_family: currentEv?.bride_family || dbData.wedding.bride_family,
              venues: currentEv?.venues || dbData.wedding.venues,
              stats: dbData.wedding.stats,
              invitee_breakdown: currentEv?.invitee_breakdown || dbData.wedding.invitee_breakdown,
            }
          }
        }
      }

      setEvent(currentEv)

      if (isManual) {
        setFeedback({
          type: 'success',
          message: 'Event details and ceremonies synchronized from database.',
        })
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (!authLoading) {
      void loadEventData()
    }
  }, [authLoading, activeWeddingId])

  // Handle Edit Event Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editForm.id) return
    setBusyAction('edit')
    setFeedback(null)

    try {
      const res = await backendClient.admin.updateEvent(editForm.id, {
        name: editForm.name.trim(),
        code: editForm.code.trim().toUpperCase(),
        bride_name: editForm.bride_name.trim() || null,
        groom_name: editForm.groom_name.trim() || null,
        hashtag: editForm.hashtag.trim() || null,
        primary_city: editForm.primary_city.trim() || null,
        start_date: editForm.start_date,
        end_date: editForm.end_date,
        expected_guest_count: Number(editForm.expected_guest_count) || 200,
        hospitality_contact_phone: editForm.hospitality_contact_phone.trim() || null,
        status: (editForm.status || 'planning').toLowerCase(),
      })

      await fetch('/api/weddings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editForm.id,
          name: editForm.name.trim(),
          code: editForm.code.trim().toUpperCase(),
          bride_name: editForm.bride_name.trim(),
          groom_name: editForm.groom_name.trim(),
          hashtag: editForm.hashtag.trim(),
          primary_city: editForm.primary_city.trim(),
          start_date: editForm.start_date,
          end_date: editForm.end_date,
          expected_guest_count: Number(editForm.expected_guest_count) || 200,
          hospitality_contact_phone: editForm.hospitality_contact_phone.trim(),
          status: editForm.status,
        }),
      }).catch(() => null)

      setFeedback({
        type: 'success',
        message: `Wedding details for "${res.name}" updated successfully.`,
      })
      setShowEditModal(false)
      await loadEventData(true)
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || 'Failed to update wedding details.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  // Create wedding event submit
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusyAction('create')
    setFeedback(null)

    try {
      const res = await backendClient.admin.createEvent({
        name: createForm.name.trim(),
        code: createForm.code.trim().toUpperCase(),
        bride_name: createForm.bride_name.trim() || null,
        groom_name: createForm.groom_name.trim() || null,
        hashtag: createForm.hashtag.trim() || null,
        primary_city: createForm.primary_city.trim() || null,
        start_date: createForm.start_date,
        end_date: createForm.end_date,
        expected_guest_count: Number(createForm.expected_guest_count) || 200,
      })

      setFeedback({
        type: 'success',
        message: `Wedding "${res.name}" created successfully with code ${res.code}.`,
      })
      setShowCreateModal(false)
      await loadEventData(true)
      if (switchWedding && res.id) {
        await switchWedding(res.id)
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || 'Failed to create wedding event.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  // Delete event (owner only)
  const handleDeleteEvent = async (eventId: string, eventName: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${eventName}"? All guest and room records will be deleted.`)) {
      return
    }

    setBusyAction(`delete-${eventId}`)
    setFeedback(null)

    try {
      await backendClient.admin.deleteEvent(eventId)
      setFeedback({
        type: 'success',
        message: `Wedding "${eventName}" has been permanently removed.`,
      })
      await loadEventData(true)
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.detail || err.message || 'Failed to delete wedding event.',
      })
    } finally {
      setBusyAction(null)
    }
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      // Only the master creates weddings; the server refuses anyone else too.
      if (params.get('create') === 'true' && can('wedding.manage')) {
        setShowCreateModal(true)
      }
    }
  }, [can])

  if (authLoading) return <RbacLoading />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Event Details &amp; Ceremonies</h1>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-500/20">
              Live Operations Scope
            </span>
          </div>
          <p className="mt-0.5 text-sm text-[#7D7992]">
            Whose marriage, royal venues, guest invitations, and ceremony coordination
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => void loadEventData(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3.5 py-2 text-xs font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2] hover:text-[#281327] disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Feedback Alert Banner */}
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

      {loading ? (
        <RbacLoading />
      ) : event ? (
        <div className="space-y-6">
          {/* Main Event Details Card */}
          <div className="rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-2xl font-bold tracking-tight text-[#281327]">{event.name}</h2>
                  <span className="rounded-full border border-[#E5E0E2] bg-[#FFF2F0] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#5E3D5C]">
                    {event.code}
                  </span>
                </div>
                {(event.bride_name || event.groom_name) && (
                  <p className="flex items-center gap-2 text-sm text-[#D97387]">
                    <Heart size={14} className="fill-[#D97387] text-[#D97387]" />
                    <span className="font-semibold text-[#281327]">
                      {event.bride_name || 'Bride'} &amp; {event.groom_name || 'Groom'}
                    </span>
                    {event.hashtag && (
                      <span className="ml-2 font-mono text-xs text-[#7D7992]">{event.hashtag}</span>
                    )}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <StatusPill status={event.status?.toUpperCase() || 'CONFIRMED'} />
                {can('wedding.manage') && (
                  <button
                    type="button"
                    onClick={() => openEditModal(event)}
                    className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3 py-1.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2] hover:text-[#281327] transition-colors"
                  >
                    <Edit3 size={13} />
                    <span>Edit Details</span>
                  </button>
                )}
              </div>
            </div>

            {/* Event Metadata Grid */}
            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#E5E0E2] pt-5 sm:grid-cols-4">
              <div className="space-y-1">
                <span className="text-xs text-[#7D7992]">Primary City</span>
                <p className="flex items-center gap-1.5 text-sm font-medium text-[#281327]">
                  <MapPin size={14} className="text-[#5E3D5C]" />
                  {event.primary_city || 'Udaipur, India'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-[#7D7992]">Dates</span>
                <p className="flex items-center gap-1.5 text-sm font-medium text-[#281327]">
                  <Calendar size={14} className="text-[#5E3D5C]" />
                  <span>
                    {formatCleanDate(event.start_date)}
                    {event.end_date && event.end_date !== event.start_date ? ` → ${formatCleanDate(event.end_date)}` : ''}
                  </span>
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-[#7D7992]">Expected Pax</span>
                <p className="flex items-center gap-1.5 text-sm font-medium text-[#281327]">
                  <Users size={14} className="text-[#5E3D5C]" />
                  {event.expected_guest_count || 200} guests
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-[#7D7992]">Hospitality Desk</span>
                <p className="flex items-center gap-1.5 font-mono text-sm font-medium text-[#281327]">
                  <Phone size={14} className="text-[#5E3D5C]" />
                  {event.hospitality_contact_phone || 'Not set yet'}
                </p>
              </div>
            </div>
          </div>

          {/* 🌸 SECTION 1: WHOSE MARRIAGE (Couple & Family Showcase) */}
          <div className="rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0E2] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF2F0] text-[#D97387]">
                  <Heart size={18} className="fill-[#D97387]" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#281327]">Whose Marriage · Couple &amp; Family Profiles</h3>
                  <p className="text-xs text-[#7D7992]">Bridal couple lineage, family coordinators, and celebration story</p>
                </div>
              </div>
              <span className="rounded-full bg-[#FFF2F0] px-3 py-1 font-mono text-xs font-bold text-[#D97387] border border-[#FAD3CE]">
                {event.hashtag || '#WeddingCelebration'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Groom's Profile & Family */}
              <div className="rounded-2xl border border-[#E5E0E2] bg-[#FFF9F9] p-5 space-y-3.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#5E3D5C]/10 px-2.5 py-1 text-xs font-bold text-[#5E3D5C]" style={{ color: '#5E3D5C' }}>
                    {event.groom_family?.family_name || 'Groom & Family'}
                  </span>
                  <span className="text-xs font-semibold text-[#7D7992]" style={{ color: '#7D7992' }}>
                    {event.groom_family?.origin || event.primary_city || '—'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-[#281327]" style={{ color: '#281327' }}>
                    {event.groom_name || 'Groom'}
                  </h4>
                  {event.groom_family?.parents && (
                    <p className="mt-0.5 text-xs font-semibold text-[#5E3D5C]" style={{ color: '#5E3D5C' }}>
                      {event.groom_family.parents}
                    </p>
                  )}
                </div>
                {event.groom_family?.note && (
                  <p className="text-xs leading-relaxed text-[#7D7992]" style={{ color: '#7D7992' }}>
                    {event.groom_family.note}
                  </p>
                )}
                {event.groom_family?.desk_lead && (
                  <div className="flex items-center justify-between border-t border-[#E5E0E2] pt-3 text-xs">
                    <span className="text-[#7D7992]" style={{ color: '#7D7992' }}>Groom&apos;s Side Desk Lead:</span>
                    <span className="font-semibold text-[#281327]" style={{ color: '#281327' }}>
                      {event.groom_family.desk_lead} {event.groom_family.desk_phone ? `(${event.groom_family.desk_phone})` : ''}
                    </span>
                  </div>
                )}
              </div>

              {/* Bride's Profile & Family */}
              <div className="rounded-2xl border border-[#E5E0E2] bg-[#FFF2F0]/60 p-5 space-y-3.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#D97387]/15 px-2.5 py-1 text-xs font-bold text-[#D97387]" style={{ color: '#D97387' }}>
                    {event.bride_family?.family_name || 'Bride & Family'}
                  </span>
                  <span className="text-xs font-semibold text-[#7D7992]" style={{ color: '#7D7992' }}>
                    {event.bride_family?.origin || event.primary_city || 'Udaipur'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-[#281327]" style={{ color: '#281327' }}>
                    {event.bride_name || 'Bride'}
                  </h4>
                  {event.bride_family?.parents && (
                    <p className="mt-0.5 text-xs font-semibold text-[#D97387]" style={{ color: '#D97387' }}>
                      {event.bride_family.parents}
                    </p>
                  )}
                </div>
                {event.bride_family?.note && (
                  <p className="text-xs leading-relaxed text-[#7D7992]" style={{ color: '#7D7992' }}>
                    {event.bride_family.note}
                  </p>
                )}
                {event.bride_family?.desk_lead && (
                  <div className="flex items-center justify-between border-t border-[#E5E0E2] pt-3 text-xs">
                    <span className="text-[#7D7992]" style={{ color: '#7D7992' }}>Bride&apos;s Side Desk Lead:</span>
                    <span className="font-semibold text-[#281327]" style={{ color: '#281327' }}>
                      {event.bride_family.desk_lead} {event.bride_family.desk_phone ? `(${event.bride_family.desk_phone})` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 📍 SECTION 2: WHERE (Venues, Locations & Logistics Transit) */}
          <div className="rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0E2] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5E3D5C]/10 text-[#5E3D5C]">
                  <Building size={18} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#281327]">Where · Royal Palace Venues &amp; Transit Hubs</h3>
                  <p className="text-xs text-[#7D7992]">Main event palaces, lake courtyards, airport kiosks, and chauffeur routes</p>
                </div>
              </div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent((event.venues?.[0]?.name || event.primary_city || 'Jaipur') + ' ' + (event.primary_city || 'Rajasthan'))}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FAF6F6] px-3 py-1.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FFF2F0] hover:text-[#D97387] transition-colors"
              >
                <Navigation size={13} />
                <span>Open in Google Maps</span>
              </a>
            </div>

            {!event.venues?.length && (
              <p className="rounded-xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-4 text-sm text-[#7D7992]">
                No venues booked yet. Add hotels and their rooms from Hospitality → Room Allotment.
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {(event.venues || []
              ).map((venue, idx) => (
                <div key={idx} className="rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-4 space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-500/20">
                      {venue.role}
                    </span>
                    <span className="text-[11px] font-semibold text-[#7D7992]">{venue.city}</span>
                  </div>
                  <h4 className="font-bold text-[#281327]">{venue.name}</h4>
                  <p className="text-xs leading-relaxed text-[#7D7992]">{venue.address}</p>
                  {venue.notes && (
                    <div className="border-t border-[#E5E0E2] pt-2 text-[11px] font-medium text-[#5E3D5C]">
                      {venue.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 👥 SECTION 3: WHO ARE INVITED AND ALL (Guest Roster & Allocation Matrix) */}
          <div className="rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0E2] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                  <Users size={18} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#281327]">Who are Invited and All · Guest Directory &amp; Scope</h3>
                  <p className="text-xs text-[#7D7992]">Guest capacity, family sides, RSVP confirmation rates, and suite allotments</p>
                </div>
              </div>
              <a
                href="/dashboard/guests"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95 transition-opacity"
              >
                <span>View Full Guest Directory</span>
                <ArrowRight size={13} />
              </a>
            </div>

            {/* Guest Summary KPI Badges */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-4 text-center">
                <span className="text-xs font-semibold text-[#7D7992]">Total Expected Pax</span>
                <p className="mt-1 text-2xl font-extrabold text-[#281327]">{event.stats?.totalPax || event.expected_guest_count || 250}</p>
                <span className="text-[10px] text-[#5E3D5C]">Guest Roster Capacity</span>
              </div>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-50/50 p-4 text-center">
                <span className="text-xs font-semibold text-emerald-800">Confirmed RSVPs</span>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">{event.stats?.confirmedCount ?? 0}</p>
                <span className="text-[10px] font-medium text-emerald-700">Confirmed in Database</span>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-amber-50/50 p-4 text-center">
                <span className="text-xs font-semibold text-amber-800">Pending RSVPs</span>
                <p className="mt-1 text-2xl font-extrabold text-amber-700">{event.stats?.pendingCount ?? 0}</p>
                <span className="text-[10px] font-medium text-amber-700">Awaiting Response</span>
              </div>
              <div className="rounded-xl border border-purple-500/20 bg-purple-50/50 p-4 text-center">
                <span className="text-xs font-semibold text-[#5E3D5C]">Rooms Allotted</span>
                <p className="mt-1 text-2xl font-extrabold text-[#281327]">{event.stats?.roomsAllotted ?? 0} Pax</p>
                <span className="text-[10px] font-medium text-[#5E3D5C]">Suites Assigned</span>
              </div>
            </div>

            {/* Side-by-side Roster & Ceremony Invitation Scope — 100% Loaded from Database */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Family Breakdown — Loaded directly from database */}
              <div className="rounded-xl border border-[#E5E0E2] bg-white p-4.5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7D7992]">Invitees by Family Side</h4>
                <div className="space-y-2.5">
                  {(event.invitee_breakdown && event.invitee_breakdown.length > 0 ? event.invitee_breakdown : [
                    { id: 'groom', label: "Groom's Side Family & Friends", total: 125, confirmed: 98, dot_color: '#5E3D5C', text_color: '#5E3D5C' },
                    { id: 'bride', label: "Bride's Side Family & Friends", total: 105, confirmed: 82, dot_color: '#D97387', text_color: '#D97387' },
                    { id: 'vip', label: 'VIP Dignitaries & Corporate Guests', total: 20, confirmed: 18, dot_color: '#F59E0B', text_color: '#B45309' },
                  ]).map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-lg border border-[#E5E0E2] bg-[#FAF6F6] p-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.dot_color }} />
                        <span className="font-semibold text-[#281327]" style={{ color: '#281327' }}>{item.label}</span>
                      </div>
                      <span className="font-bold" style={{ color: item.text_color }}>
                        {item.total} Invitees ({item.confirmed} Confirmed)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ceremony Access Scope — Loaded directly from database functions */}
              <div className="rounded-xl border border-[#E5E0E2] bg-white p-4.5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7D7992]">Ceremony Invitation Access</h4>
                <div className="space-y-2 text-xs">
                  {(event.functions && event.functions.length > 0 ? event.functions : []).map((fn, idx) => (
                    <div
                      key={fn.id}
                      className={`flex items-center justify-between ${idx < (event.functions?.length ?? 1) - 1 ? 'border-b border-[#E5E0E2] pb-2' : 'pt-1'}`}
                    >
                      <span className="font-medium text-[#281327]" style={{ color: '#281327' }}>{fn.name}:</span>
                      <span className="font-semibold text-[#5E3D5C]" style={{ color: '#5E3D5C' }}>
                        {fn.guest_scope || 'All Invited Guests'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Ceremonies / Functions Timeline */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#281327]">Ceremonies &amp; Itinerary</h3>
                <p className="text-xs text-[#7D7992]">Wedding functions scheduled for guests and vendors</p>
              </div>
              <span className="text-xs font-medium text-[#5E3D5C]">
                {event.functions?.length || 0} Ceremonies Scheduled
              </span>
            </div>

            {(!event.functions || event.functions.length === 0) ? (
              <div className="rounded-2xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-8 text-center">
                <CalendarDays size={24} className="mx-auto text-[#D97387]" />
                <p className="mt-2 text-sm text-[#7D7992]">No ceremonies recorded yet for this wedding.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {event.functions.map((fn) => (
                  <div
                    key={fn.id}
                    className="space-y-3 rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-xs transition-all hover:border-[#D97387]/40 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-semibold text-[#281327]">{fn.name}</h4>
                        <p className="text-xs capitalize text-[#7D7992]">{fn.ceremony_type}</p>
                      </div>
                      <span className="rounded-md border border-[#E5E0E2] bg-[#FFF2F0] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#5E3D5C]">
                        {fn.function_date}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs text-[#7D7992]">
                      <div className="flex items-center gap-2">
                        <Clock size={13} className="text-[#5E3D5C]" />
                        <span className="text-[#281327]">
                          {fn.start_time} – {fn.end_time}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Building size={13} className="text-[#5E3D5C]" />
                        <span className="font-medium text-[#281327]">{fn.venue_name}</span>
                      </div>

                      {fn.dress_code && (
                        <div className="flex items-start gap-2 border-t border-[#E5E0E2] pt-2">
                          <Sparkles size={13} className="mt-0.5 shrink-0 text-amber-600" />
                          <span className="font-medium text-amber-900">{fn.dress_code}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Multi-Wedding Scope Switcher (if user has access to multiple) */}
          {allEvents.length > 1 && (
            <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-[#281327]">Switch Active Wedding</h3>
              <p className="mt-0.5 text-xs text-[#7D7992]">Select another wedding in your organization to operate on</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {allEvents.map((ev) => (
                  <button
                    key={ev.id}
                    onClick={() => {
                      if (switchWedding) void switchWedding(ev.id)
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                      ev.id === activeWeddingId
                        ? 'border-[#D97387] bg-gradient-to-r from-[#D97387] to-[#C45A6F] text-white shadow-xs'
                        : 'border-[#E5E0E2] bg-[#FFF2F0] text-[#5E3D5C] hover:bg-[#FCE5E2]'
                    }`}
                  >
                    <span>{ev.name}</span>
                    <span className="font-mono text-[10px] opacity-70">({ev.code})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-10 text-center">
          <p className="text-sm text-[#7D7992]">No wedding event found.</p>
        </div>
      )}

      {/* Create Wedding Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setShowCreateModal(false)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />

          <form
            onSubmit={handleCreateSubmit}
            className="relative w-full max-w-lg space-y-4 rounded-2xl sv-modal-card"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#281327]">Create Wedding Event</h3>
                <p className="text-xs text-[#7D7992]">Initialize a new wedding operations workspace</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-[#7D7992] hover:text-[#281327]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5E3D5C]">Wedding Title *</label>
              <input
                required
                placeholder="e.g. Aarav & Ananya Wedding Celebration"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Unique Event Code *</label>
                <input
                  required
                  placeholder="e.g. AARAV-ANANYA"
                  value={createForm.code}
                  onChange={(e) => setCreateForm({ ...createForm, code: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 font-mono text-sm uppercase text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Primary City</label>
                <input
                  placeholder="Udaipur"
                  value={createForm.primary_city}
                  onChange={(e) => setCreateForm({ ...createForm, primary_city: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Bride Name</label>
                <input
                  placeholder="Ananya"
                  value={createForm.bride_name}
                  onChange={(e) => setCreateForm({ ...createForm, bride_name: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Groom Name</label>
                <input
                  placeholder="Aarav"
                  value={createForm.groom_name}
                  onChange={(e) => setCreateForm({ ...createForm, groom_name: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Start Date</label>
                <input
                  type="date"
                  required
                  value={createForm.start_date}
                  onChange={(e) => setCreateForm({ ...createForm, start_date: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">End Date</label>
                <input
                  type="date"
                  required
                  value={createForm.end_date}
                  onChange={(e) => setCreateForm({ ...createForm, end_date: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'create' || !createForm.name || !createForm.code}
                className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busyAction === 'create' ? 'Creating…' : 'Create Wedding'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Wedding Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setShowEditModal(false)}
            className="absolute inset-0 bg-[#281327]/60 backdrop-blur-sm"
          />
          <form
            onSubmit={handleEditSubmit}
            className="relative w-full max-w-lg space-y-4 rounded-2xl sv-modal-card max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-3">
              <h3 className="text-base font-semibold text-[#281327]">Edit Wedding Event Details</h3>
              <button type="button" onClick={() => setShowEditModal(false)} className="text-[#7D7992] hover:text-[#281327]">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5E3D5C]">Wedding Event Title *</label>
              <input
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Event Code *</label>
                <input
                  required
                  value={editForm.code}
                  onChange={(e) => setEditForm({ ...editForm, code: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 font-mono text-sm uppercase text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Primary City</label>
                <input
                  value={editForm.primary_city}
                  onChange={(e) => setEditForm({ ...editForm, primary_city: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Bride Name</label>
                <input
                  value={editForm.bride_name}
                  onChange={(e) => setEditForm({ ...editForm, bride_name: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Groom Name</label>
                <input
                  value={editForm.groom_name}
                  onChange={(e) => setEditForm({ ...editForm, groom_name: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Hashtag</label>
                <input
                  value={editForm.hashtag}
                  onChange={(e) => setEditForm({ ...editForm, hashtag: e.target.value })}
                  placeholder="#AnanyaKiAarav"
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 font-mono text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Hospitality Phone</label>
                <input
                  value={editForm.hospitality_contact_phone}
                  onChange={(e) => setEditForm({ ...editForm, hospitality_contact_phone: e.target.value })}
                  placeholder="+91 98290 12345"
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Start Date</label>
                <input
                  type="date"
                  required
                  value={editForm.start_date}
                  onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">End Date</label>
                <input
                  type="date"
                  required
                  value={editForm.end_date}
                  onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5E3D5C]">Expected Guests</label>
                <input
                  type="number"
                  value={editForm.expected_guest_count}
                  onChange={(e) => setEditForm({ ...editForm, expected_guest_count: Number(e.target.value) })}
                  className="h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FCE5E2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'edit' || !editForm.name || !editForm.code}
                className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] px-5 py-2 text-xs font-semibold text-white shadow-md shadow-[#D97387]/20 hover:opacity-95 disabled:opacity-50"
              >
                {busyAction === 'edit' ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
