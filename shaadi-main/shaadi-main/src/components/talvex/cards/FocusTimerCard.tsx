'use client'

/**
 * Focus timer — a working deep-focus countdown for planning sprints.
 * The yellow arc spans 70% of the ring at a full session and winds down
 * as the seconds tick away; tick marks inside the arc zone stay hidden.
 */
import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

const TOTAL_SECONDS = 155 // 02:35
const RADIUS = 68
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const TICKS = Array.from({ length: 60 }, (_, i) => i)

/** Round to 3 decimals — keeps SSR (JavaScriptCore) and client (V8) trig
 *  output byte-identical so hydration never mismatches on float dust. */
const round3 = (v: number) => Math.round(v * 1000) / 1000

function format(total: number) {
  const m = Math.floor(total / 60)
    .toString()
    .padStart(2, '0')
  const s = (total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function FocusTimerCard() {
  const [seconds, setSeconds] = useState(TOTAL_SECONDS)
  const [running, setRunning] = useState(false)
  const ticking = running && seconds > 0

  useEffect(() => {
    if (!ticking) return
    const id = setInterval(() => {
      setSeconds((s) => Math.max(0, s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [ticking])

  const arcPercent = (seconds / TOTAL_SECONDS) * 70
  const arcLength = (arcPercent / 100) * CIRCUMFERENCE
  const hiddenTicks = Math.round((arcPercent / 100) * 60)

  return (
    <article className="flex flex-col gap-3 rounded-3xl bg-white/60 p-5 shadow-[0_2px_20px_rgba(0,0,0,0.06)] backdrop-blur-3xl lg:h-full lg:min-h-0">
      <h2 className="text-lg text-[#303030]">Focus timer</h2>

      <div className="flex min-h-0 flex-1 items-center justify-center py-1">
        <svg
          viewBox="0 0 180 180"
          className="h-[180px] w-[180px] max-h-full max-w-full"
          role="img"
          aria-label={`Focus timer at ${format(seconds)}, deep focus session`}
        >
          {TICKS.map((i) => {
            if (i < hiddenTicks) return null
            const angle = (i * 6 - 90) * (Math.PI / 180)
            const cos = Math.cos(angle)
            const sin = Math.sin(angle)
            return (
              <line
                key={i}
                x1={round3(90 + (RADIUS - 4) * cos)}
                y1={round3(90 + (RADIUS - 4) * sin)}
                x2={round3(90 + (RADIUS + 4) * cos)}
                y2={round3(90 + (RADIUS + 4) * sin)}
                stroke="#898989"
                strokeOpacity={0.9}
                strokeWidth={1.2}
                strokeLinecap="round"
              />
            )
          })}
          <circle
            cx={90}
            cy={90}
            r={RADIUS}
            fill="none"
            stroke="#FFD85F"
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={`${round3(arcLength)} ${round3(CIRCUMFERENCE - arcLength)}`}
            transform="rotate(-90 90 90)"
          />
          <text x={90} y={93} textAnchor="middle" fontSize={22} fill="#303030">
            {format(seconds)}
          </text>
          <text x={90} y={111} textAnchor="middle" fontSize={10} fill="#898989">
            Deep Focus
          </text>
        </svg>
      </div>

      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={ticking ? 'Focus session running' : 'Start focus session'}
            onClick={() => setRunning(true)}
            className={`flex h-10 w-10 items-center justify-center rounded-full text-[#303030] shadow-sm transition-colors ${
              ticking ? 'bg-[#FFD85F]' : 'bg-white hover:bg-white/90'
            }`}
          >
            <Play size={14} className="translate-x-[1px]" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Pause focus session"
            onClick={() => setRunning(false)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#303030] shadow-sm transition-colors hover:bg-white/90"
          >
            <Pause size={14} aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          aria-label="Reset focus session"
          onClick={() => {
            setRunning(false)
            setSeconds(TOTAL_SECONDS)
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#303030] text-white shadow-sm transition-transform duration-200 hover:scale-105"
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
