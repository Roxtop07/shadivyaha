'use client'

/**
 * Vehicle Duty Tasks — each car's pickups in time order, so a driver's day is
 * one list. Two pickups for the same car less than 90 minutes apart are
 * flagged: the car cannot be at both.
 */

import { AlertTriangle, CarFront, Clock, MapPin } from 'lucide-react'
import type { TravelPickup } from '@/lib/api/backendClient'
import { EmptyState } from '@/components/desk/ui'
import { StatusPill } from '@/components/dashboard/widgets'

const GAP_MINUTES = 90

/** "14:30", "09:45 AM", "9:15 pm" -> minutes after midnight; null if unknown. */
export function minutesOf(text?: string | null): number | null {
  if (!text) return null
  const m = /^(\d{1,2})[:.](\d{2})\s*(am|pm)?$/i.exec(text.trim())
  if (!m) return null
  let h = Number(m[1]) % 24
  const min = Number(m[2])
  const ampm = m[3]?.toLowerCase()
  if (ampm === 'pm' && h < 12) h += 12
  if (ampm === 'am' && h === 12) h = 0
  return h * 60 + min
}

const th = 'px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7D7992]'
const td = 'px-4 py-2.5 align-middle text-sm'

export default function DutyTasks({ pickups }: { pickups: TravelPickup[] }) {
  const assigned = pickups.filter((p) => p.driver_name)
  const unassigned = pickups.length - assigned.length

  const groups = new Map<string, { label: string; model?: string | null; driver?: string | null; phone?: string | null; trips: TravelPickup[] }>()
  for (const p of assigned) {
    const key = p.vehicle_id || p.vehicle_number || `driver:${p.driver_name}`
    const g = groups.get(key) ?? {
      label: p.vehicle_number || 'Car not recorded',
      model: p.vehicle_model,
      driver: p.driver_name,
      phone: p.driver_phone,
      trips: [],
    }
    g.trips.push(p)
    groups.set(key, g)
  }
  const sortKey = (p: TravelPickup) => `${p.travel_date || '9999'} ${String(minutesOf(p.scheduled_time_text) ?? 9999).padStart(4, '0')}`

  if (assigned.length === 0) {
    return (
      <EmptyState
        icon={<CarFront size={28} />}
        title="No duties yet"
        text={
          unassigned
            ? `${unassigned} arrival${unassigned === 1 ? '' : 's'} still need a car. Assign them on the Travel Ops Board.`
            : 'Duties appear here once cars are assigned to arriving guests.'
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      {unassigned > 0 && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-900">
          {unassigned} arrival{unassigned === 1 ? '' : 's'} still without a car. Assign them on the Travel Ops Board.
        </p>
      )}
      {Array.from(groups.values())
        .sort((a, b) => a.label.localeCompare(b.label))
        .map((g) => {
          const trips = [...g.trips].sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
          const clashIds = new Set<string>()
          for (let i = 1; i < trips.length; i++) {
            const prev = trips[i - 1]
            const cur = trips[i]
            const a = minutesOf(prev.scheduled_time_text)
            const b = minutesOf(cur.scheduled_time_text)
            if (prev.travel_date === cur.travel_date && a != null && b != null && b - a < GAP_MINUTES) {
              clashIds.add(prev.id)
              clashIds.add(cur.id)
            }
          }
          return (
            <section key={g.label + g.driver} className="overflow-hidden rounded-2xl border border-[#E5E0E2] bg-white shadow-sm">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0E2] bg-[#FFFDFD] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <CarFront size={16} className="text-[#D97387]" />
                  <div>
                    <p className="font-mono text-sm font-bold text-[#281327]">
                      {g.label}
                      {g.model ? <span className="font-sans font-normal text-[#7D7992]"> · {g.model}</span> : null}
                    </p>
                    <p className="text-xs text-[#5E3D5C]">
                      {g.driver}
                      {g.phone ? (
                        <>
                          {' · '}
                          <a href={`tel:${g.phone}`} className="text-[#D97387] hover:underline">{g.phone}</a>
                        </>
                      ) : null}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#5E3D5C]">
                  {trips.length} dut{trips.length === 1 ? 'y' : 'ies'}
                </span>
              </header>
              {clashIds.size > 0 && (
                <p className="flex items-center gap-1.5 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800">
                  <AlertTriangle size={13} /> Pickups less than {GAP_MINUTES} minutes apart: give one of them another car.
                </p>
              )}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead>
                    <tr>
                      <th scope="col" className={th}>When</th>
                      <th scope="col" className={th}>Guest / family</th>
                      <th scope="col" className={th}>Arriving by</th>
                      <th scope="col" className={th}>Pickup point</th>
                      <th scope="col" className={th}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trips.map((p) => (
                      <tr key={p.id} className={`border-t border-[#F0E6E8] ${clashIds.has(p.id) ? 'bg-red-50/60' : ''}`}>
                        <td className={td}>
                          <span className="flex items-center gap-1 font-semibold text-[#281327]">
                            <Clock size={12} className="text-[#7D7992]" /> {p.scheduled_time_text || 'time not given'}
                          </span>
                          <span className="text-xs text-[#7D7992]">{p.travel_date}</span>
                        </td>
                        <td className={td}>
                          <span className="font-semibold text-[#281327]">{p.placard_text || p.guest_name}</span>
                          <span className="block text-xs text-[#7D7992]">{p.pax} guest{p.pax === 1 ? '' : 's'}</span>
                        </td>
                        <td className={`${td} text-xs text-[#5E3D5C]`}>
                          {[p.service_number, p.origin_city && `from ${p.origin_city}`].filter(Boolean).join(' · ') || p.mode}
                        </td>
                        <td className={`${td} text-xs text-[#5E3D5C]`}>
                          {p.pickup_point ? (
                            <span className="flex items-center gap-1"><MapPin size={12} /> {p.pickup_point}</span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className={td}>
                          <StatusPill status={p.status.toUpperCase()} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        })}
    </div>
  )
}
