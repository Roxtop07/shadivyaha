import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative z-10 rounded-t-[25px] bg-[#F6E4CF] px-6 py-20 md:py-32"
    >
      {/* Top area */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="mx-auto max-w-lg text-base leading-relaxed text-[#321C04] md:text-lg">
          We move with your celebration, not over it. Designed for ease,
          presence, and flow, from the first RSVP to the final farewell.
        </p>
      </div>

      {/* Decorative divider */}
      <div className="my-16 flex w-full items-center gap-[2px] md:my-24">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#D9C4AA]" />
        <span className="h-[2px] flex-1 bg-[#D9C4AA]" />
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#D9C4AA]" />
      </div>

      {/* Bottom area */}
      <div className="mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:gap-16">
        <div className="flex items-center gap-4 md:items-start">
          <ShadiVyahaLogo size={52} variant="color" />
          <p className="text-xs font-semibold uppercase leading-relaxed tracking-widest text-[#321C04]">
            Grand
            <br />
            Orchestrated
          </p>
        </div>

        <p className="text-2xl font-normal leading-[1.3] text-[#321C04] sm:text-3xl md:text-4xl lg:text-[42px]">
          We build one quiet operating system for destination weddings. Travel,
          rooms, rituals, and every RSVP live in a single calm place, so the
          platform can carry the coordination while you and your guests attend
          to what truly counts: the celebration itself.
        </p>
      </div>
    </section>
  )
}
