/**
 * Budget column — total budget, venue/catering/decor allocation split, and a
 * dark "Pending Payments" panel tracking vendor dues ahead of the wedding.
 */
import { Building2, Camera, Check, Flower2, Music, Utensils } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const ALLOCATION = [
  { name: 'Venue', pct: '30%', grow: 30, className: 'bg-[#FFD85F] text-[#303030]' },
  { name: 'Catering', pct: '25%', grow: 25, className: 'bg-[#303030] text-white' },
  { name: 'Decor', pct: '20%', grow: 20, className: 'bg-[#898989] text-white' },
] as const

interface Payment {
  icon: LucideIcon
  title: string
  when: string
  done: boolean
}

const PAYMENTS: Payment[] = [
  { icon: Building2, title: 'Venue Final Payment', when: 'Nov 22 · 10:30', done: true },
  { icon: Utensils, title: 'Catering Advance', when: 'Nov 22 · 14:00', done: true },
  { icon: Flower2, title: 'Decor Balance', when: 'Nov 24 · 09:00', done: false },
  { icon: Camera, title: 'Photo Retainer', when: 'Nov 24 · 13:00', done: false },
  { icon: Music, title: 'DJ & Sound', when: 'Nov 24 · 16:30', done: false },
]

export default function BudgetColumnCard() {
  return (
    <article className="flex flex-col gap-4 rounded-3xl bg-white/60 p-5 shadow-[0_2px_20px_rgba(0,0,0,0.06)] backdrop-blur-3xl lg:h-full lg:min-h-0">
      <header className="flex items-center justify-between">
        <h2 className="text-lg text-[#303030]">Budget</h2>
        <p className="text-4xl text-[#303030]">₹48L</p>
      </header>

      {/* Allocation split — the remaining tail stays open */}
      <div className="flex w-full">
        {ALLOCATION.map((a) => (
          <div
            key={a.name}
            style={{ flexGrow: a.grow, flexBasis: 0 }}
            className="min-w-0 px-0.5"
          >
            <div className="mb-1 truncate text-xs text-[#898989]">{a.pct}</div>
            <div
              className={`flex h-10 items-center justify-center truncate rounded-xl px-1 text-xs ${a.className}`}
            >
              {a.name}
            </div>
          </div>
        ))}
        <div style={{ flexGrow: 25, flexBasis: 0 }} className="px-0.5" aria-hidden="true">
          <div className="mb-1 h-4" />
          <div className="h-10 rounded-xl" />
        </div>
      </div>

      {/* Pending vendor payments */}
      <div className="flex min-h-0 flex-1 flex-col rounded-3xl bg-[#303030] p-5">
        <header className="mb-2 flex items-center justify-between">
          <h3 className="text-lg text-white">Pending Payments</h3>
          <span className="text-base text-[#898989]">2/8</span>
        </header>
        <div className="flex min-h-0 flex-1 flex-col">
          {PAYMENTS.map((p) => (
            <div
              key={p.title}
              className="flex flex-1 items-center gap-3 border-b border-white/5 py-2 last:border-0"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                <p.icon size={13} className="text-white/60" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-sm ${
                    p.done ? 'line-through text-white/30' : 'text-white'
                  }`}
                >
                  {p.title}
                </p>
                <p className="text-xs text-white/30">{p.when}</p>
              </div>
              <div
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                  p.done ? 'bg-[#FFD85F]' : 'border border-white/20'
                }`}
              >
                {p.done && (
                  <Check size={10} strokeWidth={3} className="text-[#303030]" aria-hidden="true" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}
