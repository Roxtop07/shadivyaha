/**
 * The wedding itself — editorial couple portrait with a frosted-glass
 * info bar (names, celebration, budget) over a masked blur wash.
 */
export default function ProfilePhotoCard() {
  return (
    <article className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_2px_20px_rgba(0,0,0,0.10)] lg:aspect-auto lg:h-full lg:min-h-0">
      <img
        src="/images/talvex/hero-couple.jpg"
        alt="Aarav and Diya — the couple of the Mehra wedding in Udaipur"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />

      {/* Masked blur wash over the lower third */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[35%]"
        style={{
          backdropFilter: 'blur(18px) saturate(140%)',
          WebkitBackdropFilter: 'blur(18px) saturate(140%)',
          maskImage: 'linear-gradient(to top, black 40%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to top, black 40%, transparent 100%)',
          background: 'linear-gradient(to top, rgba(0,0,0,0.28) 0%, transparent 100%)',
        }}
      />

      {/* Info bar */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-xl">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">Aarav &amp; Diya</p>
          <p className="truncate text-xs text-white/70">The Mehra Wedding · Udaipur</p>
        </div>
        <span className="ml-2 shrink-0 rounded-full border border-white/35 px-3 py-1 text-xs font-medium text-white">
          ₹48L
        </span>
      </div>
    </article>
  )
}
