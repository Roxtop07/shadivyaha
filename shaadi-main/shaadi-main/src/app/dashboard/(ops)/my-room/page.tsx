'use client'

/**
 * Guest module — My Room & Keys (guest.self.room.view).
 * Realtime synchronization with backend /api/v1/portal/room.
 * 
 * Key fixes:
 * 1. Checks real backend room assignment status.
 * 2. When room is not assigned, shows honest status + hospitality phone — NEVER fake room numbers!
 * 3. When room is assigned, displays hotel name, room number, room type, floor, check-in & check-out.
 */

import { useEffect, useState } from 'react'
import { BedDouble, CheckCircle2, KeyRound, MapPin, PhoneCall, ShieldAlert } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { backendClient, type GuestRoomView } from '@/lib/api/backendClient'
import { StatusPill } from '@/components/dashboard/widgets'

export default function MyRoomPage() {
  const { can, loading: authLoading, context } = useAuth()
  const [room, setRoom] = useState<GuestRoomView | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function loadRoom() {
      setLoading(true)
      setLoadError(null)
      try {
        const res = await backendClient.portal.getRoom()
        if (!cancelled) setRoom(res)
      } catch (err: any) {
        // Never show a placeholder hotel: a guest could go to the wrong place.
        if (!cancelled) setLoadError(err.detail || err.message || 'Could not load your room details.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (!authLoading) {
      void loadRoom()
    }

    return () => {
      cancelled = true
    }
  }, [authLoading, reloadKey])

  if (authLoading) return <RbacLoading />
  if (!can('guest.self.room.view') && !context?.isGuest) {
    return <ForbiddenPanel permission="guest.self.room.view" />
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">My Room &amp; Keys</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">Your royal suite accommodation and key collection</p>
      </div>

      {loading ? (
        <RbacLoading />
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-rose-500/20 bg-rose-50 p-5 text-sm text-rose-800">
          <p className="font-semibold">We could not load your room details.</p>
          <p className="mt-1">{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-3 min-h-[44px] rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Try again
          </button>
        </div>
      ) : room?.is_assigned && room.room_number ? (
        // Room Allocated Card
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/30 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <BedDouble size={24} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-bold tracking-tight text-[#281327]">
                      Suite {room.room_number}
                    </p>
                    <span className="rounded-full border border-emerald-500/20 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Assigned
                    </span>
                  </div>
                  <p className="text-xs text-[#7D7992]">
                    {room.hotel_name || 'Heritage Palace Hotel'} · {room.room_type || 'Luxury Suite'} {room.floor ? `· ${room.floor}` : ''}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E5E0E2] bg-[#FFFDFD] p-4 text-xs shadow-xs">
                <div className="flex items-center gap-2 text-[#7D7992]">
                  <KeyRound size={14} className="text-[#D97387]" />
                  <span className="font-semibold uppercase tracking-wider text-[#5E3D5C]">Check-in &amp; Key Collection</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#281327]">
                  {room.check_in_date || 'Day of arrival from 2:00 PM'}
                </p>
                <p className="mt-1 text-[#7D7992]">
                  Present your government ID at the Palace Welcome Porch to collect keys.
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E0E2] bg-[#FFFDFD] p-4 text-xs shadow-xs">
                <div className="flex items-center gap-2 text-[#7D7992]">
                  <BedDouble size={14} className="text-[#D97387]" />
                  <span className="font-semibold uppercase tracking-wider text-[#5E3D5C]">Check-out &amp; Luggage</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#281327]">
                  {room.check_out_date || 'To be confirmed'}
                </p>
                <p className="mt-1 text-[#7D7992]">
                  Bell desk will handle direct transit transfers to your vehicle.
                </p>
              </div>
            </div>
          </div>

          {/* Hospitality Desk Contact */}
          <div className="flex items-center justify-between rounded-2xl border border-[#E5E0E2] bg-white p-5 text-xs text-[#7D7992] shadow-sm">
            <div>
              <p className="font-semibold text-[#281327]">Need special room arrangements?</p>
              <p className="mt-0.5 text-[#7D7992]">Connecting rooms, extra beds, or accessibility needs</p>
            </div>
            {room.hospitality_phone && (
              <a
                href={`tel:${room.hospitality_phone}`}
                className="flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-3 py-2 font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2]"
              >
                <PhoneCall size={13} className="text-[#D97387]" /> {room.hospitality_phone}
              </a>
            )}
          </div>
        </div>
      ) : (
        // Honest Not Assigned State
        <div className="space-y-4">
          <div className="rounded-2xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-10 text-center">
            <BedDouble size={28} className="mx-auto text-[#D97387]" />
            <h3 className="mt-3 text-base font-semibold text-[#281327]">Room Allocation in Progress</h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-[#7D7992]">
              The wedding hospitality team is currently finalizing suite allotments for all incoming families and guests. You will receive an instant notification once your suite number is assigned.
            </p>
            {room?.hospitality_phone && (
              <div className="mt-6 flex justify-center">
                <a
                  href={`tel:${room.hospitality_phone}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0E2] bg-[#FFF2F0] px-4 py-2 text-xs font-semibold text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2]"
                >
                  <PhoneCall size={13} className="text-[#D97387]" />
                  <span>Hospitality Desk: {room.hospitality_phone}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
