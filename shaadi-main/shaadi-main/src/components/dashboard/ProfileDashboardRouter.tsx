'use client'

/**
 * ProfileDashboardRouter — renders the dashboard matching the caller's
 * role profile. Every widget is backed by server-scoped data; widgets the
 * caller is not entitled to simply never arrive from the API.
 */

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BedDouble,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  Layers,
  MessageSquare,
  PieChart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { EmptyState, ForbiddenPanel } from '@/components/auth/gates'
import {
  DataTable,
  OperationalCard,
  ProgressBar,
  StatCard,
  StatusPill,
} from '@/components/dashboard/widgets'

type Stats = Record<string, any>

const fmtDate = (v?: string | null) =>
  v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'
const fmtTime = (v?: string | null) =>
  v
    ? new Date(v).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : '-'

const KPI_ICONS: Record<string, any> = {
  guests: Users,
  confirmed: CheckCircle2,
  pending: Clock,
  arrivals: CarFront,
  pickups: CarFront,
  departures: CarFront,
  tasks: Layers,
  decisions: ShieldCheck,
  occupancy: BedDouble,
  rsvpRate: PieChart,
  rsvp: CheckCircle2,
  countdown: Clock,
  users: Users,
  showflow: Sparkles,
}

function KpiGrid({ kpis }: { kpis: Array<{ id: string; label: string; value: string | number; sub?: string }> }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <StatCard key={k.id} label={k.label} value={k.value} sub={k.sub} icon={KPI_ICONS[k.id] || Sparkles} />
      ))}
    </div>
  )
}

function RsvpDistributionPieChart({
  confirmed = 0,
  pending = 0,
  declined = 0,
}: {
  confirmed?: number
  pending?: number
  declined?: number
}) {
  const sum = confirmed + pending + declined
  const total = Math.max(1, sum)
  const confirmedPct = sum > 0 ? Math.round((confirmed / total) * 100) : 0
  const pendingPct = sum > 0 ? Math.round((pending / total) * 100) : 0
  const declinedPct = sum > 0 ? Math.max(0, 100 - confirmedPct - pendingPct) : 0

  const radius = 58
  const strokeWidth = 15
  const circumference = 2 * Math.PI * radius

  const confirmedStroke = (confirmed / total) * circumference
  const pendingStroke = (pending / total) * circumference
  const declinedStroke = (declined / total) * circumference

  const confirmedOffset = 0
  const pendingOffset = -confirmedStroke
  const declinedOffset = -(confirmedStroke + pendingStroke)

  return (
    <OperationalCard title="RSVP Breakdown" icon={PieChart}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-5 py-1">
        <div className="relative flex items-center justify-center shrink-0">
          <svg width="156" height="156" viewBox="0 0 156 156" className="-rotate-90">
            <circle cx="78" cy="78" r={radius} stroke="#FAF6F6" strokeWidth={strokeWidth} fill="transparent" />
            <circle
              cx="78"
              cy="78"
              r={radius}
              stroke="#D97387"
              strokeWidth={strokeWidth}
              strokeDasharray={`${confirmedStroke} ${circumference}`}
              strokeDashoffset={confirmedOffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
            <circle
              cx="78"
              cy="78"
              r={radius}
              stroke="#5E3D5C"
              strokeWidth={strokeWidth}
              strokeDasharray={`${pendingStroke} ${circumference}`}
              strokeDashoffset={pendingOffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
            />
            {declined > 0 && (
              <circle
                cx="78"
                cy="78"
                r={radius}
                stroke="#C6BFC5"
                strokeWidth={strokeWidth}
                strokeDasharray={`${declinedStroke} ${circumference}`}
                strokeDashoffset={declinedOffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-extrabold tracking-tight text-[#281327]">{total}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7D7992]">Total Pax</span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FFF2F0]/60 p-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D97387]" />
              <span className="text-xs font-semibold text-[#281327]">Confirmed</span>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-[#D97387]">{confirmed}</span>
              <span className="text-[10px] text-[#7D7992] ml-1.5 font-medium">({confirmedPct}%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#5E3D5C]" />
              <span className="text-xs font-semibold text-[#281327]">Pending Response</span>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-[#5E3D5C]">{pending}</span>
              <span className="text-[10px] text-[#7D7992] ml-1.5 font-medium">({pendingPct}%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FAF6F6] p-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C6BFC5]" />
              <span className="text-xs font-semibold text-[#7D7992]">Declined / Awaiting</span>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-[#7D7992]">{declined}</span>
              <span className="text-[10px] text-[#7D7992] ml-1.5 font-medium">({declinedPct}%)</span>
            </div>
          </div>
        </div>
      </div>
    </OperationalCard>
  )
}

function OverviewCountdownBanner({ targetDateStr }: { targetDateStr?: string | null }) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
    formattedDate: string
  } | null>(null)

  useEffect(() => {
    // No date, or the wedding has passed: show no countdown rather than a made-up date.
    if (!targetDateStr) {
      setTimeLeft(null)
      return
    }
    const effectiveDate = targetDateStr.includes('T') ? targetDateStr : `${targetDateStr}T10:00:00+05:30`
    const testTime = new Date(effectiveDate).getTime()
    if (isNaN(testTime) || testTime <= Date.now()) {
      setTimeLeft(null)
      return
    }

    const targetDateObj = new Date(effectiveDate)
    const formattedDate = targetDateObj.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

    const calculateTime = () => {
      const targetTime = targetDateObj.getTime()
      const now = Date.now()
      const diff = Math.max(0, targetTime - now)

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds, formattedDate })
    }

    calculateTime()
    const interval = setInterval(calculateTime, 1000)
    return () => clearInterval(interval)
  }, [targetDateStr])

  if (!timeLeft) return null

  return (
    <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FAD3CE] bg-[#FFF2F0] text-[#D97387] shadow-xs">
            <Clock size={20} className="text-[#D97387]" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-bold tracking-tight text-[#281327]" style={{ color: '#281327' }}>
                Wedding Reverse Countdown
              </h4>
              <span className="rounded-full bg-[#FFF2F0] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D97387] border border-[#FAD3CE]" style={{ color: '#D97387' }}>
                Reverse Timer
              </span>
            </div>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#5E3D5C]" style={{ color: '#5E3D5C' }}>
              <span>Event Starts On:</span>
              <strong className="font-semibold text-[#D97387]" style={{ color: '#D97387' }}>{timeLeft.formattedDate}</strong>
              <span className="text-[#7D7992]" style={{ color: '#7D7992' }}>· Celebrations Countdown</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          {/* Days */}
          <div className="flex min-w-[62px] flex-col items-center justify-center rounded-xl border border-[#E5E0E2] bg-[#FAF6F6] px-3 py-2 shadow-2xs">
            <span className="font-mono text-xl font-extrabold leading-none text-[#281327]" style={{ color: '#281327' }}>
              {timeLeft.days}
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#7D7992]" style={{ color: '#7D7992' }}>
              Days
            </span>
          </div>
          <span className="text-base font-bold text-[#D97387]" style={{ color: '#D97387' }}>:</span>

          {/* Hours */}
          <div className="flex min-w-[58px] flex-col items-center justify-center rounded-xl border border-[#E5E0E2] bg-[#FAF6F6] px-2.5 py-2 shadow-2xs">
            <span className="font-mono text-xl font-extrabold leading-none text-[#281327]" style={{ color: '#281327' }}>
              {String(timeLeft.hours).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#7D7992]" style={{ color: '#7D7992' }}>
              Hours
            </span>
          </div>
          <span className="text-base font-bold text-[#D97387]" style={{ color: '#D97387' }}>:</span>

          {/* Minutes */}
          <div className="flex min-w-[58px] flex-col items-center justify-center rounded-xl border border-[#E5E0E2] bg-[#FAF6F6] px-2.5 py-2 shadow-2xs">
            <span className="font-mono text-xl font-extrabold leading-none text-[#281327]" style={{ color: '#281327' }}>
              {String(timeLeft.minutes).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#7D7992]" style={{ color: '#7D7992' }}>
              Mins
            </span>
          </div>
          <span className="text-base font-bold text-[#D97387]" style={{ color: '#D97387' }}>:</span>

          {/* Seconds */}
          <div className="flex min-w-[58px] flex-col items-center justify-center rounded-xl border border-[#FAD3CE] bg-[#FFF2F0] px-2.5 py-2 shadow-2xs">
            <span className="font-mono text-xl font-extrabold leading-none text-[#D97387]" style={{ color: '#D97387' }}>
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#D97387]" style={{ color: '#D97387' }}>
              Secs
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function WeddingHeader({ stats }: { stats: Stats }) {
  const w = stats.wedding
  if (!w) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">{w.name}</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">
          {w.city} · {fmtDate(w.date)}
        </p>
      </div>
      <span className="rounded-full border border-[#E5E0E2] bg-[#FFF2F0] px-3 py-1 text-[11px] font-semibold text-[#5E3D5C]">
        {stats.profile.replaceAll('-', ' ')}
      </span>
    </div>
  )
}

export function ProfileDashboardRouter({ stats }: { stats: Stats }) {
  const { context } = useAuth()

  if (!context) return null

  if (stats?.error) {
    return <EmptyState variant="scope" />
  }

  if (stats?.emptyMessage) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight text-white">Welcome, {context.user.name.split(' ')[0]}</h1>
        <EmptyState variant={context.isGuest ? 'guest' : 'scope'} />
      </div>
    )
  }

  switch (stats?.profile) {
    case 'platform':
      return <PlatformDashboard stats={stats} />
    case 'wedding-admin':
    case 'read-only':
      return <CommandCenterDashboard stats={stats} />
    case 'planner':
      return <PlannerDashboard stats={stats} />
    case 'coordinator':
      return <CoordinatorDashboard stats={stats} />
    case 'department-head':
      return <DepartmentHeadDashboard stats={stats} />
    case 'department-staff':
      return <StaffDashboard stats={stats} />
    case 'travel-manager':
      return <TravelManagerDashboard stats={stats} />
    case 'travel-staff':
      return <TravelStaffDashboard stats={stats} />
    case 'guest':
      return <GuestDashboard stats={stats} />
    default:
      return <ForbiddenPanel />
  }
}

// ---------------- PLATFORM (Super Admin / Platform Admin) ----------------

function PlatformDashboard({ stats }: { stats: Stats }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Platform Operations</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">
          Every wedding, department and system signal with platform-wide scope.
        </p>
      </div>

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <OperationalCard title="Role distribution" className="xl:col-span-1">
          <div className="space-y-3">
            {(stats.roleDistribution ?? []).slice(0, 8).map((r: any) => (
              <div key={r.key}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">{r.name}</span>
                  <span className="text-white/40">{r.count}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-white/70"
                    style={{
                      width: `${Math.min(100, (r.count / Math.max(...stats.roleDistribution.map((x: any) => x.count))) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </OperationalCard>

        <OperationalCard title="Audit activity" className="xl:col-span-2">
          <DataTable
            headers={['Action', 'Actor', 'Resource', 'When']}
            rows={(stats.audit ?? []).slice(0, 8).map((log: any) => [
              <StatusPill key="a" status={log.action} />,
              <span key="b" className="text-white">{log.actor?.name ?? 'System'}</span>,
              <span key="c" className="text-white/50">{log.resource}{log.resourceId ? ` · ${log.resourceId.slice(-6)}` : ''}</span>,
              <span key="d" className="text-white/50">{fmtTime(log.createdAt)}</span>,
            ])}
          />
        </OperationalCard>
      </div>
    </div>
  )
}

// ---------------- WEDDING ADMIN / READ-ONLY: Command Center ----------------

function CommandCenterDashboard({ stats }: { stats: Stats }) {
  const confirmed = Number(stats.kpis?.find((k: any) => k.id === 'confirmed')?.value ?? stats.rsvp?.CONFIRMED ?? 0)
  const pending = Number(stats.kpis?.find((k: any) => k.id === 'pending')?.value ?? stats.rsvp?.PENDING ?? 0)
  const total = Number(stats.kpis?.find((k: any) => k.id === 'guests')?.value ?? (confirmed + pending + Number(stats.rsvp?.DECLINED ?? 0)))
  const declined = Number(stats.rsvp?.DECLINED ?? Math.max(0, total - confirmed - pending))

  return (
    <div className="space-y-6">
      <WeddingHeader stats={stats} />
      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />
      <KpiGrid kpis={stats.kpis} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <RsvpDistributionPieChart confirmed={confirmed} pending={pending} declined={declined} />

        <OperationalCard title="Department readiness" className="xl:col-span-2">
          <div className="space-y-4">
            {(stats.deptReadiness ?? []).map((d: any) => (
              <div key={d.type} className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="w-32 shrink-0 truncate text-sm text-white/70 sm:w-40">{d.name}</span>
                <div className="min-w-16 flex-1"><ProgressBar value={d.readiness} /></div>
                <span className="w-20 shrink-0 text-right text-xs text-white/40 sm:w-24">
                  {d.readiness}% · {d.tasks} tasks
                </span>
              </div>
            ))}
          </div>
        </OperationalCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <OperationalCard title="Showflow progress" className="xl:col-span-1">
          <div className="space-y-3">
            {(stats.schedule ?? []).map((s: any) => (
              <div key={s.id} className="flex items-center gap-3 text-sm">
                <Clock size={14} className="shrink-0 text-white/30" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{s.ceremony}</p>
                  <p className="truncate text-xs text-white/40">{s.cue}</p>
                </div>
                <span className="shrink-0 text-xs text-white/50">{fmtTime(s.startTime).split(',')[1] ?? '-'}</span>
              </div>
            ))}
          </div>
        </OperationalCard>

        <OperationalCard title="Recent activity" className="xl:col-span-2">
          <DataTable
            headers={['Action', 'Actor', 'When']}
            rows={(stats.recentActivity ?? []).map((log: any) => [
              <StatusPill key="a" status={log.action} />,
              <span key="b" className="text-white">{log.actor?.name ?? 'System'}</span>,
              <span key="c" className="text-white/50">{fmtTime(log.createdAt)}</span>,
            ])}
          />
        </OperationalCard>
      </div>
    </div>
  )
}

// ---------------- WEDDING PLANNER ----------------

function PlannerDashboard({ stats }: { stats: Stats }) {
  const confirmed = Number(stats.kpis?.find((k: any) => k.id === 'confirmed')?.value ?? stats.rsvp?.CONFIRMED ?? 0)
  const pending = Number(stats.kpis?.find((k: any) => k.id === 'pending')?.value ?? stats.rsvp?.PENDING ?? 0)
  const total = Number(stats.kpis?.find((k: any) => k.id === 'guests')?.value ?? (confirmed + pending + Number(stats.rsvp?.DECLINED ?? 0)))
  const declined = Number(stats.rsvp?.DECLINED ?? Math.max(0, total - confirmed - pending))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <WeddingHeader stats={stats} />
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70">
          planning &amp; coordination
        </span>
      </div>

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis.filter((k: any) =>
        ['guests', 'confirmed', 'pending', 'arrivals', 'tasks', 'decisions', 'showflow', 'occupancy'].includes(k.id)
      )} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <RsvpDistributionPieChart confirmed={confirmed} pending={pending} declined={declined} />

        <OperationalCard title="Upcoming ceremonies & timeline" className="xl:col-span-2">
          <div className="space-y-3">
            {(stats.schedule ?? []).map((s: any) => (
              <div key={s.id} className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-3">
                <CalendarDays size={15} className="mt-0.5 shrink-0 text-white/40" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white">{s.ceremony}</p>
                  <p className="truncate text-xs text-white/40">{s.cue} · {s.durationMin} min</p>
                </div>
                <span className="shrink-0 text-xs text-white/50">{fmtTime(s.startTime)}</span>
              </div>
            ))}
          </div>
        </OperationalCard>
      </div>

      <OperationalCard title="Department readiness">
        <div className="space-y-4">
          {(stats.deptReadiness ?? []).map((d: any) => (
            <div key={d.type} className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="w-32 shrink-0 truncate text-sm text-white/70 sm:w-40">{d.name}</span>
              <div className="min-w-16 flex-1"><ProgressBar value={d.readiness} /></div>
              <span className="w-14 shrink-0 text-right text-xs text-white/40">{d.readiness}%</span>
            </div>
          ))}
        </div>
      </OperationalCard>
    </div>
  )
}

// ---------------- WEDDING COORDINATOR ----------------

function CoordinatorDashboard({ stats }: { stats: Stats }) {
  const delayed = stats.kpis?.find((k: any) => k.id === 'pickups')?.value ?? ''
  const confirmed = Number(stats.kpis?.find((k: any) => k.id === 'confirmed')?.value ?? stats.rsvp?.CONFIRMED ?? 0)
  const pending = Number(stats.kpis?.find((k: any) => k.id === 'pending')?.value ?? stats.rsvp?.PENDING ?? 0)
  const total = Number(stats.kpis?.find((k: any) => k.id === 'guests')?.value ?? (confirmed + pending + Number(stats.rsvp?.DECLINED ?? 0)))
  const declined = Number(stats.rsvp?.DECLINED ?? Math.max(0, total - confirmed - pending))

  return (
    <div className="space-y-6">
      <WeddingHeader stats={stats} />

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <div className="rounded-2xl border border-[#E5E0E2] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <Sparkles size={16} className="text-[#D97387]" />
          <p className="text-sm text-[#5E3D5C]">Actionable operations for today: live schedule and instant coordination alerts.</p>
        </div>
      </div>

      <KpiGrid kpis={stats.kpis.filter((k: any) => ['arrivals', 'pickups', 'tasks', 'pending'].includes(k.id) || k.id === 'departures')} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <RsvpDistributionPieChart confirmed={confirmed} pending={pending} declined={declined} />

        <OperationalCard title="Today's schedule" className="xl:col-span-2">
          <div className="space-y-3">
            {(stats.schedule ?? []).map((s: any) => (
              <div key={s.id} className="flex items-center gap-3 text-sm">
                <Clock size={14} className="shrink-0 text-white/30" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{s.ceremony}</p>
                  <p className="truncate text-xs text-white/40">{s.cue}</p>
                </div>
                <span className="shrink-0 text-xs text-white/50">{fmtTime(s.startTime)}</span>
              </div>
            ))}
          </div>
        </OperationalCard>
      </div>

      <OperationalCard title="Travel & hospitality alerts">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-3 rounded-xl border border-[#E5E0E2] bg-white p-3 shadow-2xs">
            <CarFront size={16} className="shrink-0 text-[#D97387]" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[#7D7992]">Pickup board</p>
              <p className="font-semibold text-xs text-[#281327] truncate">{delayed || 'On Schedule'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#E5E0E2] bg-white p-3 shadow-2xs">
            <AlertTriangle size={16} className="shrink-0 text-amber-500" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[#7D7992]">Open operational tasks</p>
              <p className="font-semibold text-xs text-[#281327]">{stats.kpis?.find((k: any) => k.id === 'tasks')?.value ?? 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#E5E0E2] bg-white p-3 shadow-2xs">
            <MessageSquare size={16} className="shrink-0 text-[#5E3D5C]" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-[#7D7992]">Minutes &amp; decisions</p>
              <p className="font-semibold text-xs text-[#281327]">{stats.kpis?.find((k: any) => k.id === 'decisions')?.value ?? 0}</p>
            </div>
          </div>
        </div>
      </OperationalCard>
    </div>
  )
}

// ---------------- DEPARTMENT HEAD (adapts to department type) ----------------

function DepartmentHeadDashboard({ stats }: { stats: Stats }) {
  const dept = stats.department
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#281327]">
            {dept?.name ?? 'Department'} Operations
          </h1>
          <p className="mt-0.5 text-sm text-[#7D7992]">
            {stats.wedding?.name ?? ''} · department-scoped board
          </p>
        </div>
        {dept && <StatusPill status={dept.status ?? 'READY'} />}
      </div>

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <OperationalCard title="Open work: my department">
          <DataTable
            headers={['Task', 'Status', 'Priority']}
            rows={(stats.tasks ?? []).slice(0, 8).map((t: any) => [
              <span key="a" className="text-white">{t.title}</span>,
              <StatusPill key="b" status={t.status} />,
              <StatusPill key="c" status={t.priority} />,
            ])}
          />
        </OperationalCard>

        <OperationalCard title="Relevant schedule">
          <div className="space-y-3">
            {(stats.schedule ?? []).map((s: any) => (
              <div key={s.id} className="flex items-center gap-3 text-sm">
                <Clock size={14} className="shrink-0 text-white/30" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{s.ceremony}</p>
                  <p className="truncate text-xs text-white/40">{s.cue}</p>
                </div>
                <span className="shrink-0 text-xs text-white/50">{fmtTime(s.startTime)}</span>
              </div>
            ))}
          </div>
        </OperationalCard>
      </div>
    </div>
  )
}

// ---------------- DEPARTMENT STAFF ----------------

function StaffDashboard({ stats }: { stats: Stats }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">My Tasks</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">
          {stats.department?.name ?? 'Your department'} · only your assigned work
        </p>
      </div>

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <OperationalCard title="Assigned work">
          {stats.tasks?.length ? (
            <DataTable
              headers={['Task', 'Status', 'Priority', 'Due']}
              rows={stats.tasks.map((t: any) => [
                <span key="a" className="text-white">{t.title}</span>,
                <StatusPill key="b" status={t.status} />,
                <StatusPill key="c" status={t.priority} />,
                <span key="d" className="text-white/50">{fmtTime(t.dueAt)}</span>,
              ])}
            />
          ) : (
            <EmptyState variant="staff" />
          )}
        </OperationalCard>

        <div className="space-y-4">
          <OperationalCard title="Today's schedule">
            <div className="space-y-3">
              {(stats.schedule ?? []).map((s: any) => (
                <div key={s.id} className="flex items-center gap-3 text-sm">
                  <Clock size={14} className="shrink-0 text-white/30" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{s.ceremony}</p>
                    <p className="truncate text-xs text-white/40">{s.cue}</p>
                  </div>
                  <span className="shrink-0 text-xs text-white/50">{fmtTime(s.startTime)}</span>
                </div>
              ))}
            </div>
          </OperationalCard>

          <OperationalCard title="Notifications">
            <div className="space-y-3">
              {(stats.announcements ?? []).map((a: any) => (
                <div key={a.id} className="rounded-xl bg-white/[0.03] p-3">
                  <p className="text-sm font-medium text-white">{a.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/50">{a.body}</p>
                </div>
              ))}
              {(stats.announcements ?? []).length === 0 && (
                <p className="text-sm text-white/40">Nothing new.</p>
              )}
            </div>
          </OperationalCard>
        </div>
      </div>
    </div>
  )
}

// ---------------- TRAVEL MANAGER ----------------

function TravelManagerDashboard({ stats }: { stats: Stats }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Travel &amp; Fleet</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">{stats.wedding?.name} · transport operations</p>
      </div>

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis} />

      <OperationalCard title="Upcoming arrivals & departures">
        <DataTable
          headers={['Guest', 'Route', 'When', 'Vehicle', 'Status']}
          rows={(stats.upcoming ?? []).map((p: any) => [
            <span key="a" className="text-white">{p.guest?.name}</span>,
            <span key="b" className="text-white/50">{p.location}</span>,
            <span key="c" className="text-white/50">{fmtTime(p.pickupAt)}</span>,
            <span key="d" className="text-white/50">{p.vehicle?.label ?? 'Unassigned'}</span>,
            <StatusPill key="e" status={p.status} />,
          ])}
        />
      </OperationalCard>
    </div>
  )
}

// ---------------- TRAVEL STAFF ----------------

function TravelStaffDashboard({ stats }: { stats: Stats }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Pickups &amp; Transport</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">Only the runs assigned to you</p>
      </div>

      <OverviewCountdownBanner targetDateStr={stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis} />

      <OperationalCard title="My pickups">
        <DataTable
          headers={['Guest', 'Contact', 'Route', 'When', 'Vehicle', 'Status']}
          rows={(stats.pickups ?? []).map((p: any) => [
            <span key="a" className="text-white">{p.guest?.name}</span>,
            <span key="b" className="text-white/50">{p.guest?.phone}</span>,
            <span key="c" className="text-white/50">{p.location}</span>,
            <span key="d" className="text-white/50">{fmtTime(p.pickupAt)}</span>,
            <span key="e" className="text-white/50">{p.vehicle?.label ?? 'Pending'}</span>,
            <StatusPill key="f" status={p.status} />,
          ])}
        />
      </OperationalCard>
    </div>
  )
}

// ---------------- GUEST ----------------

function GuestDashboard({ stats }: { stats: Stats }) {
  const g = stats.guest
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">
          Welcome, {g?.guest?.name?.split(' ')[0] ?? 'Guest'}
        </h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">
          {g?.wedding?.name} · {g?.wedding?.city}
        </p>
      </div>

      <OverviewCountdownBanner targetDateStr={g?.wedding?.date || stats.wedding?.date} />

      <KpiGrid kpis={stats.kpis} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <OperationalCard title="Announcements">
          <div className="space-y-3">
            {(g?.announcements ?? []).map((a: any) => (
              <div key={a.id} className="rounded-xl bg-white/[0.03] p-3">
                <p className="text-sm font-medium text-white">{a.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-white/50">{a.body}</p>
                <p className="mt-2 text-[11px] text-white/30">{fmtTime(a.sentAt)}</p>
              </div>
            ))}
            {(g?.announcements ?? []).length === 0 && (
              <p className="text-sm text-white/40">No announcements yet.</p>
            )}
          </div>
        </OperationalCard>

        <OperationalCard title="Wedding schedule">
          <div className="space-y-3">
            {(g?.schedule ?? []).map((s: any) => (
              <div key={s.id} className="flex items-center gap-3 text-sm">
                <CheckCircle2 size={14} className="shrink-0 text-white/30" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{s.ceremony}</p>
                  <p className="truncate text-xs text-white/40">{s.cue}</p>
                </div>
                <span className="shrink-0 text-xs text-white/50">{fmtTime(s.startTime)}</span>
              </div>
            ))}
          </div>
        </OperationalCard>
      </div>
    </div>
  )
}
