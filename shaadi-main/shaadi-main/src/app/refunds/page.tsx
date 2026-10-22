import type { Metadata } from 'next'
import LegalPage, { Section } from '@/components/LegalPage'
import ContactLine from '@/components/ContactLine'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: `How cancellations and refunds work for ${SITE.name} wedding planning services.`,
  alternates: { canonical: '/refunds' },
}

export default function RefundsPage() {
  return (
    <LegalPage title="Refund Policy">
      <p>
        Guests never pay to use {SITE.name}. This policy applies to host families and planners who pay{' '}
        {SITE.legalName} for planning services.
      </p>

      <Section title="What you agreed to">
        <p>
          Your written quotation or agreement lists every fee, the payment schedule and the cancellation terms before
          you pay anything. Where that agreement and this page differ, the agreement applies.
        </p>
      </Section>

      <Section title="Cancelling">
        <p>
          Tell us in writing that you want to cancel. Amounts already paid out to hotels, venues, transport or other
          vendors on your behalf are refunded only to the extent those vendors refund us; we pass on any amount we
          recover. Fees for work already done are not refundable.
        </p>
      </Section>

      <Section title="Our mistakes">
        <p>
          If we charge you twice or charge more than your agreement allows, we refund the difference in full.
        </p>
      </Section>

      <Section title="How refunds are paid">
        <p>
          Approved refunds go back to the original payment method within 7 working days of approval. Your bank may take
          a few more days to show it.
        </p>
      </Section>

      <Section title="Ask for a refund">
        <p>
          Write to <ContactLine subject="Refund request" /> with your name, wedding name and payment reference. We reply
          within 3 working days.
        </p>
      </Section>
    </LegalPage>
  )
}
