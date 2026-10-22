'use client'

/**
 * Wedding files accordion — bridal registry, photography gear (expanded by
 * default with a gear thumbnail), travel & stay, and perks & gifts.
 */
import { useState } from 'react'
import { ChevronDown, ChevronUp, MoreVertical } from 'lucide-react'

interface Item {
  title: string
  detail?: string
  gear?: boolean
}

const ITEMS: Item[] = [
  { title: 'Bridal Registry', detail: 'Registry live · 18 of 42 gifts purchased' },
  { title: 'Photography Gear', gear: true },
  { title: 'Travel & Stay', detail: '42 guests · 3 hotels · Jaipur room block' },
  { title: 'Perks & Gifts', detail: 'Sangeet goodie bags · 240 units to pack' },
]

export default function AccordionCard() {
  const [open, setOpen] = useState<string | null>('Photography Gear')

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white/60 shadow-[0_2px_20px_rgba(0,0,0,0.06)] backdrop-blur-3xl lg:h-full lg:min-h-0 lg:overflow-y-auto">
      {ITEMS.map((item, i) => {
        const isOpen = open === item.title
        return (
          <div key={item.title} className={i === 0 ? '' : 'border-t border-[#898989]/15'}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : item.title)}
              className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-[#898989]/8"
            >
              <span className="text-sm text-[#303030]">{item.title}</span>
              {isOpen ? (
                <ChevronUp size={15} className="shrink-0 text-[#898989]" aria-hidden="true" />
              ) : (
                <ChevronDown size={15} className="shrink-0 text-[#898989]" aria-hidden="true" />
              )}
            </button>

            {isOpen && item.gear && (
              <div className="flex items-center gap-3 border-t border-[#898989]/15 px-5 pb-4">
                <img
                  src="/images/talvex/gear-camera.jpg"
                  alt="Sony A7 IV camera with G-Master lens"
                  className="h-10 w-12 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-[#303030]">Sony A7 IV</p>
                  <p className="truncate text-xs text-[#898989]">G-Master Kit</p>
                </div>
                <button
                  type="button"
                  aria-label="More options for photography gear"
                  className="shrink-0 text-[#898989] transition-colors hover:text-[#303030]"
                >
                  <MoreVertical size={15} aria-hidden="true" />
                </button>
              </div>
            )}

            {isOpen && item.detail && (
              <div className="border-t border-[#898989]/15 px-5 pb-4 pt-3 text-xs leading-relaxed text-[#898989]">
                {item.detail}
              </div>
            )}
          </div>
        )
      })}
    </article>
  )
}
