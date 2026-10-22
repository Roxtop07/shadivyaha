'use client'

/**
 * The wedding timeline: ceremonies and important (urgent / high) open tasks,
 * grouped by day. Used full-size on /dashboard/timeline and compact on the
 * hospitality desk.
 */

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, CalendarDays, Clock, ListChecks, MapPin, Shirt, Sparkles } from 'lucide-react'
import { backendClient, type TimelineEntry } from '@/lib/api/backendClient'
import { errorText } from '@/components/desk/ui'

const dayFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

function dayLabel(day?: string | null) {
  if (!day) return 'No date yet'
  const d = new Date(`${day}T00:00:00`)
  return Number.isNaN(d.getTime()) ? day : dayFmt.format(d)
}

function timeLabel(entry: TimelineEntry) {
  const when = entry.kind === 'ceremony' ? entry.starts_at : entry.at
  return when ? timeFmt.format(new Date(when)) : ''
}

const PRIORITY_STYLE: Record<string, string> = {
  urgent: 'bg-red-100 text-red-800 border-red-200',
  high: 'bg-amber-100 text-amber-900 border-amber-200',
}

export default function TimelinePanel({
  weddingId,
  compact = false,
  reloadKey = 0,
  onEditCeremony,
}: {
  weddingId: string
  compact?: boolean
  reloadKey?: number
  onEditCeremony?: (entry: TimelineEntry) => void
}) {
  const [entries, setEntries] = useState<TimelineEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!weddingId) return
    setLoading(true)
    setError(null)
    try {
      setEntries(await backendClient.admin.getTimeline(weddingId))
    } catch (err) {
      setError(errorText(err, 'Could not load the timeline.'))
    } finally {
      setLoading(false)
    }
  }, [weddingId])

  useEffect(() => {
    void load()
  }, [load, reloadKey])

  if (loading) return <p className="p-4 text-sm text-[#7D7992]">Loading timeline…</p>
  if (error)
    return (
      <div role="alert" className="rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">
        {error}{' '}
        <button type="button" onClick={() => void load()} className="font-semibold underline">
          Try again
        </button>
      </div>
    )
  if (entries.length === 0)
    return (
      <p className="rounded-xl border border-dashed border-[#E5E0E2] bg-[#FFF9F9] p-6 text-center text-sm text-[#7D7992]">
        Nothing on the timeline yet. Add ceremonies, and mark key tasks as urgent or high to see them here.
      </p>
    )

  const shown = compact ? entries.slice(0, 8) : entries
  const days: { day: string | null; items: TimelineEntry[] }[] = []
  for (const e of shown) {
    const key = e.day ?? null
    const last = days[days.length - 1]
    if (last && last.day === key) last.items.push(e)
    else days.push({ day: key, items: [e] })
  }

  return (
    <ol className="space-y-5" aria-label="Wedding timeline">
      {days.map(({ day, items }) => (
        <li key={day ?? 'none'}>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5E3D5C]">
            <CalendarDays size={13} className="text-[#D97387]" /> {dayLabel(day)}
          </h3>
          <ul className="space-y-2 border-l-2 border-[#FAD3CE] pl-4">
            {items.map((e) => (
              <li
                key={`${e.kind}-${e.id}`}
                className={`relative rounded-xl border p-3 ${
                  e.kind === 'ceremony' ? 'border-[#D97387]/30 bg-[#FFF2F0]' : 'border-[#E5E0E2] bg-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[23px] top-4 h-3 w-3 rounded-full border-2 border-white ${
                    e.kind === 'ceremony' ? 'bg-[#D97387]' : e.is_overdue ? 'bg-red-500' : 'bg-amber-500'
                  }`}
                />
                <div className="flex flex-wrap items-center gap-2">
                  {e.kind === 'ceremony' ? (
                    <Sparkles size={14} className="text-[#D97387]" />
                  ) : (
                    <ListChecks size={14} className="text-amber-700" />
                  )}
                  <span className="text-sm font-semibold text-[#281327]">{e.title}</span>
                  {timeLabel(e) && (
                    <span className="flex items-center gap-1 text-xs text-[#7D7992]">
                      <Clock size={12} /> {timeLabel(e)}
                    </span>
                  )}
                  {e.kind === 'task' && e.priority && (
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLE[e.priority] ?? ''}`}>
                      {e.priority}
                    </span>
                  )}
                  {e.is_overdue && (
                    <span className="flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <AlertTriangle size={10} /> Overdue
                    </span>
                  )}
                  {e.kind === 'ceremony' && e.is_guest_visible === false && (
                    <span className="rounded-full bg-[#281327] px-2 py-0.5 text-[10px] font-semibold text-white">Family only</span>
                  )}
                </div>
                {!compact && (
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#7D7992]">
                    {e.venue && (
                      <span className="flex items-center gap-1">
                        <MapPin size={12} /> {e.venue}
                      </span>
                    )}
                    {e.dress_code && (
                      <span className="flex items-center gap-1">
                        <Shirt size={12} /> {e.dress_code}
                      </span>
                    )}
                    {e.kind === 'task' && (
                      <span>
                        {[e.department, e.assignee_name && `Owner: ${e.assignee_name}`, e.ceremony_name && `For ${e.ceremony_name}`]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                )}
                {!compact && e.kind === 'ceremony' && onEditCeremony && (
                  <button
                    type="button"
                    onClick={() => onEditCeremony(e)}
                    className="mt-2 text-xs font-semibold text-[#D97387] hover:underline"
                  >
                    Edit ceremony
                  </button>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
      {compact && entries.length > shown.length && (
        <li className="text-xs text-[#7D7992]">
          {entries.length - shown.length} more on the{' '}
          <a href="/dashboard/timeline" className="font-semibold text-[#D97387] hover:underline">
            full timeline
          </a>
        </li>
      )}
    </ol>
  )
}
