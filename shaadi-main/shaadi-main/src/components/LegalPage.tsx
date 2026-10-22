import Link from 'next/link'
import SiteFooter from '@/components/SiteFooter'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'
import { LEGAL_UPDATED } from '@/lib/site'

/** Shared frame for the policy pages: readable measure, real headings, footer. */
export default function LegalPage({
  title,
  children,
  showUpdated = true,
}: {
  title: string
  children: React.ReactNode
  showUpdated?: boolean
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F2] text-[#2A1A0B]">
      <header className="border-b border-[#E8D6BF] bg-[#1F1003]">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <Link href="/" aria-label="ShadiVyaha home" className="flex items-center">
            <ShadiVyahaLogo size={30} variant="light" />
          </Link>
          <Link href="/contact" className="inline-flex min-h-[44px] items-center text-sm font-medium text-white/85 hover:text-white">
            Contact
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {showUpdated && <p className="mt-2 text-sm text-[#6B5640]">Last updated {LEGAL_UPDATED}</p>}
        <div className="legal-prose mt-8 space-y-6 text-[15px] leading-7 text-[#3B2A18]">{children}</div>
      </main>
      <SiteFooter />
    </div>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold text-[#2A1A0B]">{title}</h2>
      {children}
    </section>
  )
}
