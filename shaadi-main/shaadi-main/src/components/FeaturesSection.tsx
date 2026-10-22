'use client'

import { useEffect, useRef, useState } from 'react'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'

const FEATURES = [
  {
    title: 'Every guest, gently guided',
    description:
      'From touchdown to room key, each party glides through a quiet seven-step arrival: meet and greet, luggage, chauffeur, hamper, with no phone calls and no guesswork.',
    image: '/images/hero-palace.jpg',
    alt: 'A royal Rajasthani palace glowing at dusk in Jaipur',
  },
  {
    title: 'One calm source of truth',
    description:
      'Flights, trains, drivers, and rooms live on a single board. Every change is saved to one shared board, so families and planners see the same picture.',
    image: '/images/sangeet.jpg',
    alt: 'A sangeet stage lit with warm golden lights under the stars',
  },
  {
    title: 'RSVPs that answer themselves',
    description:
      'Guests reply YES or NO on WhatsApp (haan works too) and their RSVP updates on the guest list. Reminders go out in bulk, so there are no lists to merge.',
    image: '/images/mehendi.jpg',
    alt: 'A mehendi courtyard dressed with marigolds and silk cushions',
  },
  {
    title: 'Every ritual, beautifully staged',
    description:
      'Ceremony cards carry dress codes, colour palettes, and live timing: from a baradari mehendi at three to pheras under a floral canopy, so guests always arrive prepared.',
    image: '/images/brunch.jpg',
    alt: 'A farewell brunch laid out on the palace lawns',
  },
]

const FEATURES_BG = '/images/pheras.jpg'

export default function FeaturesSection() {
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const [revealed, setRevealed] = useState<boolean[]>(() =>
    FEATURES.map(() => false)
  )
  const [active, setActive] = useState(0)

  useEffect(() => {
    const observers: IntersectionObserver[] = []

    cardRefs.current.forEach((el, i) => {
      if (!el) return

      // Reveal animation: once a card is 15% visible it slides in and stays.
      const revealObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setRevealed((prev) => {
              if (prev[i]) return prev
              const next = [...prev]
              next[i] = true
              return next
            })
          }
        },
        { threshold: 0.15 }
      )

      // Active detection: the card that is 60% visible highlights its nav item.
      const activeObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(i)
        },
        { threshold: 0.6 }
      )

      revealObserver.observe(el)
      activeObserver.observe(el)
      observers.push(revealObserver, activeObserver)
    })

    return () => observers.forEach((o) => o.disconnect())
  }, [])

  const scrollToCard = (i: number) => {
    cardRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section
      id="features"
      className="px-5 py-20 md:px-10 md:py-40 lg:px-16 lg:py-48"
    >
      {/* Fixed background image behind the scrolling content */}
      <div aria-hidden="true" className="fixed inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${FEATURES_BG}")` }}
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      <div className="lg:grid lg:grid-cols-[400px_1fr] lg:gap-24 xl:grid-cols-[460px_1fr] xl:gap-48">
        {/* Left column — sticky on desktop */}
        <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:py-32">
          <div>
            <h2 className="text-2xl font-normal leading-[1.2] text-white sm:text-3xl lg:text-[46px]">
              Logistics that flow with the wedding, not over it
            </h2>

            <nav
              aria-label="Feature navigation"
              className="mt-10 hidden flex-col gap-2 lg:flex"
            >
              {FEATURES.map((feature, i) => (
                <button
                  key={feature.title}
                  type="button"
                  onClick={() => scrollToCard(i)}
                  aria-current={active === i}
                  className={`rounded-xl bg-black/20 px-4 py-3 text-left text-sm font-medium transition-colors duration-200 ${
                    active === i ? 'text-white' : 'text-white/40'
                  }`}
                >
                  {feature.title}
                </button>
              ))}
            </nav>
          </div>

          <div className="hidden lg:block">
            <p className="text-sm font-medium text-white">
              No scattered sheets. No missed pickups. Just your wedding, gently
              orchestrated.
            </p>
            <button
              type="button"
              className="mt-4 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors duration-200 hover:bg-white/90"
            >
              Book a demo
            </button>
          </div>
        </div>

        {/* Right column — scrolling cards */}
        <div className="mt-12 flex flex-col gap-8 overflow-x-clip md:gap-12 lg:mt-0">
          {FEATURES.map((feature, i) => (
            <article
              key={feature.title}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              className={`rounded-3xl bg-black/20 p-6 backdrop-blur-sm transition-all duration-700 ease-out md:p-10 ${
                revealed[i]
                  ? 'translate-x-0 opacity-100'
                  : 'translate-x-16 opacity-0'
              }`}
            >
              <ShadiVyahaLogo size={44} variant="light" />

              <h3 className="mt-6 text-xl font-medium text-white md:text-2xl">
                {feature.title}
              </h3>

              <div className="mt-6 aspect-video overflow-hidden rounded-2xl bg-black/30">
                <img
                  src={feature.image}
                  alt={feature.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="mt-6 text-sm font-medium leading-relaxed text-white/60 md:text-base">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
