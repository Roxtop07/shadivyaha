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
  LayoutDashboard,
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
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { AdminSidebar } from '@/components/ui/sidebar';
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

  const mobileNavItems = [
    { label: 'Overview', href: '/admin/rsvp', icon: LayoutDashboard },
    { label: 'Guests', href: '/admin/guests', icon: Users },
    { label: 'Travel', href: '/admin/travel', icon: Car },
    { label: 'Rooms', href: '/admin/rooms', icon: Hotel },
    { label: 'WhatsApp', href: '/admin/notifications', icon: MessageSquare },
  ];

  const filteredEvents = events.filter(e =>
    e.name.toLowerCase().includes(eventSearch.toLowerCase()) ||
    e.code.toLowerCase().includes(eventSearch.toLowerCase()) ||
    (e.primary_city && e.primary_city.toLowerCase().includes(eventSearch.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#FBF7F2] text-gray-900 flex">
      {/* Persistent Left Sidebar for Desktop */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-brand-gold-300/60 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Mobile Brand & Switcher */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="md:hidden p-2 rounded-xl bg-brand-ivory-100 text-brand-maroon-900 border border-brand-gold-300"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>

                <div className="md:hidden flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-brand-maroon-700 text-brand-gold-300 font-heading font-black flex items-center justify-center text-xs">
                    SV
                  </div>
                  <span className="font-heading font-bold text-sm text-brand-maroon-950">
                    Shaadi Vibha
                  </span>
                </div>

                {/* Event Switcher Button */}
                <button
                  onClick={() => setIsSwitcherOpen(true)}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-brand-ivory-100 hover:bg-brand-ivory-200 border border-brand-gold-300/80 text-left transition-all cursor-pointer group"
                >
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <div className="max-w-[200px] truncate">
                    <p className="text-[9px] uppercase font-bold text-brand-gold-800 tracking-wider">
                      Active Wedding
                    </p>
                    <p className="text-xs font-bold text-brand-maroon-950 truncate font-sans">
                      {activeEvent ? activeEvent.name : 'Select Wedding'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-brand-gold-700 group-hover:translate-y-0.5 transition-transform shrink-0" />
                </button>
              </div>

              {/* Right Utility: Multilingual Selector & User Profile */}
              <div className="flex items-center gap-2 sm:gap-3">
                <LanguageSelector variant="pill" />

                <div className="hidden sm:flex items-center gap-2.5 px-3 py-1 rounded-xl bg-brand-ivory-100 border border-brand-gold-300">
                  <div className="w-6 h-6 rounded-full bg-brand-maroon-700 text-white font-bold text-[10px] flex items-center justify-center font-heading">
                    {user?.label ? user.label[0] : 'S'}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-brand-maroon-950 leading-none">
                      {user?.label || 'Coordinator'}
                    </p>
                    <p className="text-[9px] text-brand-gold-800 uppercase font-mono mt-0.5">
                      {user?.role || 'Lead Ops'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2 rounded-xl bg-brand-ivory-100 hover:bg-brand-rose-100 text-brand-rose-700 border border-brand-gold-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Drawer */}
          {isMobileMenuOpen && (
            <div className="md:hidden bg-white border-t border-brand-gold-200 p-4 space-y-2 shadow-xl">
              {mobileNavItems.map(item => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={clsx(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all',
                      isActive
                        ? 'bg-brand-maroon-700 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-brand-ivory-100'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Event Switcher Modal */}
      <Modal
        isOpen={isSwitcherOpen}
        onClose={() => setIsSwitcherOpen(false)}
        title="Switch Active Wedding Celebration"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search wedding by couple names, city, or event code..."
              value={eventSearch}
              onChange={e => setEventSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-brand-ivory-50 border border-brand-gold-300 rounded-2xl text-xs focus:ring-1 focus:ring-brand-maroon-600 focus:outline-none"
            />
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {filteredEvents.map(event => {
              const isSelected = event.id === activeEventId;
              return (
                <div
                  key={event.id}
                  onClick={() => {
                    setActiveEventId(event.id);
                    setIsSwitcherOpen(false);
                  }}
                  className={clsx(
                    'p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between',
                    isSelected
                      ? 'border-brand-maroon-700 bg-brand-maroon-50/70 ring-1 ring-brand-maroon-600 shadow-2xs'
                      : 'border-brand-gold-200 bg-white hover:border-brand-gold-400 hover:bg-brand-ivory-50'
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-black text-sm text-brand-maroon-950">
                        {event.name}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-gold-100 text-brand-gold-900 font-bold border border-brand-gold-300">
                        {event.code}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-brand-gold-700" />
                        {event.primary_city || 'Jaipur'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-gold-700" />
                        Oct 24–26, 2026
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-brand-maroon-700 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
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
