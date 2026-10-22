'use client'

import { useEffect, useState } from 'react'
import { SITE } from '@/lib/site'
import { CONSENT_EVENT, readConsent, writeConsent, type ConsentChoice } from '@/lib/consent'

/** Shows the current cookie choice and reopens the banner so it can be changed. */
export default function CookieSettingsButton() {
  const [choice, setChoice] = useState<ConsentChoice | null>(null)

  useEffect(() => {
    const sync = () => setChoice(readConsent())
    sync()
    window.addEventListener(CONSENT_EVENT, sync)
    return () => window.removeEventListener(CONSENT_EVENT, sync)
  }, [])

  if (!SITE.gaId) {
    return <p className="text-sm text-[#6B5640]">Only essential cookies are in use, so there is nothing to change.</p>
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm" aria-live="polite">
        Current choice:{' '}
        <strong>{choice === 'accepted' ? 'analytics accepted' : choice === 'rejected' ? 'analytics rejected' : 'not chosen yet'}</strong>
      </p>
      <button
        type="button"
        onClick={() => {
          writeConsent(null)
          // Analytics that already loaded stops only after a fresh page load.
          if (choice === 'accepted') window.location.reload()
        }}
        className="min-h-[44px] rounded-xl border border-[#2A1A0B] px-4 text-sm font-semibold hover:bg-[#FFF2E6]"
      >
        Change cookie choice
      </button>
    </div>
  )
}
