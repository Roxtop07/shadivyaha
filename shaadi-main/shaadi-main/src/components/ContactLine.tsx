import Link from 'next/link'
import { SITE, mailtoHref } from '@/lib/site'

/** "Write to us at …" — the configured email, or the contact page when none is set. */
export default function ContactLine({ subject }: { subject: string }) {
  if (SITE.email) {
    return (
      <a href={mailtoHref(subject)} className="font-medium text-[#8A3B12] underline underline-offset-4">
        {SITE.email}
      </a>
    )
  }
  return (
    <Link href="/contact" className="font-medium text-[#8A3B12] underline underline-offset-4">
      our contact page
    </Link>
  )
}
