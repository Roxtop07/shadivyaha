'use client'

import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'

/** Client data hook for permission-scoped API endpoints. */
export function useApi<T>(url: string | null, deps: unknown[] = []) {
  const { context } = useAuth()
  const activeRole = context?.activeRoleKeys?.[0] ?? ''

  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    if (!url) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? json.detail ?? `Request failed (${res.status})`)
        setData(null)
      } else {
        setError(null)
        setData(json as T)
      }
    } catch {
      setError('Network error')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [url])

  useEffect(() => {
    void reload()
  }, [url, activeRole, ...deps])

  return { data, loading, error, reload, setData }
}
