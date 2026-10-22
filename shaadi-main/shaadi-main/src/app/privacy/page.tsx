import type { Metadata } from 'next'
import LegalPage, { Section } from '@/components/LegalPage'
import ContactLine from '@/components/ContactLine'
import { SITE, mailtoHref } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${SITE.name} collects, uses, protects and deletes personal data of wedding guests and planning teams.`,
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        {SITE.legalName} (&ldquo;we&rdquo;) runs {SITE.name}, software that wedding planners use to manage guest
        RSVPs, room allotment and travel. This policy explains what personal data we handle, why, and the choices
        you have. We follow India&rsquo;s Digital Personal Data Protection Act, 2023.
      </p>

      <Section title="What we collect">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Guests:</strong> name, mobile number, optional email and city, which functions you will attend and
            how many people are coming, dietary preference, travel details you add (arrival date and time, flight or
            train number, terminal, PNR, pickup needs) and the hotel room allotted to you.
          </li>
          <li>
            <strong>Identity documents:</strong> only if you choose to upload one for hotel check-in. It is visible
            only to authorised hospitality staff.
          </li>
          <li>
            <strong>Planning team accounts:</strong> name, work email, phone and role. Passwords are stored only as
            salted hashes.
          </li>
          <li>
            <strong>Security logs:</strong> sign-in times, IP address and browser type, kept to detect misuse.
          </li>
        </ul>
        <p>We do not sell personal data, and we do not use it for advertising.</p>
      </Section>

      <Section title="Why we use it">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>To record RSVPs and plan seating, catering and headcounts.</li>
          <li>To allot hotel rooms and arrange airport or station pickups.</li>
          <li>To send you WhatsApp messages about the wedding: sign-in codes, RSVP reminders, room and driver details.</li>
          <li>To keep accounts secure and investigate misuse.</li>
        </ul>
        <p>
          Your host family or their planner adds you to the guest list. To stop reminders, tell your host or write to
          us and we will switch them off.
        </p>
      </Section>

      <Section title="Who we share it with">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>The wedding&rsquo;s planning team and the hotel or driver serving you, only as needed for your stay.</li>
          <li>
            Our WhatsApp messaging provider, to deliver messages; our cloud hosting and storage providers, to run the
            service.
          </li>
          <li>Authorities, only when the law requires it.</li>
        </ul>
      </Section>

      <Section title="How long we keep it">
        <p>
          Guest data, including any identity document, is kept until the wedding&rsquo;s records are deleted by its
          planner or host, or until you ask us to delete your data (see below), whichever comes first.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          We use only the cookies needed to keep you signed in. Analytics cookies are set only if you accept them. See
          our <a href="/cookies" className="font-medium text-[#8A3B12] underline underline-offset-4">Cookie Policy</a>.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          You can ask to see the data we hold about you, correct it, or have it erased, and you can withdraw consent
          for messages. You may also nominate someone to exercise these rights for you.
        </p>
        <div className="rounded-xl border border-[#E8D6BF] bg-white p-4" id="delete">
          <h3 className="font-semibold text-[#2A1A0B]">Request deletion of your data</h3>
          <p className="mt-1">
            Send the mobile number you were invited on and the wedding name.
            {SITE.email ? (
              <>
                {' '}
                <a
                  href={mailtoHref(
                    'Data deletion request',
                    'Please delete my personal data.\n\nMobile number:\nWedding name:\n'
                  )}
                  className="font-medium text-[#8A3B12] underline underline-offset-4"
                >
                  Email a deletion request
                </a>
                .
              </>
            ) : (
              <> Write to us via <ContactLine subject="Data deletion request" />.</>
            )}{' '}
            We confirm your identity, then act within 30 days and tell you when it is done.
          </p>
        </div>
      </Section>

      <Section title="Security">
        <p>
          Data is encrypted in transit (HTTPS). Access is limited by role and by wedding, so a planner for one wedding
          cannot see another wedding&rsquo;s guests.
        </p>
      </Section>

      <Section title="Grievances and contact">
        <p>
          {SITE.grievanceOfficer ? `Our Grievance Officer is ${SITE.grievanceOfficer}. ` : ''}
          For any privacy question or complaint, write to <ContactLine subject="Privacy question" />. If you are not
          satisfied with our response, you may complain to the Data Protection Board of India.
        </p>
        {SITE.address && <p>Postal address: {SITE.address}</p>}
      </Section>
    </LegalPage>
  )
}
