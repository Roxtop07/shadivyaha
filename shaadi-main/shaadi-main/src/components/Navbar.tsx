'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Arrival SOP', href: '#sop' },
  { label: 'WhatsApp RSVP', href: '#whatsapp' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <nav aria-label="Main navigation" className="nav-reveal absolute inset-x-0 top-0 z-50">
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3 sm:px-8 sm:py-4">
          <a href="/" className="flex items-center gap-2.5" aria-label="ShadiVyaha home">
            <ShadiVyahaLogo size={32} variant="light" />
          </a>

          <div className="hidden items-center gap-9 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-5">
            <a
              href="/signin"
              className="hidden min-h-[44px] items-center text-sm font-medium text-white/80 transition-colors duration-200 hover:text-white sm:inline-flex"
            >
              Log in
            </a>
            <a
              href="/contact"
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition-all duration-200 hover:bg-white/90 active:scale-[0.97] sm:px-5 sm:py-2.5 sm:text-sm"
            >
              Get Started
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-menu" className="border-t border-white/10 px-5 pb-4 md:hidden">
            <ul className="flex flex-col">
              {[...NAV_LINKS, { label: 'Log in', href: '/signin' }].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-[48px] items-center border-b border-white/10 text-base font-medium text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </nav>
  )
}
