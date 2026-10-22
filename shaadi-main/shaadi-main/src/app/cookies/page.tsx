import type { Metadata } from 'next'
import LegalPage, { Section } from '@/components/LegalPage'
import CookieSettingsButton from '@/components/CookieSettingsButton'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: `The cookies ${SITE.name} uses and how to change your choice.`,
  alternates: { canonical: '/cookies' },
}

const ESSENTIAL = [
  { name: 'sv_session', purpose: 'Keeps you signed in. Cannot be read by page scripts.', lasts: 'Up to 3 days' },
  { name: 'sv_wedding', purpose: 'Remembers which wedding you are working on.', lasts: 'Up to 3 days' },
  { name: 'sv_consent (local storage)', purpose: 'Remembers your cookie choice.', lasts: 'Until you clear it' },
]

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy">
      <p>Cookies are small files your browser stores for a website. We keep their use to a minimum.</p>

      <Section title="Essential cookies (always on)">
        <p>These are needed for sign-in and security, so they cannot be switched off.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8D6BF]">
                <th scope="col" className="py-2 pr-4 font-semibold">Name</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Purpose</th>
                <th scope="col" className="py-2 font-semibold">Lasts</th>
              </tr>
            </thead>
            <tbody>
              {ESSENTIAL.map((c) => (
                <tr key={c.name} className="border-b border-[#F1E4D3] align-top">
                  <td className="py-2 pr-4 font-mono text-xs">{c.name}</td>
                  <td className="py-2 pr-4">{c.purpose}</td>
                  <td className="py-2">{c.lasts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Analytics cookies (only if you accept)">
        {SITE.gaId ? (
          <p>
            If you accept, Google Analytics sets cookies (named <code>_ga</code> and <code>_ga_*</code>, lasting up to
            2 years) to count visits and see which pages are used. IP addresses are not stored in full. Nothing loads
            until you choose &ldquo;Accept&rdquo;.
          </p>
        ) : (
          <p>We do not currently use analytics cookies.</p>
        )}
      </Section>

      <Section title="Change your choice">
        <p>You can change your choice at any time; it applies straight away.</p>
        <CookieSettingsButton />
      </Section>
    </LegalPage>
  )
}
