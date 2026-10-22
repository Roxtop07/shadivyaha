import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'
import ContactForm from '@/components/ContactForm'
import { SITE, mailtoHref, telHref, whatsappHref } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: `Tell ${SITE.name} about your wedding — city, date and guest count — and we will reply on WhatsApp.`,
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <LegalPage title="Plan your wedding with us" showUpdated={false}>
      <p>
        Share a few details and we will get back to you about guest RSVPs, room allotment and travel for your
        wedding.
      </p>

      {(SITE.phone || SITE.email || SITE.whatsapp) && (
        <ul className="flex flex-wrap gap-3">
          {SITE.whatsapp && (
            <li>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#1F7A4D] px-4 text-sm font-semibold text-white"
              >
                WhatsApp us
              </a>
            </li>
          )}
          {SITE.phone && (
            <li>
              <a href={telHref()} className="inline-flex min-h-[44px] items-center rounded-xl border border-[#2A1A0B] px-4 text-sm font-semibold">
                Call {SITE.phone}
              </a>
            </li>
          )}
          {SITE.email && (
            <li>
              <a href={mailtoHref('Wedding enquiry')} className="inline-flex min-h-[44px] items-center rounded-xl border border-[#2A1A0B] px-4 text-sm font-semibold">
                {SITE.email}
              </a>
            </li>
          )}
        </ul>
      )}

      <ContactForm />
    </LegalPage>
  )
}
