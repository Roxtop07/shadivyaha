import Link from 'next/link'
import { SITE, mailtoHref, telHref, whatsappHref } from '@/lib/site'

const LEGAL_LINKS = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/refunds', label: 'Refund Policy' },
  { href: '/cookies', label: 'Cookie Policy' },
  { href: '/contact', label: 'Contact' },
]

export default function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-auto bg-[#1F1003] px-6 py-10 text-center">
      <p className="text-lg font-bold tracking-tight text-[#FFF9F2]">{SITE.name}</p>
      <p className="mt-2 text-sm text-[#E8D6BF]">Guest RSVPs, room allotment and travel for Indian weddings</p>

      {(SITE.phone || SITE.email || SITE.whatsapp) && (
        <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          {SITE.phone && (
            <li>
              <a href={telHref()} className="inline-flex min-h-[44px] items-center text-[#FFF9F2] underline-offset-4 hover:underline">
                {SITE.phone}
              </a>
            </li>
          )}
          {SITE.email && (
            <li>
              <a href={mailtoHref()} className="inline-flex min-h-[44px] items-center text-[#FFF9F2] underline-offset-4 hover:underline">
                {SITE.email}
              </a>
            </li>
          )}
          {SITE.whatsapp && (
            <li>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center text-[#FFF9F2] underline-offset-4 hover:underline"
              >
                WhatsApp us
              </a>
            </li>
          )}
        </ul>
      )}

      <nav aria-label="Legal" className="mt-4">
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs">
          {LEGAL_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-[44px] items-center text-[#E8D6BF] underline-offset-4 hover:text-white hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-2 text-xs text-[#CDB89F]">
        © {year} {SITE.legalName}
      </p>
    </footer>
  )
}
