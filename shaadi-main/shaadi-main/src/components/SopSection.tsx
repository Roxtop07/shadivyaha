'use client'

import { useState } from 'react'
import { Check, RotateCcw, ArrowRight } from 'lucide-react'

const STEPS = [
  {
    title: 'Flight / Train Landed',
    description: 'Arrival flight or train, terminal and time recorded for every party.',
  },
  {
    title: 'Airport Meet & Greet',
    description: 'Hospitality coordinator stationed with a name placard.',
  },
  {
    title: 'Luggage Loaded',
    description: 'Baggage tags cross-checked against the vehicle manifest.',
  },
  {
    title: 'Chauffeur En Route',
    description: 'Driver details dispatched to the guest on WhatsApp.',
  },
  {
    title: 'Hotel Reception Arrival',
    description: 'Bell desk alerted fifteen minutes before the car arrives.',
  },
  {
    title: 'Key Card Handover',
    description: 'Pre-allocated room key delivered with a welcome drink.',
  },
  {
    title: 'Hamper & Itinerary in Room',
    description: 'Personal itinerary and gift basket verified on arrival.',
  },
]

export default function SopSection() {
  const [done, setDone] = useState<boolean[]>(() => STEPS.map(() => false))
  const completed = done.filter(Boolean).length
  const percent = Math.round((completed / STEPS.length) * 100)
  const allDone = completed === STEPS.length

  const toggle = (i: number) => {
    setDone((prev) => {
      const next = [...prev]
      next[i] = !next[i]
      return next
    })
  }

  const reset = () => setDone(STEPS.map(() => false))

  return (
    <section
      id="sop"
      className="relative z-10 rounded-t-[25px] bg-[#F6E4CF] px-6 py-20 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#321C04]/50">
            Standard Operating Procedure
          </p>
          <h2 className="mt-4 text-3xl font-normal leading-[1.2] text-[#321C04] md:text-4xl">
            The 7-step guest arrival SOP
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#321C04]/70">
            Every party is tracked from touchdown to room delivery with{' '}
            <em className="text-serif-accent not-italic">zero guesswork</em>.
            Tap a step to tick it off, the way coordinators do all day.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <button
              key={step.title}
              type="button"
              onClick={() => toggle(i)}
              aria-pressed={done[i]}
              className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 ${
                done[i]
                  ? 'border-[#D9C4AA] bg-[#D9C4AA]/40'
                  : 'border-[#321C04]/10 bg-white hover:border-[#321C04]/25'
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                  done[i] ? 'bg-[#321C04]' : 'bg-[#321C04]/90'
                }`}
              >
                {done[i] ? (
                  <Check size={16} className="text-[#FFF9F2]" />
                ) : (
                  <span className="text-sm font-semibold text-[#FFF9F2]">
                    {i + 1}
                  </span>
                )}
              </span>
              <span>
                <span className="block text-sm font-medium text-[#321C04]">
                  {step.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#321C04]/60">
                  {step.description}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <p className="text-sm font-medium text-[#321C04]">
                7-step checklist
              </p>
              {allDone ? (
                <span className="rounded-full bg-[#321C04] px-3 py-1 text-xs font-medium text-[#FFF9F2]">
                  ✓ 100% SOP compliant
                </span>
              ) : (
                <span className="text-sm text-[#321C04]/60">
                  {completed}/7 complete
                </span>
              )}
            </div>
            {completed > 0 && (
              <button
                type="button"
                onClick={reset}
                className="flex items-center gap-1.5 text-xs font-medium text-[#321C04]/50 transition-colors hover:text-[#321C04]"
              >
                <RotateCcw size={12} />
                Reset steps
              </button>
            )}
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#D9C4AA]/40">
            <div
              className="h-full rounded-full bg-[#321C04] transition-all duration-500 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>

          <p className="mt-6 text-sm text-[#321C04]/60">
            Coordinators tick each of the seven stages as it happens, so everyone can see where each party is.
          </p>

          <a
            href="#whatsapp"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#321C04] transition-colors hover:text-[#321C04]/60"
          >
            See how guests feel the difference
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
