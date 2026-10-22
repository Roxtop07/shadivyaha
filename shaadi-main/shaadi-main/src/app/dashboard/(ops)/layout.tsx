import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/rbac/auth'
import { AuthProvider } from '@/components/auth/AuthProvider'
import DashboardShell from '@/components/dashboard/DashboardShell'

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Wedding operations dashboard.',
  robots: { index: false, follow: false },
}

/**
 * Server-side route protection: unauthenticated users never receive the
 * dashboard shell. Fine-grained permission checks happen per page/module
 * (frontend UX) and in every API route (actual security).
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // The backend must accept the session token; a cookie alone is not enough.
  if (!(await getSession())) {
    redirect('/signin')
  }

  return (
    <AuthProvider>
      <DashboardShell>{children}</DashboardShell>
    </AuthProvider>
  )
}
