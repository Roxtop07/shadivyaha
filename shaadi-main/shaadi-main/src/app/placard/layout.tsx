import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Welcome placard', robots: { index: false, follow: false } }

export default function PlacardLayout({ children }: { children: React.ReactNode }) {
  return children
}
