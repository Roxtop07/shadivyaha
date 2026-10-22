'use client'

/**
 * Templates — Ready-made operational WhatsApp broadcast and checklist templates
 * with 1-click copy, category filters, and Cherry Blossom styling.
 */

import { useState } from 'react'
import {
  Check,
  Copy,
  LayoutTemplate,
  MessageSquare,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel } from '@/components/auth/gates'

const TEMPLATES = [
  { name: 'Royal Guest Welcome Broadcast', body: 'Namaste {GUEST}! Welcome to the royal wedding celebration in {CITY}. Palace gates open at {TIME}. Your suite keys and itinerary await at the hospitality concierge desk.', category: 'WhatsApp' },
  { name: 'Airport Pickup & Chauffeur Assignment', body: 'Dear {GUEST}, your dedicated chauffeur {DRIVER} ({VEHICLE}) will receive you at {LOCATION} upon arrival at {TIME}. Contact chauffeur directly: {PHONE}.', category: 'Travel' },
  { name: 'RSVP Ceremony Confirmation Reminder', body: 'Namaste {GUEST}! We are holding your seats for {CEREMONY}. Please reply YES to confirm your attendance or NO with your heartfelt regrets.', category: 'WhatsApp' },
  { name: 'Sangeet Dress Code & Curfew Note', body: 'Tonight is the royal Sangeet celebration! Dress code: Golden hour glam / jewel tones. House doors open at 7:00 PM; grand couple entry begins at 7:30 PM sharp.', category: 'Broadcast' },
  { name: 'VIP Mandap Darshan Slot', body: 'Respected {GUEST}, your private {RITUAL} darshan is scheduled for {TIME}. Kindly present this pass at the North VIP Portico entrance.', category: 'VIP' },
  { name: 'Daily Department Standup Briefing', body: 'Department: {DEPARTMENT}\nLead: {LEAD}\nBlockers: {BLOCKERS}\nImmediate Action Needed: {ASKS}', category: 'Ops' },
]

export default function TemplatesPage() {
  const { loading, can } = useAuth()
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const [selectedCat, setSelectedCat] = useState('ALL')

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl border border-[#E5E0E2] bg-[#FFF2F0]" />
        ))}
      </div>
    )
  }

  if (!can('templates.view')) return <ForbiddenPanel permission="templates.view" />

  const categories = ['ALL', 'WhatsApp', 'Travel', 'Broadcast', 'VIP', 'Ops']

  const filtered = selectedCat === 'ALL' ? TEMPLATES : TEMPLATES.filter((t) => t.category === selectedCat)

  const copyTemplate = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#281327]">Operational Templates</h1>
          <p className="mt-1 text-sm text-[#7D7992]">
            Ready-made operational broadcasts, WhatsApp reminders, and chauffeur alerts
          </p>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setSelectedCat(c)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              selectedCat === c
                ? 'border border-[#D97387] bg-[#D97387] text-white shadow-xs'
                : 'border border-[#E5E0E2] bg-white text-[#5E3D5C] hover:border-[#D97387]/40 hover:bg-[#FFF2F0] hover:text-[#281327]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {filtered.map((t, idx) => (
          <div
            key={t.name}
            className="rounded-3xl border border-[#E5E0E2] bg-white p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 border-b border-[#E5E0E2] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF2F0] text-[#D97387] border border-[#FAD3CE]">
                    <LayoutTemplate size={16} />
                  </span>
                  <h2 className="text-sm font-bold text-[#281327]">{t.name}</h2>
                </div>
                <span className="rounded-full bg-[#FFF2F0] px-2.5 py-0.5 text-[11px] font-bold text-[#D97387] border border-[#FAD3CE]">
                  {t.category}
                </span>
              </div>

              <p className="mt-3.5 rounded-2xl bg-[#FFF9F9] p-3.5 text-xs leading-relaxed text-[#5E3D5C] border border-[#E5E0E2]/60 font-mono">
                {t.body}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-end pt-2 border-t border-[#E5E0E2]/50">
              <button
                type="button"
                onClick={() => copyTemplate(t.body, idx)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0E2] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FFF2F0] hover:text-[#281327] transition-colors"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
