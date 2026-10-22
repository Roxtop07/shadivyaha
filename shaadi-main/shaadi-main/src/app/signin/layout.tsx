import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Planners sign in with email; guests sign in with a WhatsApp code to RSVP, add travel and see their room.',
  alternates: { canonical: '/signin' },
}

export default function SigninLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
