'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AdminAuthProvider, useAdminAuth } from '@/context/admin-auth-context';
import { EventProvider, useEvent } from '@/context/event-context';
import {
  LayoutDashboard,
  Users,
  Car,
  Hotel,
  MessageSquare,
  ShieldCheck,
  CheckSquare,
  BarChart3,
  Clock,
  FileText,
  Bookmark,
  Sparkles,
  Search,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Calendar,
  MapPin,
  Check,
  Layers,
  HelpCircle,
  Settings,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { AdminSidebar } from '@/components/ui/sidebar';
import { LanguageSelector } from '@/components/ui/language-selector';
import { clsx } from 'clsx';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAdminAuth();
  const { events, activeEvent, activeEventId, setActiveEventId } = useEvent();
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [eventSearch, setEventSearch] = useState('');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // If on login page, render plain without shell
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // 5 Key Mobile Bottom Navigation Tabs (Thumb Accessible)
  const mobileBottomTabs = [
    { label: 'Overview', href: '/admin/rsvp', icon: LayoutDashboard },
    { label: 'Guests', href: '/admin/guests', icon: Users, badge: '300' },
    { label: 'Travel', href: '/admin/travel', icon: Car, badge: '50' },
    { label: 'Suites', href: '/admin/rooms', icon: Hotel },
    { label: 'Teams', href: '/admin/departments', icon: ShieldCheck },
  ];

  // Full Menu for Slide-Over Drawer
  const weddingModules = [
    { label: 'Overview', href: '/admin/rsvp', icon: LayoutDashboard, badge: null },
    { label: 'Event Details', href: '/admin/details', icon: Calendar, badge: null },
    { label: 'Departments & Team', href: '/admin/departments', icon: ShieldCheck, badge: '6 Teams' },
    { label: 'Checklist', href: '/admin/checklist', icon: CheckSquare, badge: '4' },
    { label: 'Guest Master', href: '/admin/guests', icon: Users, badge: '300' },
    { label: 'Inbox & Broadcasts', href: '/admin/notifications', icon: MessageSquare, badge: '3' },
    { label: 'Reports', href: '/admin/reports', icon: BarChart3, badge: null },
    { label: 'Showflow Schedule', href: '/admin/showflow', icon: Clock, badge: null },
    { label: 'Minutes & Decisions', href: '/admin/minutes', icon: FileText, badge: null },
    { label: 'Templates', href: '/admin/templates', icon: Bookmark, badge: '12' },
    { label: 'Hospitality & Rooms', href: '/admin/rooms', icon: Hotel, badge: null },
    { label: 'Travel Desk', href: '/admin/travel', icon: Car, badge: '50 Pickups' },
  ];

  const filteredEvents = events.filter(e =>
    e.name.toLowerCase().includes(eventSearch.toLowerCase()) ||
    e.code.toLowerCase().includes(eventSearch.toLowerCase()) ||
    (e.primary_city && e.primary_city.toLowerCase().includes(eventSearch.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#FAF6F6] text-[#281327] flex font-sans selection:bg-[#F9CAD7] selection:text-[#5E3D5C]">
      {/* Desktop Persistent Left Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-8">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-[#D97387]/20 shadow-xs">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-14 sm:h-16">
              {/* Mobile Brand Logo & Drawer Button */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setIsMobileDrawerOpen(true)}
                  className="md:hidden p-2 rounded-2xl bg-[#FFF9F8] hover:bg-[#FCE5E2] text-[#5E3D5C] border border-[#D97387]/30 transition-colors cursor-pointer"
                  aria-label="Open navigation menu"
                >
                  <Menu className="w-5 h-5 text-[#D97387]" />
                </button>

                <div className="md:hidden flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#D97387]/40 p-0.5 flex items-center justify-center shadow-xs overflow-hidden">
                    <img
                      src="/images/logo_sharp.png"
                      alt="Shaddi Vivah"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h1 className="font-heading font-black text-sm text-[#391F38] leading-tight">
                      Shaddi Vivah
                    </h1>
                    <p className="text-[8px] uppercase tracking-widest text-[#D97387] font-bold">
                      Ops Command
                    </p>
                  </div>
                </div>

                {/* Active Wedding Switcher Button */}
                <button
                  onClick={() => setIsSwitcherOpen(true)}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FFF9F8] hover:bg-[#FCE5E2] border border-[#D97387]/30 text-left transition-all cursor-pointer group"
                >
                  <div className="w-2 h-2 rounded-full bg-[#2E6F54] animate-ping" />
                  <div className="max-w-[220px] truncate">
                    <p className="text-[9px] uppercase font-bold text-[#D97387] tracking-wider">
                      Active Wedding
                    </p>
                    <p className="text-xs font-bold text-[#391F38] truncate font-heading">
                      {activeEvent ? activeEvent.name : 'Select Wedding'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#D97387] group-hover:translate-y-0.5 transition-transform shrink-0" />
                </button>
              </div>

              {/* Right Utility: Event Pill (Mobile), Language Selector, Profile */}
              <div className="flex items-center gap-2">
                {/* Mobile Quick Event Pill */}
                <button
                  onClick={() => setIsSwitcherOpen(true)}
                  className="sm:hidden flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFF9F8] border border-[#D97387]/30 text-[10px] font-bold text-[#391F38] truncate max-w-[130px]"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#2E6F54]" />
                  <span className="truncate">{activeEvent ? activeEvent.bride_name?.split(' ')[0] : 'Ananya'}</span>
                  <ChevronDown className="w-3 h-3 text-[#D97387] shrink-0" />
                </button>

                <LanguageSelector variant="pill" />

                {/* Desktop Coordinator Badge */}
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/30">
                  <div className="w-6 h-6 rounded-full bg-[#5E3D5C] text-[#FAD3CE] font-bold text-[10px] flex items-center justify-center font-heading">
                    {user?.label ? user.label[0] : 'S'}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#391F38] leading-none font-sans">
                      {user?.label || 'Coordinator'}
                    </p>
                    <p className="text-[8px] text-[#D97387] uppercase font-mono mt-0.5 font-bold">
                      {user?.role || 'Lead Ops'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2 rounded-2xl bg-[#FFF9F8] hover:bg-[#FFF2F0] text-gray-500 hover:text-[#D97387] border border-[#D97387]/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
          {children}
        </main>
      </div>

      {/* 📱 Mobile Fixed Bottom Navigation Bar (Thumb Zone) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-t border-[#D97387]/30 px-1 py-1.5 shadow-2xl flex items-center justify-around safe-area-bottom">
        {mobileBottomTabs.map((tab) => {
          const isActive = pathname === tab.href || (tab.href !== '/admin/rsvp' && pathname?.startsWith(tab.href));
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={clsx(
                'flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all relative min-w-[56px] min-h-[46px]',
                isActive
                  ? 'text-[#5E3D5C] font-extrabold'
                  : 'text-gray-500 hover:text-[#5E3D5C]'
              )}
            >
              <div className="relative">
                <Icon className={clsx('w-5 h-5 transition-transform', isActive && 'scale-110 text-[#5E3D5C]')} />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 text-[8px] font-black px-1 rounded-full bg-[#D97387] text-white">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className={clsx('text-[10px] mt-0.5 tracking-tight font-sans', isActive ? 'text-[#5E3D5C] font-black' : 'text-gray-500 font-medium')}>
                {tab.label}
              </span>
              {isActive && (
                <div className="w-4 h-0.5 bg-[#D97387] rounded-full mt-0.5" />
              )}
            </Link>
          );
        })}

        {/* More / Menu Drawer Trigger */}
        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl text-gray-500 hover:text-[#5E3D5C] transition-all min-w-[56px] min-h-[46px]"
        >
          <Layers className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 tracking-tight font-sans font-medium">Menu</span>
        </button>
      </nav>

      {/* 📱 Full Mobile Slide-Over Navigation Drawer */}
      {isMobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
          />

          {/* Drawer Panel */}
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden z-10 animate-in slide-in-from-left duration-200 border-r border-[#D97387]/30">
            {/* Drawer Header */}
            <div className="p-4 border-b border-[#D97387]/20 bg-gradient-to-r from-[#FFF9F8] via-white to-[#FCE5E2] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-white border border-[#D97387]/40 p-1 flex items-center justify-center shadow-xs overflow-hidden">
                  <img
                    src="/images/logo_sharp.png"
                    alt="Shaddi Vivah"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-heading font-black text-base text-[#391F38]">
                    Shaddi Vivah
                  </h3>
                  <p className="text-[9px] uppercase tracking-widest text-[#D97387] font-bold">
                    Full Operations Menu
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active Wedding Switcher Button in Drawer */}
            <div className="p-3 border-b border-[#D97387]/15">
              <button
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  setIsSwitcherOpen(true);
                }}
                className="w-full p-2.5 rounded-2xl bg-[#FFF9F8] hover:bg-[#FCE5E2] border border-[#D97387]/30 text-left flex items-center justify-between"
              >
                <div className="truncate pr-2">
                  <span className="text-[9px] uppercase font-bold text-[#D97387] block tracking-wider">
                    Active Wedding (Tap to Switch)
                  </span>
                  <span className="text-xs font-black font-heading text-[#391F38] truncate block">
                    {activeEvent ? activeEvent.name : 'Select Wedding'}
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-[#D97387] shrink-0" />
              </button>
            </div>

            {/* Scrollable Navigation Links */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div className="space-y-1">
                <p className="px-3 text-[9px] uppercase font-extrabold tracking-widest text-[#7D7992]">
                  Wedding Modules
                </p>
                {weddingModules.map((item) => {
                  const isActive = pathname === item.href || (item.href !== '/admin/rsvp' && pathname?.startsWith(item.href));
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className={clsx(
                        'flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-bold transition-all',
                        isActive
                          ? 'bg-[#5E3D5C] text-white shadow-md'
                          : 'text-gray-700 hover:bg-[#FFF9F8] hover:text-[#5E3D5C]'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={clsx('w-4 h-4', isActive ? 'text-[#FAD3CE]' : 'text-[#D97387]')} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className={clsx(
                          'text-[9px] font-bold px-2 py-0.2 rounded-full font-mono',
                          isActive ? 'bg-[#D97387] text-white' : 'bg-[#FFF2F0] text-[#D97387] border border-[#D97387]/30'
                        )}>
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className="space-y-1 pt-2 border-t border-[#D97387]/15">
                <p className="px-3 text-[9px] uppercase font-extrabold tracking-widest text-[#7D7992]">
                  Quick Links
                </p>
                <Link
                  href="/admin/weddings"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-gray-700 hover:bg-[#FFF9F8]"
                >
                  <Sparkles className="w-4 h-4 text-[#D97387]" />
                  <span>All Weddings Master Grid</span>
                </Link>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-3 border-t border-[#D97387]/20 bg-[#FAF6F6] flex items-center justify-between">
              <div className="truncate pr-2">
                <p className="text-xs font-bold text-[#391F38] truncate">{user?.label || 'Staff Coordinator'}</p>
                <p className="text-[9px] text-[#7D7992] uppercase font-mono">{user?.role || 'Lead Ops'}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-xl bg-white border border-[#D97387]/20 text-gray-600 hover:text-[#D97387]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Switcher Modal */}
      <Modal
        isOpen={isSwitcherOpen}
        onClose={() => setIsSwitcherOpen(false)}
        title="Switch Active Wedding Celebration"
      >
        <div className="space-y-4 font-sans">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search wedding by couple names or city..."
              value={eventSearch}
              onChange={e => setEventSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF9F8] border border-gray-300 rounded-2xl text-xs focus:ring-1 focus:ring-[#5E3D5C] focus:outline-none"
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
                      ? 'border-[#5E3D5C] bg-[#FFF2F0] ring-1 ring-[#5E3D5C] shadow-2xs'
                      : 'border-gray-200 bg-white hover:border-[#D97387] hover:bg-[#FFF9F8]'
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-heading font-black text-sm text-[#391F38]">
                        {event.name}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFF2F0] text-[#5E3D5C] font-bold border border-[#D97387]/30">
                        {event.code}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#D97387]" />
                        {event.primary_city || 'Jaipur'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#D97387]" />
                        Oct 24–26, 2026
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-[#5E3D5C] text-white flex items-center justify-center shrink-0 shadow-2xs">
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
