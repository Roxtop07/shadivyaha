'use client'

/**
 * Studio navbar — Talvex element set (brand pill, desktop nav-links pill,
 * Configs button, bell with yellow notification dot, profile avatar,
 * hamburger dropdown), re-branded for ShadiVyaha wedding operations.
 */
import { useState } from 'react'
import Link from 'next/link'
import { Bell, Menu, Settings, X } from 'lucide-react'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'

const NAV_LINKS = [
  'Dashboard',
  'Couples',
  'Vendors',
  'Venues',
  'Photos',
  'Travel',
  'Budget',
  'Calendar',
] as const

export default function DashboardNavbar() {
  const [active, setActive] = useState<string>('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = (name: string) =>
    `rounded-full px-4 py-2 text-sm transition-all duration-200 ${
      active === name ? 'bg-[#303030] text-white' : 'text-[#898989] hover:text-[#303030]'
    }`

  return (
    <nav
      aria-label="Studio navigation"
      className="relative mb-4 flex w-full items-center justify-between gap-2"
    >
      {/* Brand — royal carriage logo */}
      <Link
        href="/"
        aria-label="ShadiVyaha home"
        className="flex select-none items-center gap-2 rounded-full border border-[#898989]/30 px-3.5 py-1.5 transition-colors hover:bg-white/50"
      >
        <ShadiVyahaLogo size={28} variant="color" />
      </Link>

      <div className="flex items-center gap-2">
        {/* Desktop nav links — wedding operations modules */}
        <div className="hidden rounded-full border border-[#898989]/20 bg-white/60 px-1 py-1 shadow-sm lg:flex">
          {NAV_LINKS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setActive(name)}
              aria-current={active === name ? 'page' : undefined}
              className={linkClass(name)}
            >
              {name}
            </button>
          ))}
        </div>

        {/* Configs */}
        <button
          type="button"
          className="hidden items-center gap-2 rounded-full border border-[#898989]/20 bg-white/60 px-4 py-2.5 text-sm text-[#303030] shadow-sm transition-colors hover:bg-white/80 sm:flex"
        >
          <Settings size={14} aria-hidden="true" />
          Configs
        </button>

        {/* Bell with notification dot */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-full border border-[#898989]/20 bg-white/60 px-3.5 py-2.5 text-[#303030] shadow-sm transition-colors hover:bg-white/80"
        >
          <Bell size={15} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FFD85F]"
          />
        </button>

        {/* Profile avatar — opens the role-based workspace */}
        <Link
          href="/dashboard/overview"
          aria-label="Open your role workspace"
          className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#898989]/20 shadow-sm transition-transform duration-200 hover:scale-[1.05]"
        >
          <img
            src="/images/talvex/av-kabir.jpg"
            alt="Kabir's profile"
            className="h-full w-full object-cover"
          />
        </Link>

        {/* Hamburger — mobile dropdown with the same nav links */}
        <div className="relative lg:hidden">
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#898989]/20 bg-white/60 text-[#303030] shadow-sm transition-colors hover:bg-white/80"
          >
            {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 flex w-72 max-w-[calc(100vw-2.5rem)] flex-wrap gap-1 rounded-2xl border border-[#898989]/20 bg-white/80 p-2 shadow-md backdrop-blur-xl">
              {NAV_LINKS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setActive(name)
                    setMenuOpen(false)
                  }}
                  className={linkClass(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
