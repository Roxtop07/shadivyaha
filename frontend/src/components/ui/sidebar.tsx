'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  Car,
  ListChecks,
  Hotel,
  MessageSquare,
  Store,
  CreditCard,
  Camera,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Heart,
  Calendar,
  LogOut,
  Shield,
  Home,
  FileText,
  Key,
} from 'lucide-react';
import { useEvent } from '@/context/event-context';
import { useAdminAuth } from '@/context/admin-auth-context';
import { useGuestAuth } from '@/context/guest-auth-context';

interface AdminSidebarProps {
  className?: string;
}

export function AdminSidebar({ className }: AdminSidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { activeEvent, events, setActiveEventId } = useEvent();
  const { user, logout } = useAdminAuth();
  const [showEventDropdown, setShowEventDropdown] = useState(false);

  const navItems = [
    {
      label: 'Overview',
      href: '/admin/rsvp',
      icon: LayoutDashboard,
      badge: null,
      phase: 1,
    },
    {
      label: 'Guest Master',
      href: '/admin/guests',
      icon: Users,
      badge: null,
      phase: 1,
    },
    {
      label: 'Travel & Arrivals',
      href: '/admin/travel',
      icon: Car,
      badge: null,
      phase: 1,
    },
    {
      label: 'Room Allocations',
      href: '/admin/rooms',
      icon: Hotel,
      badge: null,
      phase: 1,
    },
    {
      label: 'WhatsApp Bot',
      href: '/admin/notifications',
      icon: MessageSquare,
      badge: null,
      phase: 1,
    },
    {
      label: 'Vendors Directory',
      href: '#vendors',
      icon: Store,
      badge: 'Phase 2',
      disabled: true,
      phase: 2,
    },
    {
      label: 'Milestone Payments',
      href: '#payments',
      icon: CreditCard,
      badge: 'Phase 2',
      disabled: true,
      phase: 2,
    },
    {
      label: 'Live Media Gallery',
      href: '#gallery',
      icon: Camera,
      badge: 'Phase 3',
      disabled: true,
      phase: 3,
    },
  ];

  return (
    <aside
      className={clsx(
        'hidden md:flex flex-col justify-between border-r border-brand-gold-300/60 bg-white/95 backdrop-blur-xl transition-all duration-300 select-none z-40 sticky top-0 h-screen shadow-luxury',
        isCollapsed ? 'w-20' : 'w-64',
        className
      )}
    >
      {/* Top Header & Brand */}
      <div className="p-4 space-y-4">
        {/* Brand Logo / Wordmark */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-maroon-700 via-brand-maroon-800 to-brand-maroon-900 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 font-heading font-black text-sm shadow-md shrink-0">
            SV
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="font-heading font-black text-lg text-brand-maroon-900 leading-tight tracking-wide">
                Shaadi Vibha
              </h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-700">
                Wedding Command
              </p>
            </div>
          )}
        </div>

        {/* Active Wedding Event Switcher */}
        {!isCollapsed ? (
          <div className="relative">
            <button
              onClick={() => setShowEventDropdown(!showEventDropdown)}
              className="w-full p-2.5 rounded-2xl bg-brand-ivory-100/90 hover:bg-brand-ivory-200 border border-brand-gold-300/80 text-left flex items-center justify-between transition-all group"
            >
              <div className="truncate pr-2">
                <span className="text-[9px] uppercase font-bold text-brand-gold-800 block tracking-wider">
                  Active Wedding
                </span>
                <span className="text-xs font-black font-heading text-brand-maroon-950 truncate block">
                  {activeEvent ? `${activeEvent.bride_name?.split(' ')[0]} & ${activeEvent.groom_name?.split(' ')[0]}` : 'Ananya & Aarav'}
                </span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-brand-gold-600 shrink-0 group-hover:rotate-12 transition-transform" />
            </button>

            {showEventDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 p-1.5 rounded-2xl bg-white border border-brand-gold-300 shadow-xl z-50 space-y-1">
                {events.map((evt) => (
                  <button
                    key={evt.id}
                    onClick={() => {
                      setActiveEventId(evt.id);
                      setShowEventDropdown(false);
                    }}
                    className={clsx(
                      'w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all',
                      evt.id === activeEvent?.id
                        ? 'bg-brand-maroon-700 text-white'
                        : 'text-gray-700 hover:bg-brand-ivory-100'
                    )}
                  >
                    <div className="font-heading font-bold">{evt.name}</div>
                    <div className="text-[10px] opacity-80">{evt.primary_city || 'Jaipur'}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="w-8 h-8 rounded-xl bg-brand-ivory-100 border border-brand-gold-300 flex items-center justify-center text-brand-gold-700 text-[10px] font-bold">
              {activeEvent?.code || 'SV'}
            </span>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-1 pt-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin/rsvp' && pathname?.startsWith(item.href));
            const Icon = item.icon;

            if (item.disabled) {
              return (
                <div
                  key={item.label}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold text-gray-400 cursor-not-allowed opacity-60 select-none',
                    isCollapsed && 'justify-center'
                  )}
                  title={`${item.label} (Planned for ${item.badge})`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-gray-400" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between w-full">
                      <span>{item.label}</span>
                      <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-gray-100 text-gray-500 border border-gray-200">
                        {item.badge}
                      </span>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all group relative',
                  isActive
                    ? 'bg-brand-maroon-700 text-white shadow-md'
                    : 'text-gray-700 hover:bg-brand-ivory-100 hover:text-brand-maroon-900',
                  isCollapsed && 'justify-center'
                )}
                title={item.label}
              >
                <Icon
                  className={clsx(
                    'w-4 h-4 shrink-0 transition-transform group-hover:scale-110',
                    isActive ? 'text-brand-gold-300' : 'text-brand-gold-700'
                  )}
                />
                {!isCollapsed && (
                  <span className="font-sans truncate tracking-tight">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer: User Status & Collapse Toggle */}
      <div className="p-3 border-t border-brand-gold-200/80 space-y-2">
        {!isCollapsed && (
          <div className="flex items-center justify-between p-2 rounded-2xl bg-brand-ivory-100/70 border border-brand-gold-200/60">
            <div className="truncate pr-2">
              <span className="text-[11px] font-bold text-brand-maroon-950 block truncate">
                {user?.label || 'Staff Coordinator'}
              </span>
              <span className="text-[9px] text-gray-500 block uppercase font-mono">
                {user?.role || 'Lead Ops'}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-xl hover:bg-white text-gray-500 hover:text-brand-rose-600 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center gap-2 p-2 rounded-2xl bg-brand-ivory-50 hover:bg-brand-ivory-200 text-gray-600 hover:text-brand-maroon-950 text-xs font-bold transition-all cursor-pointer border border-brand-gold-200/60"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-brand-gold-700" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 text-brand-gold-700" />
              <span>Collapse Menu</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export function GuestSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { guestId, logout } = useGuestAuth();

  const guestNavItems = [
    { label: 'Home & Schedule', href: '/portal/home', icon: Home },
    { label: 'My Travel & Pickup', href: '/portal/travel', icon: Car },
    { label: 'RSVP Attendance', href: '/portal/rsvp', icon: CheckSquare },
    { label: 'My Room & Keys', href: '/portal/room', icon: Key },
    { label: 'Govt ID Upload', href: '/portal/documents', icon: FileText },
  ];

  return (
    <aside
      className={clsx(
        'hidden md:flex flex-col justify-between w-60 border-r border-brand-gold-300/60 bg-white/95 backdrop-blur-xl sticky top-0 h-screen shadow-luxury p-4 select-none z-40',
        className
      )}
    >
      <div className="space-y-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-brand-maroon-700 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 font-heading font-black text-xs shadow-md shrink-0">
            SV
          </div>
          <div>
            <h1 className="font-heading font-black text-base text-brand-maroon-900 leading-tight">
              Shaadi Vibha
            </h1>
            <p className="text-[9px] uppercase font-bold tracking-widest text-brand-gold-700">
              Guest Digital Pass
            </p>
          </div>
        </div>

        {/* Guest Nav */}
        <nav className="space-y-1.5 pt-2">
          {guestNavItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all group',
                  isActive
                    ? 'bg-brand-maroon-700 text-white shadow-md'
                    : 'text-gray-700 hover:bg-brand-ivory-100 hover:text-brand-maroon-900'
                )}
              >
                <Icon
                  className={clsx(
                    'w-4 h-4 shrink-0 transition-transform group-hover:scale-110',
                    isActive ? 'text-brand-gold-300' : 'text-brand-gold-700'
                  )}
                />
                <span className="font-sans">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-3 border-t border-brand-gold-200/80">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-brand-ivory-100 hover:bg-brand-rose-50 text-gray-600 hover:text-brand-rose-700 text-xs font-bold transition-all cursor-pointer border border-brand-gold-200/60"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit Guest Pass</span>
        </button>
      </div>
    </aside>
  );
}
