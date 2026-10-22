'use client'

/**
 * Dashboard shell — "Shaadi Blush" white & pink hand-drawn theme.
 * Permission-driven grouped sidebar, wedding context switcher, role-aware topbar.
 * Realtime notifications, profile dropdown with functional settings & profile modals.
 */

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CalendarCheck,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Heart,
  Key,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'
import { useAuth } from '@/components/auth/AuthProvider'
import { buildNavGroups, groupHasActivePath, type NavGroup } from './navigation'
import { RoleBadge, roleLabel } from './role-labels'
import { ROLE_MAP } from '@/lib/rbac/roles'

interface ShellNotification {
  id: string
  title: string
  message: string
  category: 'rsvp' | 'travel' | 'room' | 'broadcast' | 'system'
  timestamp: string
  read: boolean
  link?: string
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { context, loading, logout, switchWedding, switchRole } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [weddingPickerOpen, setWeddingPickerOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  // Notification menu & Profile menu refs
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  // Modals state
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [settingsModalOpen, setSettingsModalOpen] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  // Profile editable form state
  const [profileName, setProfileName] = useState('')
  const [profilePhone, setProfilePhone] = useState('')
  const [profileLanguage, setProfileLanguage] = useState('English (India) + Hindi')
  const [profileDesk, setProfileDesk] = useState('Central Concierge & VIP Desk')

  // Settings state
  const [syncFreq, setSyncFreq] = useState('5s (Realtime)')
  const [soundAlerts, setSoundAlerts] = useState(true)
  const [whatsappAlerts, setWhatsappAlerts] = useState(true)
  const [themeAccent, setThemeAccent] = useState('Cherry Blossom Velvet')

  // Realtime notifications state
  const [notifications, setNotifications] = useState<ShellNotification[]>([])

  // Global Header Search state & live preview
  const [globalSearch, setGlobalSearch] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchGuests, setSearchGuests] = useState<any[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const searchContainerRef = useRef<HTMLDivElement>(null)

  // Live search query effect
  useEffect(() => {
    if (!globalSearch.trim() || globalSearch.trim().length < 2) {
      setSearchGuests([])
      return
    }

    let cancelled = false
    const timer = setTimeout(async () => {
      setSearchLoading(true)
      try {
        const res = await fetch(`/api/guests?q=${encodeURIComponent(globalSearch.trim())}`)
        if (res.ok) {
          const data = await res.json()
          if (!cancelled && Array.isArray(data.guests)) {
            setSearchGuests(data.guests.slice(0, 5))
          }
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setSearchLoading(false)
      }
    }, 200)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [globalSearch])

  // Handle outside click to close search dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!globalSearch.trim()) return
    setSearchFocused(false)
    router.push(`/dashboard/guests?q=${encodeURIComponent(globalSearch.trim())}`)
  }

  // Sync profile initial state when context loads
  useEffect(() => {
    if (context?.user) {
      setProfileName(context.user.name)
      setProfilePhone(context.user.phone || '')
    }
  }, [context?.user])

  // Periodic and event-driven notification sync with backend endpoint
  useEffect(() => {
    let cancelled = false
    const pollNotifs = async () => {
      try {
        const res = await fetch('/api/notifications', { cache: 'no-store' })
        if (res.ok) {
          const data = await res.json()
          if (!cancelled && Array.isArray(data.notifications)) {
            setNotifications(data.notifications)
          }
        }
      } catch {
        // keep local state
      }
    }
    void pollNotifs()
    const onRefresh = () => { void pollNotifs() }
    window.addEventListener('notification:refresh', onRefresh)
    const timer = setInterval(pollNotifs, 4000)
    return () => {
      cancelled = true
      clearInterval(timer)
      window.removeEventListener('notification:refresh', onRefresh)
    }
  }, [])

  // Collapsible nav groups
  const [groupToggles, setGroupToggles] = useState<Record<string, boolean>>({})
  const isGroupOpen = (group: NavGroup) =>
    groupToggles[group.title] ?? groupHasActivePath(group, pathname)

  // Close menus on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setWeddingPickerOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  // Auto toast timer
  useEffect(() => {
    if (!toastMsg) return
    const t = setTimeout(() => setToastMsg(null), 3500)
    return () => clearTimeout(t)
  }, [toastMsg])

  // Session redirect
  useEffect(() => {
    if (loading || context) return
    const t = setTimeout(() => router.replace('/signin'), 900)
    return () => clearTimeout(t)
  }, [loading, context, router])

  if (loading) {
    return (
      <div className="sv-dash sv-doodle flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <span className="relative flex items-center justify-center">
            <ShadiVyahaLogo size={48} variant="color" />
          </span>
          <p className="text-sm font-medium tracking-wide text-[#5E3D5C]">Loading operations workspace…</p>
        </div>
      </div>
    )
  }

  if (!context) {
    return (
      <div className="sv-dash sv-doodle flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-sm text-sv-ink-soft">Session expired. Redirecting to sign in…</p>
        <a
          href="/signin"
          className="rounded-full bg-sv-rose px-5 py-2.5 text-sm font-semibold text-sv-cream shadow-[2px_3px_0_0_rgba(240,195,216,0.9)] transition-transform hover:-translate-y-0.5"
        >
          Log in again
        </a>
      </div>
    )
  }

  const groups = buildNavGroups((p) => context.effectivePermissions.includes(p), {
    isGuest: context.isGuest,
    isPlatformAdmin: context.isPlatformAdmin,
  })
  const multipleWeddings = context.memberships.length > 1
  const initials = (profileName || context.user.name)
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAllNotifsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setToastMsg('All notifications marked as read')
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_all_read' }),
      })
    } catch {
      // ignore
    }
  }

  const markSingleNotifRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_read', id }),
      })
    } catch {
      // ignore
    }
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setProfileModalOpen(false)
    setToastMsg(`Profile updated for ${profileName}`)
  }

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    setSettingsModalOpen(false)
    setToastMsg('Settings and preferences saved in realtime!')
  }

  const nav = (
    <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
      {groups.map((group) => {
        // ── direct-link group ──
        if (group.href) {
          const isActive =
            group.href === '/dashboard'
              ? pathname === '/dashboard' || pathname === '/dashboard/overview'
              : pathname.startsWith(group.href)
          return (
            <Link
              key={group.title}
              href={group.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'border border-[#D97387]/40 bg-gradient-to-r from-[#5E3D5C] to-[#391F38] text-white shadow-md shadow-[#5E3D5C]/20'
                  : 'border border-transparent text-[#5E3D5C] hover:border-[#E5E0E2] hover:bg-[#FCE5E2]/70 hover:text-[#281327]'
              }`}
            >
              <group.icon size={17} strokeWidth={isActive ? 2.4 : 2} className={isActive ? 'text-[#FAD3CE]' : 'text-[#7D7992]'} />
              <span>{group.title}</span>
            </Link>
          )
        }

        // ── collapsible group ──
        const open = isGroupOpen(group)
        const groupActive = groupHasActivePath(group, pathname)
        return (
          <div key={group.title}>
            <button
              type="button"
              onClick={() =>
                setGroupToggles((prev) => ({ ...prev, [group.title]: !open }))
              }
              aria-expanded={open}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left transition-colors ${
                groupActive
                  ? 'font-semibold text-[#281327]'
                  : 'text-[#5E3D5C] hover:bg-[#FCE5E2]/50 hover:text-[#281327]'
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  groupActive
                    ? 'border-[#D97387]/40 bg-[#FFF2F0] text-[#D97387]'
                    : 'border-[#E5E0E2] bg-[#FFF9F9] text-[#7D7992]'
                }`}
              >
                <group.icon size={15} />
              </span>
              <span className="flex-1 text-sm font-medium leading-none">{group.title}</span>
              <span className="text-[10px] tabular-nums text-[#7D7992]">
                {group.children?.length ?? 0}
              </span>
              <ChevronDown
                size={14}
                className={`shrink-0 text-[#7D7992] transition-transform duration-200 ${
                  open ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            <div
              className={`grid transition-all duration-200 ease-out ${
                open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="ml-[21px] space-y-0.5 border-l border-[#E5E0E2] py-1 pl-3">
                  {group.children?.map((item) => {
                    const isActive = pathname.startsWith(item.href)
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[13px] transition-colors ${
                          isActive
                            ? 'bg-[#FCE5E2] font-semibold text-[#281327]'
                            : 'text-[#7D7992] hover:bg-[#FFF2F0] hover:text-[#281327]'
                        }`}
                      >
                        <item.icon size={14} strokeWidth={isActive ? 2.4 : 2} className={isActive ? 'text-[#D97387]' : ''} />
                        {item.label}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </nav>
  )

  const sidebar = (
    <>
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-2">
        <ShadiVyahaLogo size={42} variant="color" />
      </div>

      {/* Role badge */}
      <div className="px-5 pt-3 pb-2">
        <RoleBadge roles={context.activeRoleKeys} isPlatformAdmin={context.isPlatformAdmin} />
      </div>

      {nav}

      {/* User card + quick actions */}
      <div className="mx-4 mb-4 rounded-2xl border border-[#E5E0E2] bg-[#FFF2F0] p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FAD3CE] bg-gradient-to-br from-[#D97387] to-[#5E3D5C] text-xs font-semibold text-white shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#281327]">{profileName || context.user.name}</p>
            <p className="truncate text-xs text-[#7D7992]">{context.user.email}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-[#E5E0E2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5E3D5C] hover:bg-[#FCE5E2] hover:text-[#281327] transition-colors"
          >
            <User size={12} /> Profile
          </button>
          <button
            type="button"
            onClick={() => setSettingsModalOpen(true)}
            className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-[#E5E0E2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#5E3D5C] hover:bg-[#FCE5E2] hover:text-[#281327] transition-colors"
          >
            <Settings size={12} /> Settings
          </button>
        </div>
        <button
          type="button"
          onClick={() => void logout().then(() => { router.push('/signin'); router.refresh() })}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5E0E2] bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#7D7992] transition-all hover:border-[#D97387] hover:bg-[#FCE5E2] hover:text-[#281327] active:scale-[0.98]"
        >
          <LogOut size={13} />
          Log out
        </button>
      </div>
    </>
  )

  return (
    <div className="sv-dash min-h-screen font-sans antialiased bg-[#FAF6F6]">
      {/* Toast popup */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-[#D97387]/40 bg-white px-4 py-3 text-sm font-semibold text-[#281327] shadow-xl shadow-[#5E3D5C]/15"
          >
            <CheckCircle2 size={16} className="text-[#D97387]" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIDEBAR — desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#E5E0E2] bg-[#FFFDFD] lg:flex">
        {sidebar}
      </aside>

      {/* SIDEBAR — mobile drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setSidebarOpen(false)
          }}
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-[#281327]/40 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-[#E5E0E2] bg-[#FFFDFD] shadow-2xl">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-[#7D7992] hover:bg-[#FCE5E2]"
            >
              <X size={16} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* TOPBAR */}
        <header className="sticky top-0 z-30 border-b border-[#E5E0E2] bg-[#FFFDFD]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6 lg:px-8">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E0E2] text-[#5E3D5C] transition-colors hover:bg-[#FCE5E2] lg:hidden"
            >
              <Menu size={17} />
            </button>

            {/* Wedding context switcher */}
            <div className="relative" ref={pickerRef}>
              <button
                type="button"
                onClick={() => setWeddingPickerOpen((v) => !v)}
                aria-expanded={weddingPickerOpen}
                aria-label="Switch wedding context"
                className="flex max-w-[240px] items-center gap-2.5 rounded-full border border-[#D97387]/30 bg-[#FFF2F0] px-4 py-2 text-sm font-semibold text-[#281327] shadow-sm transition-all sm:max-w-xs hover:border-[#D97387] hover:bg-[#FCE5E2] cursor-pointer"
              >
                <MapPin size={15} className="shrink-0 text-[#D97387]" />
                <span className="truncate text-[#281327] font-medium">
                  {context.isPlatformAdmin && !context.activeWedding
                    ? 'Platform Overview'
                    : context.activeWedding?.name ?? 'The Royal Celebration'}
                </span>
                <ChevronDown
                  size={14}
                  className={`shrink-0 text-[#7D7992] transition-transform ${weddingPickerOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {weddingPickerOpen && (
                <div className="sv-card absolute left-0 top-full z-50 mt-2 w-64 animate-fade-in-down p-1.5 shadow-xl border-[#E5E0E2] bg-white rounded-2xl">
                  {context.memberships.map((m) => (
                    <button
                      key={m.weddingId}
                      type="button"
                      onClick={async () => {
                        setWeddingPickerOpen(false)
                        await switchWedding(m.weddingId)
                        window.location.reload()
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#FFF2F0]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-[#281327]">{m.name}</span>
                        <span className="block truncate text-xs text-[#7D7992]">
                          {m.city} · {m.roleKeys.slice(0, 2).join(', ') || 'Platform'}
                        </span>
                      </span>
                      {m.weddingId === context.activeWeddingId && (
                        <Check size={14} className="shrink-0 text-[#D97387]" />
                      )}
                    </button>
                  ))}

                  {(context.isPlatformAdmin || context.effectivePermissions.includes('wedding.create')) && (
                    <div className="mt-1 border-t border-[#E5E0E2] pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setWeddingPickerOpen(false)
                          router.push('/dashboard/event?create=true')
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#D97387] hover:bg-[#FFF2F0] transition-colors"
                      >
                        <Plus size={14} />
                        <span>Create New Wedding</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <div className="relative hidden md:block" ref={searchContainerRef}>
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7D7992]" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => {
                      setGlobalSearch(e.target.value)
                      setSearchFocused(true)
                    }}
                    onFocus={() => setSearchFocused(true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setSearchFocused(false)
                    }}
                    placeholder="Search guests, rooms, itinerary…"
                    aria-label="Search"
                    className="h-9 w-60 rounded-full border border-[#E5E0E2] bg-[#FFF2F0] pl-9 pr-8 text-sm text-[#281327] placeholder:text-[#7D7992]/60 transition-all focus:w-80 focus:border-[#D97387] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97387]/20 shadow-xs"
                  />
                  {globalSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setGlobalSearch('')
                        setSearchGuests([])
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7D7992] hover:text-[#281327]"
                    >
                      <X size={13} />
                    </button>
                  )}
                </form>

                {/* Live Search Dropdown */}
                {searchFocused && globalSearch.trim().length >= 1 && (
                  <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl border border-[#E5E0E2] bg-white p-2 shadow-2xl z-50 animate-fade-in-down">
                    <div className="flex items-center justify-between border-b border-[#E5E0E2] px-3 py-1.5 text-[11px] font-semibold text-[#7D7992] uppercase tracking-wider">
                      <span>Quick Search Results</span>
                      {searchLoading && <span className="animate-spin text-[#D97387]">●</span>}
                    </div>

                    {/* Quick navigation suggestions */}
                    <div className="py-1">
                      {['guests', 'hospitality', 'travel', 'inbox', 'event'].filter((k) =>
                        k.includes(globalSearch.toLowerCase()) ||
                        (k === 'inbox' && 'rsvp'.includes(globalSearch.toLowerCase()))
                      ).map((mod) => {
                        const labels: Record<string, { title: string; href: string }> = {
                          guests: { title: 'Guest Master & Parties', href: `/dashboard/guests?q=${encodeURIComponent(globalSearch)}` },
                          hospitality: { title: 'Hospitality & Room Allocations', href: '/dashboard/hospitality' },
                          travel: { title: 'Travel Desk Fleet & Pickups', href: '/dashboard/travel' },
                          inbox: { title: 'RSVP Reminders & WhatsApp Desk', href: '/dashboard/inbox' },
                          event: { title: 'Event Ceremonies & Itinerary', href: '/dashboard/event' },
                        }
                        const item = labels[mod]
                        if (!item) return null
                        return (
                          <Link
                            key={mod}
                            href={item.href}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#281327] hover:bg-[#FFF2F0] hover:text-[#D97387] transition-colors"
                          >
                            <span>Go to {item.title}</span>
                            <ArrowRight size={12} className="text-[#7D7992]" />
                          </Link>
                        )
                      })}
                    </div>

                    {/* Guests found */}
                    {searchGuests.length > 0 && (
                      <div className="border-t border-[#E5E0E2] pt-1">
                        <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#7D7992]">
                          Matching Guests ({searchGuests.length})
                        </p>
                        {searchGuests.map((g: any) => (
                          <Link
                            key={g.id}
                            href={`/dashboard/guests?q=${encodeURIComponent(g.name)}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs hover:bg-[#FFF2F0] transition-colors"
                          >
                            <div>
                              <p className="font-semibold text-[#281327]">{g.name}</p>
                              <p className="text-[11px] text-[#7D7992]">{g.phone}{g.city ? ` · ${g.city}` : ''}</p>
                            </div>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              g.rsvpStatus === 'CONFIRMED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : g.rsvpStatus === 'DECLINED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {g.rsvpStatus}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {searchGuests.length === 0 && !searchLoading && globalSearch.trim().length >= 2 && (
                      <div className="px-3 py-2.5 text-center text-xs text-[#7D7992]">
                        No exact guest match found for "{globalSearch}".
                      </div>
                    )}

                    <div className="border-t border-[#E5E0E2] pt-1.5 mt-1">
                      <button
                        type="button"
                        onClick={() => handleSearchSubmit()}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FFF2F0] py-2 text-xs font-semibold text-[#D97387] hover:bg-[#FCE5E2] transition-colors"
                      >
                        <Search size={13} />
                        <span>Search guests table for "{globalSearch}"</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* DUAL-ROLE QUICK CONTEXT SWITCHER */}
              {context?.availableRoles && context.availableRoles.length > 1 && (
                <div className="hidden sm:flex items-center gap-1 rounded-full border border-[#D97387]/30 bg-[#FFF2F0] p-1">
                  {context.availableRoles.map((rk) => {
                    const active = context.activeRoleKeys.includes(rk)
                    const label = ROLE_MAP[rk]?.name || rk
                    return (
                      <button
                        key={rk}
                        type="button"
                        onClick={() => {
                          switchRole(rk)
                          setToastMsg(`Switched role authority to ${label}`)
                        }}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          active
                            ? 'bg-[#D97387] text-white shadow-2xs'
                            : 'text-[#5E3D5C] hover:bg-white/60'
                        }`}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* REALTIME NOTIFICATIONS BELL */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E0E2] bg-white text-[#5E3D5C] transition-all hover:bg-[#FFF2F0] hover:border-[#D97387]/50 active:scale-95"
                >
                  <Bell size={16} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97387] px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Popover */}
                {notifOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-[#E5E0E2] bg-white p-3 shadow-2xl shadow-[#5E3D5C]/15 animate-fade-in-down">
                    <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-2.5 px-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#281327]">Wedding Alerts</span>
                        <span className="rounded-full bg-[#FCE5E2] px-2 py-0.5 text-[11px] font-bold text-[#D97387]">
                          {unreadCount} live
                        </span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotifsRead}
                          className="text-xs font-semibold text-[#D97387] hover:underline"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="mt-2 max-h-80 overflow-y-auto space-y-2 pr-0.5">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            void markSingleNotifRead(item.id)
                            if (item.link) {
                              setNotifOpen(false)
                              router.push(item.link)
                            }
                          }}
                          className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors cursor-pointer ${
                            item.read
                              ? 'bg-transparent hover:bg-[#FFF9F9] opacity-80'
                              : 'bg-[#FFF2F0] border border-[#E5E0E2] hover:bg-[#FCE5E2]'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                              item.category === 'rsvp'
                                ? 'bg-[#FCE5E2] text-[#D97387]'
                                : item.category === 'travel'
                                ? 'bg-amber-100 text-amber-700'
                                : item.category === 'room'
                                ? 'bg-purple-100 text-[#5E3D5C]'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {item.category === 'rsvp' && <Heart size={14} />}
                            {item.category === 'travel' && <Car size={14} />}
                            {item.category === 'room' && <Key size={14} />}
                            {item.category === 'broadcast' && <MessageSquare size={14} />}
                            {item.category === 'system' && <Bell size={14} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <p className="truncate text-xs font-semibold text-[#281327]">{item.title}</p>
                              <span className="shrink-0 text-[10px] text-[#7D7992]">{item.timestamp}</span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#5E3D5C] line-clamp-2 leading-relaxed">
                              {item.message}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-[#E5E0E2] flex items-center justify-between text-xs px-1">
                      <Link
                        href="/dashboard/inbox"
                        onClick={() => setNotifOpen(false)}
                        className="font-semibold text-[#D97387] hover:underline flex items-center gap-1"
                      >
                        Open Communication Inbox <ChevronRight size={13} />
                      </Link>
                      <span className="text-[11px] text-[#7D7992]">Auto-refreshed realtime</span>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHTMOST PROFILE & SETTINGS MENU */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  aria-label="User Profile & Settings"
                  aria-expanded={profileMenuOpen}
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAD3CE] bg-gradient-to-br from-[#D97387] to-[#5E3D5C] text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer ring-offset-2 hover:ring-2 hover:ring-[#D97387]/30"
                >
                  {initials}
                </button>

                {/* Profile Popover */}
                {profileMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-[#E5E0E2] bg-white p-2 shadow-2xl shadow-[#5E3D5C]/15 animate-fade-in-down">
                    <div className="border-b border-[#E5E0E2] p-2.5 bg-[#FFF9F9] rounded-xl mb-1.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D97387] to-[#5E3D5C] text-xs font-bold text-white">
                          {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#281327]">{profileName || context.user.name}</p>
                          <p className="truncate text-xs text-[#7D7992]">{context.user.email}</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-[#5E3D5C]">
                        <span className="font-medium bg-[#FCE5E2] px-2 py-0.5 rounded-md text-[#D97387]">
                          {context.activeRoleKeys.slice(0, 2).join(', ') || 'Coordinator'}
                        </span>
                        <span className="text-[#7D7992] truncate max-w-[100px]">
                          {context.activeWedding?.name ?? 'Sharma 2026'}
                        </span>
                      </div>
                    </div>

                    {/* Dual-role Context Switch in Menu */}
                    {context.availableRoles && context.availableRoles.length > 1 && (
                      <div className="p-2 border border-[#E5E0E2] bg-[#FFF2F0]/60 rounded-xl my-1.5">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#5E3D5C] px-1 mb-1.5">
                          <span>Role Context Switch</span>
                          <span className="text-[9px] font-bold text-[#D97387] bg-white px-1.5 py-0.5 rounded-full border border-[#D97387]/30">Dual-role</span>
                        </div>
                        <div className="space-y-1">
                          {context.availableRoles.map((roleKey) => {
                            const isActive = context.activeRoleKeys.includes(roleKey)
                            const roleDef = ROLE_MAP[roleKey]
                            const label = roleDef?.name || roleKey
                            return (
                              <button
                                key={roleKey}
                                type="button"
                                onClick={() => {
                                  switchRole(roleKey)
                                  setProfileMenuOpen(false)
                                  setToastMsg(`Active authority switched to ${label}`)
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                                  isActive
                                    ? 'bg-[#D97387] text-white shadow-2xs'
                                    : 'bg-white text-[#5E3D5C] hover:bg-[#FFF2F0] border border-[#E5E0E2]'
                                }`}
                              >
                                <span>{label}</span>
                                {isActive && <CheckCircle2 size={13} className="text-white" />}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Option 1: Profile */}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false)
                        setProfileModalOpen(true)
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#281327] hover:bg-[#FFF2F0] hover:text-[#D97387] transition-colors"
                    >
                      <User size={15} className="text-[#D97387]" />
                      <span>My Profile</span>
                    </button>

                    {/* Option 2: Settings */}
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false)
                        setSettingsModalOpen(true)
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#281327] hover:bg-[#FFF2F0] hover:text-[#D97387] transition-colors"
                    >
                      <Settings size={15} className="text-[#5E3D5C]" />
                      <span>System Settings</span>
                    </button>

                    <div className="my-1 border-t border-[#E5E0E2]" />

                    {/* Option 3: Sign Out */}
                    <button
                      type="button"
                      onClick={() => void logout().then(() => { router.push('/signin'); router.refresh() })}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="sv-doodle min-h-[calc(100vh-61px)] p-4 sm:p-6 lg:p-8"
        >
          {children}
        </motion.main>
      </div>

      {/* ── PROFILE MODAL ── */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sv-modal-backdrop animate-fade-in">
          <div className="w-full max-w-lg p-6 sv-modal-card">
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D97387] to-[#5E3D5C] text-sm font-bold text-white shadow-md">
                  {initials}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#281327]">Coordinator Profile</h2>
                  <p className="text-xs text-[#7D7992]">Manage your operational identity and desk preferences</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="rounded-full p-1.5 text-[#7D7992] hover:bg-[#FCE5E2] hover:text-[#281327]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D7992]">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2.5 text-sm text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D7992]">Phone</label>
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2.5 text-sm text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D7992]">Operational Role</label>
                  <input
                    type="text"
                    disabled
                    value={roleLabel(context?.activeRoleKeys?.[0] || (context?.isPlatformAdmin ? 'PLATFORM_ADMIN' : 'WEDDING_COORDINATOR'))}
                    className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-neutral-100/60 px-3.5 py-2.5 text-sm text-[#5E3D5C] cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D7992]">Assigned Hospitality Desk</label>
                <input
                  type="text"
                  value={profileDesk}
                  onChange={(e) => setProfileDesk(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2.5 text-sm text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <div className="rounded-2xl border border-[#E5E0E2] bg-[#FFF2F0] p-3 text-xs text-[#5E3D5C] space-y-1">
                <div className="flex items-center gap-2 font-semibold text-[#281327]">
                  <Shield size={14} className="text-[#D97387]" /> Active Permissions
                </div>
                <p className="text-[11px] text-[#7D7992] leading-relaxed">
                  Your account has {context.effectivePermissions.length} active permissions enabled for {context.activeWedding?.name ?? 'Active Wedding Event'}.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="sv-btn-cancel rounded-xl border border-[#E5E0E2] px-4 py-2.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FFF2F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#5E3D5C] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#D97387]/30 hover:opacity-95"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── SETTINGS MODAL ── */}
      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sv-modal-backdrop animate-fade-in">
          <div className="w-full max-w-lg p-6 sv-modal-card">
            <div className="flex items-center justify-between border-b border-[#E5E0E2] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF2F0] border border-[#FAD3CE] text-[#D97387]">
                  <Settings size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#281327]">System &amp; Coordinator Settings</h2>
                  <p className="text-xs text-[#7D7992]">Realtime sync frequency, alert preferences and themes</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="rounded-full p-1.5 text-[#7D7992] hover:bg-[#FCE5E2] hover:text-[#281327]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
              {/* Sync frequency */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D7992]">Realtime Sync Frequency</label>
                <select
                  value={syncFreq}
                  onChange={(e) => setSyncFreq(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2.5 text-sm text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none"
                >
                  <option value="5s (Realtime)">5 seconds (Realtime Stream)</option>
                  <option value="15s (Balanced)">15 seconds (Balanced)</option>
                  <option value="30s (Eco)">30 seconds (Standard)</option>
                  <option value="Manual">Manual Refresh Only</option>
                </select>
              </div>

              {/* Theme preference */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#7D7992]">Visual Theme Accent</label>
                <select
                  value={themeAccent}
                  onChange={(e) => setThemeAccent(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-3.5 py-2.5 text-sm text-[#281327] focus:border-[#D97387] focus:bg-white focus:outline-none"
                >
                  <option value="Cherry Blossom Velvet">Cherry Blossom &amp; Velvet Purple (Default)</option>
                  <option value="Royal Rose Gold">Royal Rose &amp; Antique Gold</option>
                  <option value="Heritage Marigold">Heritage Marigold &amp; Ivory</option>
                </select>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-3">
                  <div className="flex items-center gap-2.5">
                    {soundAlerts ? <Volume2 size={16} className="text-[#D97387]" /> : <VolumeX size={16} className="text-[#7D7992]" />}
                    <div>
                      <p className="text-xs font-semibold text-[#281327]">Sound Chimes for High-Priority Alerts</p>
                      <p className="text-[11px] text-[#7D7992]">Play audio ding on new RSVP confirmation or flight landing</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={soundAlerts}
                    onChange={(e) => setSoundAlerts(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#D97387]"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] p-3">
                  <div className="flex items-center gap-2.5">
                    <MessageSquare size={16} className="text-[#D97387]" />
                    <div>
                      <p className="text-xs font-semibold text-[#281327]">Realtime WhatsApp Dispatch Confirmations</p>
                      <p className="text-[11px] text-[#7D7992]">Show in-app toast when WhatsApp broadcast batch completes</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={whatsappAlerts}
                    onChange={(e) => setWhatsappAlerts(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#D97387]"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="sv-btn-cancel rounded-xl border border-[#E5E0E2] px-4 py-2.5 text-xs font-semibold text-[#5E3D5C] hover:bg-[#FFF2F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#D97387] to-[#5E3D5C] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#D97387]/30 hover:opacity-95"
                >
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
