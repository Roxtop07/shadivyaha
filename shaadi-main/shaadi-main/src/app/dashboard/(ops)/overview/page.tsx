'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardRootPage from '../page'

export default function OverviewRedirectPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/dashboard')
  }, [router])

  return <DashboardRootPage />
}
