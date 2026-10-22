'use client'

/**
 * Welcome row — greeting for the wedding lead, a proportional segment bar
 * splitting the celebration week across rituals, and three live stat blocks.
 */
import { useSyncExternalStore } from 'react'
import { Briefcase, Camera, Users } from 'lucide-react'

interface Segment {
  name: string
  share: string
  grow: number
  className: string
  hatch?: boolean
}

/** Share of the celebration week — Haldi, Mehndi, the big day, and Vidaai. */
const SEGMENTS: Segment[] = [
  { name: 'Haldi', share: '15%', grow: 15, className: 'bg-[#303030] text-white' },
  { name: 'Mehndi', share: '15%', grow: 15, className: 'bg-[#FFD85F] text-[#303030]' },
  {
    name: 'Shaadi Day',
    share: '60%',
    grow: 60,
    className: 'text-[#303030]',
    hatch: true,
  },
  { name: 'Vidaai', share: '10%', grow: 10, className: 'border border-[#898989]/40 bg-white/60 text-[#303030]' },
]

const STATS = [
  { icon: Users, value: '248', label: 'Guests' },
  { icon: Briefcase, value: '32', label: 'Vendors' },
  { icon: Camera, value: '1,203', label: 'Photos' },
] as const

function subscribeNoop() {
  return () => {}
}

/** Time-aware greeting, read client-side (server snapshot stays neutral). */
function getGreeting() {
  const hour = new Date().getHours()
  if (hour >= 17) return 'Good evening'
  if (hour >= 12) return 'Good afternoon'
  return 'Good morning'
}

export default function WelcomeRow() {
  const greeting = useSyncExternalStore(subscribeNoop, getGreeting, () => 'Good morning')

  return (
    <section className="mb-4 flex w-full flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="min-w-0 flex-[3]">
        <h1 className="text-3xl leading-tight tracking-tight text-[#303030] sm:text-4xl lg:text-5xl">
          {greeting}, Kabir
        </h1>

        {/* Ritual split of the celebration week */}
        <div
          className="mt-3 flex w-full"
          role="img"
          aria-label="Celebration week split: Haldi 15%, Mehndi 15%, Shaadi Day 60%, Vidaai 10%"
        >
          {SEGMENTS.map((s) => (
            <div
              key={s.name}
              style={{ flexGrow: s.grow, flexBasis: 0 }}
              className="px-0.5 sm:px-1"
            >
              <div className="mb-1 text-xs text-[#303030]">{s.share}</div>
              <div
                className={`rounded-full whitespace-nowrap px-2.5 py-2 text-xs sm:px-3 sm:text-sm ${s.className}`}
                style={
                  s.hatch
                    ? {
                        backgroundImage:
                          'repeating-linear-gradient(-45deg, #e5e5e5 0px, #e5e5e5 2px, #f5f5f5 2px, #f5f5f5 10px)',
                        border: '1px solid #ddd',
                      }
                    : undefined
                }
              >
                {s.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wedding vitals */}
      <div className="flex flex-[2] gap-6 sm:justify-end sm:gap-8">
        {STATS.map((s) => (
          <div key={s.label} className="min-w-0 flex-1 sm:flex-none">
            <div className="mb-1 w-fit rounded-lg bg-[#898989]/15 p-1.5">
              <s.icon size={14} className="text-[#898989]" aria-hidden="true" />
            </div>
            <div className="text-3xl leading-none text-[#303030] sm:text-4xl lg:text-5xl">
              {s.value}
            </div>
            <div className="mt-1 text-xs text-[#303030]">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
