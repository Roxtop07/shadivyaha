'use client'

/**
 * Sidebar module registry — grouped & permission-filtered, never merely disabled.
 * Guest accounts receive a completely separate navigation set.
 *
 * Nav is consolidated into a few hand-labelled groups with sub-items, so the
 * sidebar stays simple: every former top-level module lives on as a sub-item
 * of its group (nothing was removed, just folded together).
 */

import {
  BedDouble,
  Building2,
  CalendarCheck,
  CalendarDays,
  CalendarHeart,
  CarFront,
  ChartBar,
  ChartPie,
  FileClock,
  Heart,
  HeartHandshake,
  History,
  Home,
  Inbox,
  KeyRound,
  LayoutTemplate,
  ListChecks,
  Store,
  MessageCircle,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  UserCog,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  /** Permission key; null = visible to any authenticated user of the shell. */
  permission: string | null
}

export interface NavGroup {
  title: string
  icon: LucideIcon
  /** Direct-link group (no children) — acts as a single nav entry. */
  href?: string
  permission?: string | null
  children?: NavItem[]
}

/* ── Staff navigation — 6 groups ─────────────────────────────────────────── */

export const STAFF_NAV_GROUPS: NavGroup[] = [
  {
    // The full overview across every desk is for the master (owner) only.
    title: 'Overview',
    icon: Sparkles,
    href: '/dashboard',
    permission: 'dashboard.full',
  },
  {
    title: 'Wedding Plan',
    icon: CalendarHeart,
    children: [
      { label: 'Timeline', href: '/dashboard/timeline', icon: FileClock, permission: 'showflow.view' },
      { label: 'Tasks', href: '/dashboard/tasks', icon: ListChecks, permission: 'task.view' },
      { label: 'Event Details', href: '/dashboard/event', icon: CalendarDays, permission: 'dashboard.full' },
      { label: 'Departments', href: '/dashboard/departments', icon: Building2, permission: 'department.view' },
      { label: 'Templates', href: '/dashboard/templates', icon: LayoutTemplate, permission: 'templates.view' },
    ],
  },
  {
    title: 'Guests & Stay',
    icon: HeartHandshake,
    children: [
      { label: 'Guest Master', href: '/dashboard/guests', icon: Users, permission: 'guest.view' },
      { label: 'Hospitality & Rooms', href: '/dashboard/hospitality', icon: BedDouble, permission: 'hospitality.view' },
    ],
  },
  {
    // Travel Coordinator Hub: ops board, travel master (fleet) and duty tasks.
    title: 'Travel Desk',
    icon: CarFront,
    href: '/dashboard/travel',
    permission: 'travel.view',
  },
  {
    title: 'Vendors',
    icon: Store,
    href: '/dashboard/vendors',
    permission: 'vendor.view',
  },
  {
    title: 'Communication',
    icon: MessageCircle,
    children: [
      { label: 'RSVP Reminders & Inbox', href: '/dashboard/inbox', icon: MessageSquare, permission: 'broadcast.view' },
      { label: 'Minutes & Decisions', href: '/dashboard/minutes', icon: CalendarCheck, permission: 'minutes.view' },
    ],
  },
  {
    title: 'Insights',
    icon: ChartPie,
    children: [
      { label: 'Reports', href: '/dashboard/reports', icon: ChartBar, permission: 'reports.view' },
      { label: 'Activity Log', href: '/dashboard/activity', icon: History, permission: 'audit.view' },
    ],
  },
]

/** Where each desk lands when it opens the dashboard (non-master roles). */
export function deskHome(can: (permission: string) => boolean): string {
  if (can('dashboard.full')) return '/dashboard'
  if (can('hospitality.view')) return '/dashboard/hospitality'
  if (can('vendor.view')) return '/dashboard/vendors'
  if (can('guest.view')) return '/dashboard/guests'
  if (can('task.view')) return '/dashboard/tasks'
  return '/dashboard/timeline'
}

/* ── Platform administration ─────────────────────────────────────────────── */

export const PLATFORM_NAV_GROUP: NavGroup = {
  title: 'Platform',
  icon: ShieldCheck,
  children: [
    { label: 'Team & Roles', href: '/dashboard/users', icon: UserCog, permission: 'user.view' },
  ],
}

/* ── Guest navigation — 3 groups ─────────────────────────────────────────── */

export const GUEST_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Home & Schedule',
    icon: Home,
    href: '/dashboard',
    permission: null,
  },
  {
    title: 'My Stay & Rides',
    icon: BedDouble,
    children: [
      { label: 'My Room & Keys', href: '/dashboard/my-room', icon: KeyRound, permission: 'guest.self.room.view' },
      { label: 'My Travel & Pickup', href: '/dashboard/my-travel', icon: CarFront, permission: 'guest.self.travel.view' },
    ],
  },
  {
    title: 'My Details',
    icon: Heart,
    children: [
      { label: 'RSVP Attendance', href: '/dashboard/my-rsvp', icon: CalendarHeart, permission: 'guest.self.rsvp' },
      { label: 'Govt ID Upload', href: '/dashboard/my-id', icon: ShieldCheck, permission: 'guest.self.id.upload' },
    ],
  },
]

/* ── Flat item lists (kept for any code that still wants a flat registry) ── */

export const STAFF_NAV: NavItem[] = STAFF_NAV_GROUPS.flatMap((g) =>
  g.href
    ? [{ label: g.title, href: g.href, icon: g.icon, permission: g.permission ?? null }]
    : (g.children ?? [])
)

export const GUEST_NAV: NavItem[] = GUEST_NAV_GROUPS.flatMap((g) =>
  g.href
    ? [{ label: g.title, href: g.href, icon: g.icon, permission: g.permission ?? null }]
    : (g.children ?? [])
)

export const PLATFORM_NAV: NavItem[] = PLATFORM_NAV_GROUP.children ?? []

/* ── Builders ────────────────────────────────────────────────────────────── */

/** Is any sub-item of this group the current route? */
export function groupHasActivePath(group: NavGroup, pathname: string): boolean {
  if (group.href) {
    return group.href === '/dashboard'
      ? pathname === '/dashboard' || pathname === '/dashboard/overview'
      : pathname.startsWith(group.href)
  }
  return (group.children ?? []).some((c) => pathname.startsWith(c.href))
}

/** Build the nav groups visible to this permission set. */
export function buildNavGroups(
  can: (permission: string) => boolean,
  opts: { isGuest: boolean; isPlatformAdmin: boolean }
): NavGroup[] {
  const filterItems = (items: NavItem[]): NavItem[] =>
    items.filter((item) => item.permission === null || can(item.permission))

  const mapGroup = (group: NavGroup): NavGroup | null => {
    if (group.href) {
      const visible = group.permission === null || group.permission === undefined || can(group.permission)
      return visible ? group : null
    }
    const children = filterItems(group.children ?? [])
    if (children.length === 0) return null
    return { ...group, children }
  }

  if (opts.isGuest) {
    return GUEST_NAV_GROUPS.map(mapGroup).filter((g): g is NavGroup => g !== null)
  }

  const groups: NavGroup[] = []

  if (opts.isPlatformAdmin || can('platform.users') || can('user.view')) {
    const platform = mapGroup(PLATFORM_NAV_GROUP)
    if (platform) groups.push(platform)
  }

  for (const group of STAFF_NAV_GROUPS) {
    // Platform admins already get the platform overview — the staff Overview
    // direct-link stays for everyone; it is the same route for both worlds.
    const mapped = mapGroup(group)
    if (mapped) groups.push(mapped)
  }

  return groups
}
