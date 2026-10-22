import ActionButton from '@/components/ActionButton'

export default function CtaSection() {
  return (
    <section className="relative z-10 rounded-t-[25px] bg-[#F6E4CF] px-6 py-24 text-center md:py-32">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#321C04]/50">
        Ready when you are
      </p>

      <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-normal leading-[1.1] tracking-tight text-[#321C04] md:text-5xl">
        One calm command center for{' '}
        <em
          className="not-italic"
          style={{
            fontFamily: "'Instrument Serif', serif",
            fontStyle: 'italic',
          }}
        >
          every guest
        </em>
      </h2>

      <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#321C04]/60">
        Tell us about your wedding and we will set up your team, or log in
        to pick up exactly where you left off.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <ActionButton href="/contact" variant="dark">
          Talk to us
        </ActionButton>
        <ActionButton href="/signin" variant="tan">
          Log in
        </ActionButton>
      </div>
    </section>
  )
}
