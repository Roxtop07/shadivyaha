/**
 * Cookie consent state, kept in this browser only. Analytics may load only
 * when the stored choice is 'accepted'.
 */

export type ConsentChoice = 'accepted' | 'rejected'

const KEY = 'sv_consent'
export const CONSENT_EVENT = 'sv-consent-change'

export function readConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'accepted' || v === 'rejected' ? v : null
  } catch {
    return null
  }
}

export function writeConsent(choice: ConsentChoice | null) {
  try {
    if (choice) window.localStorage.setItem(KEY, choice)
    else window.localStorage.removeItem(KEY)
  } catch {
    // Storage blocked: the banner simply shows again next visit.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }))
}
