/**
 * Activity — planning hours logged across the week as a rounded bar chart.
 * Friday (the site-visit day) is the tall yellow bar with an always-on
 * annotation pill floating just above it.
 */
import { ArrowUpRight } from 'lucide-react'
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis } from 'recharts'

const WEEK = [
  { day: 'S', hrs: 3.5 },
  { day: 'M', hrs: 5.0 },
  { day: 'T', hrs: 4.2 },
  { day: 'W', hrs: 6.0 },
  { day: 'T', hrs: 4.8 },
  { day: 'F', hrs: 7.2 },
  { day: 'S', hrs: 2.0 },
]

export default function ActivityCard() {
  return (
    <article className="flex flex-col gap-3 rounded-3xl bg-white/60 p-5 shadow-[0_2px_20px_rgba(0,0,0,0.06)] backdrop-blur-3xl lg:h-full lg:min-h-0">
      <header className="flex items-center justify-between">
        <h2 className="text-lg text-[#303030]">Activity</h2>
        <button
          type="button"
          aria-label="Open activity details"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#303030] shadow-sm transition-colors hover:bg-white/90"
        >
          <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      </header>

      <div className="flex items-center gap-3">
        <p className="text-4xl text-[#303030]">6.1 h</p>
        <p className="text-xs leading-snug text-[#898989]">
          Planning hrs
          <br />
          this week
        </p>
      </div>

      <div className="relative h-48 min-h-0 lg:h-auto lg:flex-1">
        {/* Friday annotation — 7.2 h = 7 h 12 m, always visible */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[78.6%] top-0 z-10 -translate-x-1/2 rounded-full bg-[#FFD85F] px-3 py-1 text-xs font-medium whitespace-nowrap text-[#303030] shadow-md"
        >
          7h 12m
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={WEEK} margin={{ top: 20, right: 0, left: 0, bottom: 0 }} barCategoryGap="30%">
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={{ fill: '#898989', fontSize: 11, fontFamily: '"Sofia Pro Regular", sans-serif' }}
            />
            <Bar dataKey="hrs" radius={[6, 6, 6, 6]} isAnimationActive={false}>
              {WEEK.map((entry, i) => (
                <Cell key={`${entry.day}-${i}`} fill={i === 5 ? '#FFD85F' : '#303030'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
