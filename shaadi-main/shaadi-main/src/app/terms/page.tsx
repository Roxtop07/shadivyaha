import type { Metadata } from 'next'
import LegalPage, { Section } from '@/components/LegalPage'
import ContactLine from '@/components/ContactLine'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `The terms for using ${SITE.name} as a wedding planner, host family or guest.`,
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms apply when you use {SITE.name}, operated by {SITE.legalName}. By signing in you agree to them.
      </p>

      <Section title="The service">
        <p>
          {SITE.name} helps wedding planners and host families manage guest RSVPs, hotel room allotment and travel
          pickups, and lets guests confirm attendance, add travel details and see their room. Planning services,
          hotels and transport themselves are provided under your separate agreement with your planner, not by these
          terms.
        </p>
      </Section>

      <Section title="Accounts">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Team accounts are created by the wedding admin. Keep your password private; you are responsible for activity on your account.</li>
          <li>Guests sign in with a one-time code sent on WhatsApp to the number on the guest list. Do not share the code.</li>
          <li>Tell us straight away if you think your account has been misused.</li>
        </ul>
      </Section>

      <Section title="Acceptable use">
        <p>
          Use the service only for the wedding you were invited to or engaged for. Do not try to reach another
          wedding&rsquo;s data, break security controls, overload the service, or upload anything unlawful.
        </p>
      </Section>

      <Section title="Guest data">
        <p>
          Planners and hosts who add guests must have a lawful reason to share those details with us and must keep
          them accurate. How we handle that data is described in our{' '}
          <a href="/privacy" className="font-medium text-[#8A3B12] underline underline-offset-4">Privacy Policy</a>.
        </p>
      </Section>

      <Section title="Fees">
        <p>
          Any fees are set out in your written quotation or agreement before you pay. There are no charges beyond
          those listed there. Refunds are covered by our{' '}
          <a href="/refunds" className="font-medium text-[#8A3B12] underline underline-offset-4">Refund Policy</a>.
        </p>
      </Section>

      <Section title="Availability and liability">
        <p>
          We work to keep the service available and accurate but cannot promise it will never be interrupted. Always
          confirm critical arrangements (flights, check-in) directly with the hotel or carrier. To the extent the law
          allows, our liability is limited to the fees you paid us for the affected wedding.
        </p>
      </Section>

      <Section title="Ending use">
        <p>
          You may stop using the service at any time. We may suspend access that breaks these terms. After the
          wedding, data is kept and deleted as described in the Privacy Policy.
        </p>
      </Section>

      <Section title="Law and disputes">
        <p>
          These terms are governed by the laws of India. Please contact us first so we can try to resolve any issue;
          otherwise disputes go to the courts with jurisdiction over our registered office.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms: <ContactLine subject="Terms of Service question" />.
        </p>
      </Section>
    </LegalPage>
  )
}
