import type { Metadata } from 'next'
import Link from 'next/link'
import SiteFooter from '@/components/SiteFooter'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9F2] text-[#2A1A0B]">
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 py-16 text-center">
        <ShadiVyahaLogo size={40} variant="color" />
        <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-[#8A3B12]">Error 404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">This page is not on the guest list</h1>
        <p className="mt-3 text-base text-[#5A4530]">
          The link may be old or mistyped. If you came from a wedding invitation, sign in with the number it was sent
          to.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/" className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#2A1A0B] px-6 font-semibold text-white hover:bg-[#3b2a18]">
            Go to home page
          </Link>
          <Link href="/signin?mode=guest" className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#2A1A0B] px-6 font-semibold hover:bg-[#FFF2E6]">
            Guest sign-in
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
