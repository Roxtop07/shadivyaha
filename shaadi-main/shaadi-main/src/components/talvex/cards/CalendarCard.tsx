/**
 * Wedding-day calendar — month header, day rail (the 24th highlighted),
 * a time grid with dashed ritual columns, and two positioned events:
 * the Haldi ceremony (dark) and the Sangeet rehearsal (light).
 */
const DAYS: { dow: string; n: number; active?: boolean }[] = [
  { dow: 'Mon', n: 22 },
  { dow: 'Tue', n: 23 },
  { dow: 'Wed', n: 24, active: true },
  { dow: 'Thu', n: 25 },
  { dow: 'Fri', n: 26 },
  { dow: 'Sat', n: 27 },
]

const TIMES = ['8:00am', '9:00am', '10:00am', '11:00am'] as const

const HALDI_ATTENDEES = [
  '/images/talvex/av-diya.jpg',
  '/images/talvex/av-arjun.jpg',
  '/images/talvex/av-mira.jpg',
] as const

const SANGEET_ATTENDEES = ['/images/talvex/av-arjun.jpg', '/images/talvex/av-mira.jpg'] as const

function AvatarGroup({ srcs, label }: { srcs: readonly string[]; label: string }) {
  return (
    <div className="flex shrink-0 items-center" aria-label={label}>
      {srcs.map((src, i) => (
        <img
          key={`${src}-${i}`}
          src={src}
          alt=""
          aria-hidden="true"
          className="h-6 w-6 rounded-full border-2 border-white object-cover"
          style={{ marginLeft: i === 0 ? 0 : -6 }}
        />
      ))}
    </div>
  )
}

export default function CalendarCard() {
  return (
    <article className="flex flex-col rounded-3xl bg-white/60 p-5 shadow-[0_2px_20px_rgba(0,0,0,0.06)] backdrop-blur-3xl lg:h-full lg:min-h-0">
      {/* Month header */}
      <header className="mb-3 flex items-center justify-between">
        <span className="text-sm text-[#898989]">October</span>
        <span className="text-base text-[#303030]">November 2024</span>
        <span className="rounded-full border border-[#898989]/25 px-4 py-1 text-sm text-[#303030]">
          December
        </span>
      </header>

      {/* Day rail */}
      <div className="mb-2 ml-14 grid grid-cols-6 gap-1 sm:ml-16">
        {DAYS.map((d) => (
          <div
            key={d.n}
            className={`truncate text-center text-xs ${
              d.active ? 'font-medium text-[#303030]' : 'text-[#898989]'
            }`}
          >
            {d.dow} {d.n}
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="flex h-40 min-h-0 lg:flex-1">
        <div className="flex w-14 shrink-0 flex-col justify-between text-xs text-[#898989] sm:w-16">
          {TIMES.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        <div className="relative grid min-w-0 flex-1 grid-cols-6">
          {/* Dashed ritual columns */}
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="border-l border-dashed border-[#898989]/20 first:border-l-0"
              aria-hidden="true"
            />
          ))}

          {/* Haldi ceremony — morning, dark card, 3 attendees */}
          <div
            className="absolute flex items-center gap-2 overflow-hidden rounded-2xl bg-[#303030] px-3 text-white shadow-md"
            style={{ left: '16.66%', right: '33%', top: '2%', height: '24%' }}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">Haldi Ceremony</p>
              <p className="hidden truncate text-[10px] text-white/60 sm:block">
                Turmeric ritual &amp; blessings
              </p>
            </div>
            <AvatarGroup srcs={HALDI_ATTENDEES} label="3 attendees at the Haldi ceremony" />
          </div>

          {/* Sangeet rehearsal — afternoon, light card, 2 attendees */}
          <div
            className="absolute flex items-center gap-2 overflow-hidden rounded-2xl border border-[#898989]/25 bg-white px-3 shadow-sm"
            style={{ left: '55%', right: '0%', top: '38%', height: '24%' }}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[#303030]">Sangeet Rehearsal</p>
              <p className="hidden truncate text-[10px] text-[#898989] sm:block">
                Choreography &amp; run-through
              </p>
            </div>
            <AvatarGroup srcs={SANGEET_ATTENDEES} label="2 attendees at the Sangeet rehearsal" />
          </div>
        </div>
      </div>
    </article>
  )
}
