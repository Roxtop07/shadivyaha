/**
 * Public business details, set per deployment in the environment.
 * Anything left unset is simply not shown — no placeholder numbers or emails
 * ever reach visitors.
 */

function env(value: string | undefined): string {
  return (value || '').trim()
}

export const SITE = {
  name: 'ShadiVyaha',
  /** Canonical https origin, e.g. https://shadivyaha.com (no trailing slash). */
  url: env(process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, '') || 'http://localhost:3000',
  /** Registered business name used in the legal pages. */
  legalName: env(process.env.NEXT_PUBLIC_LEGAL_NAME) || 'ShadiVyaha',
  /** Postal address for legal notices. */
  address: env(process.env.NEXT_PUBLIC_BUSINESS_ADDRESS),
  email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  /** Display form, e.g. +91 98765 43210 */
  phone: env(process.env.NEXT_PUBLIC_CONTACT_PHONE),
  /** WhatsApp number in international format, digits only, e.g. 919876543210 */
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER).replace(/\D/g, ''),
  /** Grievance officer (India DPDP Act) — name shown on the privacy page. */
  grievanceOfficer: env(process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER),
  /** Google Analytics 4 measurement id (G-XXXX). Loaded only after cookie consent. */
  gaId: env(process.env.NEXT_PUBLIC_GA_ID),
  /** Google Search Console HTML-tag verification token. */
  googleVerification: env(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION),
  description:
    'Guest RSVPs, room allotment and travel desk for Indian weddings — one board for planners, a WhatsApp-code portal for guests.',
}

export function telHref(phone = SITE.phone): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export function whatsappHref(text?: string, number = SITE.whatsapp): string {
  const base = `https://wa.me/${number}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

export function mailtoHref(subject?: string, body?: string, email = SITE.email): string {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const qs = params.toString().replace(/\+/g, '%20')
  return `mailto:${email}${qs ? `?${qs}` : ''}`
}

/** Date the legal pages were last revised. Update when their text changes. */
export const LEGAL_UPDATED = '21 October 2026'
