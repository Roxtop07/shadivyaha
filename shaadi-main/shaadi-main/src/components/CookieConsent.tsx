'use client'

/**
 * Cookie banner + consent-gated Google Analytics.
 *
 * Renders nothing unless NEXT_PUBLIC_GA_ID is set (then only essential cookies
 * exist and no banner is needed). "Accept" and "Reject" are equal buttons, and
 * the analytics script is not requested until the visitor accepts.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { SITE } from '@/lib/site'
import { CONSENT_EVENT, readConsent, writeConsent, type ConsentChoice } from '@/lib/consent'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function loadAnalytics(id: string) {
  if (document.getElementById('ga-loader')) return
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false })
  const s = document.createElement('script')
  s.id = 'ga-loader'
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(s)
}

function clearAnalyticsCookies() {
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim()
    if (name === '_ga' || name.startsWith('_ga_')) {
      const host = window.location.hostname
      for (const domain of [host, `.${host.split('.').slice(-2).join('.')}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`
      }
      document.cookie = `${name}=; Max-Age=0; path=/`
    }
  }
}

export default function CookieConsent() {
  const [choice, setChoice] = useState<ConsentChoice | null | 'unknown'>('unknown')

  useEffect(() => {
    if (!SITE.gaId) return
    const sync = () => setChoice(readConsent())
    sync()
    window.addEventListener(CONSENT_EVENT, sync)
    return () => window.removeEventListener(CONSENT_EVENT, sync)
  }, [])

  useEffect(() => {
    if (!SITE.gaId) return
    if (choice === 'accepted') loadAnalytics(SITE.gaId)
  }, [choice])

  if (!SITE.gaId || choice !== null) return null

  const decide = (c: ConsentChoice) => {
    if (c === 'rejected') clearAnalyticsCookies()
    writeConsent(c)
  }

  return (
    <div
      role="region"
      aria-label="Cookie choice"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-[#E8D6BF] bg-white p-4 text-[#2A1A0B] shadow-2xl sm:inset-x-6 sm:bottom-6"
    >
      <p className="text-sm leading-6">
        We use essential cookies to keep you signed in. With your permission we would also use analytics cookies to
        see which pages are used. Read our{' '}
        <Link href="/cookies" className="font-medium text-[#8A3B12] underline underline-offset-4">
          Cookie Policy
        </Link>
        .
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => decide('rejected')}
          className="min-h-[44px] rounded-xl border border-[#2A1A0B] bg-white px-4 text-sm font-semibold text-[#2A1A0B] hover:bg-[#FFF2E6]"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => decide('accepted')}
          className="min-h-[44px] rounded-xl border border-[#2A1A0B] bg-[#2A1A0B] px-4 text-sm font-semibold text-white hover:bg-[#3b2a18]"
        >
          Accept
        </button>
      </div>
    </div>
  )
}
