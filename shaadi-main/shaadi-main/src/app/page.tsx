'use client'

import { motion, MotionConfig } from 'motion/react'
import Navbar from '@/components/Navbar'
import AboutSection from '@/components/AboutSection'
import FeaturesSection from '@/components/FeaturesSection'
import SopSection from '@/components/SopSection'
import WhatsAppSection from '@/components/WhatsAppSection'
import CtaSection from '@/components/CtaSection'
import SiteFooter from '@/components/SiteFooter'
import WhatsAppButton from '@/components/WhatsAppButton'

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-screen flex-col">
        {/* SECTION 1: CINEMATIC HERO */}
        <section className="relative mb-[-25px] min-h-screen overflow-hidden">
          <motion.img
            src="/images/hero-palace.jpg"
            alt="A royal Rajasthani palace glowing at dusk in Jaipur"
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 9, ease: 'easeOut' }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Cinematic overlay — stronger behind the copy, softer mid-frame */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/70" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

          <Navbar />

          <div className="relative z-10 flex min-h-screen flex-col justify-end px-6 pb-24 sm:pb-28">
            <div className="mx-auto w-full max-w-5xl text-center">
              <p
                className="hero-reveal hero-reveal-1 text-[10px] font-medium uppercase tracking-[0.32em] text-white/75 sm:text-xs"
              >
                Luxury Wedding Operations
              </p>

              <h1
                className="hero-reveal hero-reveal-2 mt-5 text-[clamp(2.6rem,7vw,5.75rem)] font-normal leading-[1.06] tracking-tight text-white"
              >
                Royal weddings,
                <br />
                without{' '}
                <em
                  className="not-italic"
                  style={{
                    fontFamily: "'Instrument Serif', serif",
                    fontStyle: 'italic',
                  }}
                >
                  the chaos
                </em>
                .
              </h1>

              <p
                className="hero-reveal hero-reveal-3 mx-auto mt-6 max-w-md text-sm leading-relaxed text-white/75 sm:text-base"
              >
                ShadiVyaha brings guests, hospitality, travel, departments and
                showflow into one calm operational layer.
              </p>

              <div
                className="hero-reveal hero-reveal-4 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
              >
                <a
                  href="/contact"
                  className="w-full rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-black transition-all duration-200 hover:bg-white/90 active:scale-[0.97] sm:w-auto"
                >
                  Get started
                </a>
                <a
                  href="#features"
                  className="w-full rounded-full border border-white/25 px-8 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:scale-[0.97] sm:w-auto"
                >
                  See how it works
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT */}
        <AboutSection />

        {/* SECTION 3: FEATURES */}
        <FeaturesSection />

        {/* SECTION 4: 7-STEP ARRIVAL SOP */}
        <SopSection />

        {/* SECTION 5: WHATSAPP BOT */}
        <WhatsAppSection />

        {/* SECTION 6: SIGN UP CTA */}
        <CtaSection />

        <SiteFooter />
        <WhatsAppButton />
      </main>
    </MotionConfig>
  )
}
