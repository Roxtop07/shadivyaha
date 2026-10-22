'use client'

/**
 * AuthContext + RBACContext — ONE /api/auth/me call returns user, roles,
 * permissions and scopes, derived on the server from the backend session.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AuthContextData, DashboardProfile } from '@/lib/rbac/types'
import { ROLE_MAP, resolveDashboardProfile } from '@/lib/rbac/roles'
import { backendClient } from '@/lib/api/backendClient'

interface AuthState {
  context: AuthContextData | null
  loading: boolean
  /** Client-side UX check — never a security boundary. */
  can: (permission: string) => boolean
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  loginWithOtp: (eventId: string, phone: string, code: string) => Promise<{ ok: boolean; error?: string }>
  requestOtp: (eventId: string, phone: string) => Promise<{ ok: boolean; detail?: string; dev_code?: string | null; error?: string }>
  logout: () => Promise<void>
  switchWedding: (weddingId: string) => Promise<{ ok: boolean; error?: string }>
  switchRole: (roleKey: string) => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [context, setContext] = useState<AuthContextData | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      // The server checks the httpOnly session cookie with the backend.
      const res = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'same-origin' })
      if (res.ok) {
        const data = await res.json()
        setContext(data.context)
      } else {
        setContext(null)
      }
    } catch {
      setContext(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) return { ok: false, error: data.error ?? 'Login failed' }
      setContext(data.context)
      return { ok: true }
    } catch {
      return { ok: false, error: 'Network error. Check your connection and try again.' }
    }
  }, [])

  const loginWithOtp = useCallback(async (eventId: string, phone: string, code: string) => {
    try {
      // The proxy stores the returned token in the session cookie.
      await backendClient.auth.guestVerifyOtp(eventId, phone, code)
      await refresh()
      return { ok: true }
    } catch (err: any) {
      return { ok: false, error: err.detail || err.message || 'OTP verification failed' }
    }
  }, [refresh])

  const requestOtp = useCallback(async (eventId: string, phone: string) => {
    try {
      const res = await backendClient.auth.guestRequestOtp(eventId, phone)
      return { ok: true, detail: res.detail, dev_code: res.dev_code }
    } catch (err: any) {
      return { ok: false, error: err.detail || err.message || 'Failed to send WhatsApp code' }
    }
  }, [])

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {})
    setContext(null)
  }, [])

  const switchWedding = useCallback(async (weddingId: string) => {
    const res = await fetch('/api/auth/switch-wedding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weddingId }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { ok: false, error: data.error ?? 'Switch failed' }
    setContext(data.context)
    return { ok: true }
  }, [])

  const switchRole = useCallback((roleKey: string) => {
    setContext((prev) => {
      if (!prev) return prev
      const newActiveRoles = [roleKey]
      const newProfile = resolveDashboardProfile(newActiveRoles)
      const newPerms = ROLE_MAP[roleKey]?.permissions || prev.effectivePermissions
      return {
        ...prev,
        activeRoleKeys: newActiveRoles,
        dashboardProfile: newProfile,
        effectivePermissions: newPerms,
        isPlatformAdmin: ['SUPER_ADMIN', 'PLATFORM_ADMIN'].includes(roleKey),
        isGuest: ['GUEST', 'VIP_GUEST'].includes(roleKey),
      }
    })
  }, [])

  const can = useCallback(
    (permission: string) => Boolean(context?.effectivePermissions?.includes(permission)),
    [context]
  )

  const value = useMemo(
    () => ({
      context,
      loading,
      can,
      login,
      loginWithOtp,
      requestOtp,
      logout,
      switchWedding,
      switchRole,
      refresh,
    }),
    [context, loading, can, login, loginWithOtp, requestOtp, logout, switchWedding, switchRole, refresh]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

/** usePermission() — the canonical client hook. */
export function usePermission() {
  const { can, context } = useAuth()
  return {
    can,
    profile: context?.dashboardProfile ?? null,
    roles: context?.activeRoleKeys ?? [],
    activeWedding: context?.activeWedding ?? null,
  }
}

export function useRole() {
  return useAuth().context?.activeRoleKeys ?? []
}

export function useWeddingScope() {
  const { context } = useAuth()
  return {
    activeWedding: context?.activeWedding ?? null,
    memberships: context?.memberships ?? [],
  }
}

export function useDepartmentScope() {
  const { context } = useAuth()
  const membership = context?.memberships.find(
    (m) => m.weddingId === context?.activeWeddingId
  )
  return membership?.departments ?? []
}
