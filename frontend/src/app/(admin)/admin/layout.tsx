'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  AdminAuthProvider,
  useAdminAuth,
} from '@/context/admin-auth-context';
import { EventProvider, useEvent } from '@/context/event-context';
import {
  Users,
  CalendarCheck,
  Car,
  Hotel,
  MessageSquare,
  ChevronDown,
  LogOut,
  Sparkles,
  Calendar,
  MapPin,
  Check,
  Search,
  Menu,
  X,
  Store,
  CreditCard,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { LanguageSelector } from '@/components/ui/language-selector';
import { useI18n } from '@/context/i18n-context';
import { clsx } from 'clsx';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAdminAuth();
  const { dict } = useI18n();
  const { events, activeEvent, activeEventId, setActiveEventId } = useEvent();
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [eventSearch, setEventSearch] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // If on login page, render plain without shell
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const navItems = [
    {
      label: dict.admin.nav.guests,
      href: '/admin/guests',
      icon: <Users className="w-4 h-4" />,
      badge: 'Master',
    },
    {
      label: dict.admin.nav.rsvp,
      href: '/admin/rsvp',
      icon: <CalendarCheck className="w-4 h-4" />,
    },
    {
      label: dict.admin.nav.travel,
      href: '/admin/travel',
      icon: <Car className="w-4 h-4" />,
      badge: 'Live SOP',
    },
    {
      label: dict.admin.nav.rooms,
      href: '/admin/rooms',
      icon: <Hotel className="w-4 h-4" />,
    },
    {
      label: dict.admin.nav.notifications,
      href: '/admin/notifications',
      icon: <MessageSquare className="w-4 h-4" />,
    },
  ];

  const phase2Items = [
    { label: 'Vendor Directory', icon: <Store className="w-4 h-4" />, phase: 'Phase 2' },
    { label: 'Payments & Milestones', icon: <CreditCard className="w-4 h-4" />, phase: 'Phase 2' },
  ];

  const filteredEvents = events.filter(e =>
    e.name.toLowerCase().includes(eventSearch.toLowerCase()) ||
    e.code.toLowerCase().includes(eventSearch.toLowerCase()) ||
    (e.primary_city && e.primary_city.toLowerCase().includes(eventSearch.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#F8F5EE]/70 flex flex-col">
      {/* Top Persistent Header */}
      <header className="sticky top-0 z-30 bg-regal-gradient text-white border-b border-brand-burgundy-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Event Switcher */}
            <div className="flex items-center gap-4">
              <Link href="/admin/guests" className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-burgundy-800 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 font-serif font-black text-lg shadow-sm">
                  SV
                </div>
                <div className="hidden sm:block">
                  <span className="font-heading font-black tracking-wide text-white text-base block leading-none">
                    SHADDI VIVAH
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-brand-gold-300 font-semibold">
                    Ops Command
                  </span>
                </div>
              </Link>

              <div className="h-6 w-px bg-white/20 hidden sm:block" />

              {/* Event Switcher Button */}
              <button
                onClick={() => setIsSwitcherOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-brand-gold-400/40 text-left transition-all cursor-pointer group"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <div className="max-w-[200px] sm:max-w-[260px] truncate">
                  <p className="text-[10px] uppercase font-bold text-brand-gold-300 tracking-wider">
                    Active Wedding
                  </p>
                  <p className="text-xs font-semibold text-white truncate font-sans">
                    {activeEvent ? activeEvent.name : 'Select Wedding'}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4 text-brand-gold-300 group-hover:translate-y-0.5 transition-transform shrink-0" />
              </button>
            </div>

            {/* Right: Language Selector & Staff User Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSelector variant="pill" />

              <div className="hidden md:flex items-center gap-2.5 px-3 py-1 rounded-lg bg-white/10 border border-white/10">
                <div className="w-7 h-7 rounded-full bg-brand-gold-500 text-brand-burgundy-950 font-bold text-xs flex items-center justify-center font-heading">
                  {user?.label ? user.label[0] : 'K'}
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-white leading-none">
                    {user?.label || 'Coordinator'}
                  </p>
                  <p className="text-[10px] text-brand-gold-300 capitalize mt-0.5">
                    {user?.role || 'Staff Lead'}
                  </p>
                </div>
              </div>

              <button
                onClick={logout}
                title="Sign out"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-brand-gold-200 hover:text-white transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg bg-white/10 text-white"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <div className="hidden md:block bg-brand-burgundy-950/80 border-t border-brand-burgundy-900/60 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <nav className="flex space-x-1 py-1">
              {navItems.map(item => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      'flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150',
                      isActive
                        ? 'bg-brand-burgundy-700 text-white shadow-xs border border-brand-gold-500/50'
                        : 'text-gray-300 hover:text-white hover:bg-white/5'
                    )}
                  >
                    <span className={isActive ? 'text-brand-gold-300' : 'text-gray-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-brand-gold-400/20 text-brand-gold-300 border border-brand-gold-400/40">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Reserved Phase 2 Nav items */}
            <div className="flex items-center gap-2 py-1 opacity-50">
              {phase2Items.map(item => (
                <div
                  key={item.label}
                  title="Enabled in Phase 2"
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-gray-400 cursor-not-allowed"
                >
                  {item.icon}
                  <span>{item.label}</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-white/10 text-gray-400">
                    {item.phase}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-brand-burgundy-950 border-t border-brand-burgundy-800 p-4 space-y-2">
            {navItems.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={clsx(
                    'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold',
                    isActive
                      ? 'bg-brand-burgundy-700 text-white'
                      : 'text-gray-300 hover:bg-white/10'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-brand-gold-400/20 text-brand-gold-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Page Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Event Switcher Modal */}
      <Modal
        isOpen={isSwitcherOpen}
        onClose={() => setIsSwitcherOpen(false)}
        title="Switch Active Wedding Project"
        subtitle="Select the wedding event you want to manage across all ops screens."
        maxWidth="xl"
      >
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search wedding name, code, city..."
              value={eventSearch}
              onChange={e => setEventSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600"
            />
          </div>

          {/* Events List */}
          <div className="space-y-2.5 max-h-96 overflow-y-auto">
            {filteredEvents.map(evt => {
              const isSelected = evt.id === activeEventId;
              return (
                <div
                  key={evt.id}
                  onClick={() => {
                    setActiveEventId(evt.id);
                    setIsSwitcherOpen(false);
                  }}
                  className={clsx(
                    'p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between',
                    isSelected
                      ? 'bg-brand-burgundy-50 border-brand-burgundy-600 shadow-sm'
                      : 'bg-white hover:bg-gray-50 border-gray-200'
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-bold text-brand-burgundy-950 text-base">
                        {evt.name}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] uppercase font-bold bg-brand-burgundy-700 text-white px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-gold-600" />
                        {evt.start_date} to {evt.end_date}
                      </span>
                      {evt.primary_city && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-brand-gold-600" />
                          {evt.primary_city}
                        </span>
                      )}
                      <span className="font-mono text-gray-400">
                        {evt.code}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-brand-burgundy-700 text-white flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </div>
                    ) : (
                      <Button variant="outline" size="sm">
                        Select
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <EventProvider>
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </EventProvider>
    </AdminAuthProvider>
  );
}
