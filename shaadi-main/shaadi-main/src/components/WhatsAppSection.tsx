'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Check, CheckCheck, RotateCcw } from 'lucide-react'

type Msg = { id: number; from: 'bot' | 'guest'; text: string }

const BOT_INTRO =
  "Namaste Rajesh Malhotra ji! Kindly confirm your attendance for Aarav & Ananya's wedding celebrations. Reply YES or NO."

const FLOWS = {
  yes: {
    guest: 'Namaste! YES, all 4 of us will attend all functions.',
    bot: '✨ Thank you, Rajesh ji! Your attendance is confirmed for 4 guests. Your itinerary is ready on your portal.',
  },
  no: {
    guest: "Namaste! Unfortunately, we won't be able to make it this time.",
    bot: '✨ Thank you for letting us know, Rajesh ji. Your response has been recorded. Please reach out if your plans change.',
  },
} as const

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const CHECKLIST = [
  'Bulk RSVP reminders with delivery tracking',
  'One-click coordinator chat via WhatsApp Web',
  'Room alerts with hotel, room number and check-in time',
]

export default function WhatsAppSection() {
  const [messages, setMessages] = useState<Msg[]>([
    { id: 0, from: 'bot', text: BOT_INTRO },
  ])
  const [typing, setTyping] = useState<'bot' | 'guest' | null>(null)
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)
  const idRef = useRef(1)

  useEffect(() => {
    const el = chatRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const play = async (variant: 'yes' | 'no') => {
    if (playing || finished) return
    setPlaying(true)

    setTyping('guest')
    await sleep(1000)
    setTyping(null)
    setMessages((m) => [
      ...m,
      { id: idRef.current++, from: 'guest', text: FLOWS[variant].guest },
    ])

    await sleep(500)
    setTyping('bot')
    await sleep(1300)
    setTyping(null)
    setMessages((m) => [
      ...m,
      { id: idRef.current++, from: 'bot', text: FLOWS[variant].bot },
    ])

    setFinished(true)
    setPlaying(false)
  }

  const reset = () => {
    setMessages([{ id: 0, from: 'bot', text: BOT_INTRO }])
    setTyping(null)
    setFinished(false)
    setPlaying(false)
  }

  return (
    <section id="whatsapp" className="mb-[-25px] bg-[#1F1003] px-6 pb-24 pt-20 md:pb-32 md:pt-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left — copy */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D9C4AA]/70">
            Live Meta Cloud API & Inbound Webhooks
          </p>
          <h2 className="mt-4 text-3xl font-normal leading-[1.2] text-white md:text-4xl">
            Two-way WhatsApp automation & an instant RSVP bot
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/60">
            Send one-click invitations, room-key notes, and chauffeur alerts on
            WhatsApp. When guests{' '}
            <em className="text-serif-accent not-italic text-white/80">
              reply naturally
            </em>
            , the bot reads every message and updates the manifest instantly.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#D9C4AA]/40">
                  <Check size={12} className="text-[#D9C4AA]" />
                </span>
                <span className="text-sm font-medium text-white/70">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right — example conversation */}
        <div className="mx-auto w-full max-w-md">
          <p className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#D9C4AA]/70">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#34B37A]" />
            Example: how a guest replies
          </p>

          <div className="overflow-hidden rounded-3xl bg-[#ECE5DD] shadow-2xl border border-white/10">
            {/* Chat header */}
            <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white">
                <MessageCircle size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold tracking-wide text-white">
                  ShadiVyaha Bot
                </p>
                <p className="flex items-center gap-1.5 text-xs text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  online
                </p>
              </div>
            </div>

            {/* Chat body (Zero scrollbar) */}
            <div
              ref={chatRef}
              className="flex h-80 flex-col gap-3.5 overflow-y-auto bg-[#EFEAE2] p-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.from === 'guest' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                      m.from === 'guest'
                        ? 'rounded-2xl rounded-tr-xs bg-[#D9FDD3] text-[#111B21]'
                        : 'rounded-2xl rounded-tl-xs bg-white text-[#111B21] border border-neutral-200/50'
                    }`}
                  >
                    {m.text}
                    {m.from === 'bot' && (
                      <span className="mt-1 flex items-center justify-end gap-1">
                        <CheckCheck size={14} className="text-[#53BDEB]" />
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {typing && (
                <div
                  className={`flex ${
                    typing === 'guest' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 rounded-2xl px-4 py-3 ${
                      typing === 'guest'
                        ? 'rounded-tr-xs bg-[#D9FDD3]'
                        : 'rounded-tl-xs bg-white shadow-xs'
                    }`}
                  >
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#111B21]/50"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-2 border-t border-neutral-300/60 bg-[#F0F2F5] px-4 py-3">
              <button
                type="button"
                onClick={() => play('yes')}
                disabled={playing || finished}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#00A884] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#008f6f] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Check size={13} strokeWidth={2.5} />
                Show a “YES (4 guests)” reply
              </button>
              <button
                type="button"
                onClick={() => play('no')}
                disabled={playing || finished}
                className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Show a “NO” reply
              </button>
              {finished && (
                <button
                  type="button"
                  onClick={reset}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 transition-colors hover:text-neutral-900"
                >
                  <RotateCcw size={12} />
                  Reset demo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
