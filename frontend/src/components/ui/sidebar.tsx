'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  CalendarHeart,
  ShieldCheck,
  CheckSquare,
  Users,
  MessageSquare,
  BarChart3,
  PieChart,
  Clock,
  FileText,
  Bookmark,
  FolderKanban,
  Hotel,
  Car,
  History,
  Sparkles,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Home,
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

  // Grouped Navigation Items (v3 Full Suite)
  const weddingNav = [
    { label: 'Overview', href: '/admin/rsvp', icon: LayoutDashboard, badge: null, phase: 1 },
    { label: 'Event Details', href: '/admin/details', icon: CalendarHeart, badge: null, phase: 1 },
    { label: 'Departments & Team', href: '/admin/departments', icon: ShieldCheck, badge: '6 Teams', phase: 1 },
    { label: 'Checklist', href: '/admin/checklist', icon: CheckSquare, badge: '4', phase: 1 },
    { label: 'Guest Master', href: '/admin/guests', icon: Users, badge: '300', phase: 1 },
    { label: 'Inbox & Broadcasts', href: '/admin/notifications', icon: MessageSquare, badge: '3', phase: 1 },
    { label: 'Reports', href: '/admin/reports', icon: BarChart3, badge: null, phase: 1 },
    { label: 'Report Builder', href: '#report-builder', icon: PieChart, badge: 'Soon', disabled: true, phase: 2 },
    { label: 'Showflow Schedule', href: '/admin/showflow', icon: Clock, badge: null, phase: 1 },
    { label: 'Minutes & Decisions', href: '/admin/minutes', icon: FileText, badge: null, phase: 1 },
    { label: 'Templates', href: '/admin/templates', icon: Bookmark, badge: '12', phase: 1 },
    { label: 'Wedding Drive', href: '#drive', icon: FolderKanban, badge: 'Soon', disabled: true, phase: 2 },
    { label: 'Hospitality & Rooms', href: '/admin/rooms', icon: Hotel, badge: null, phase: 1 },
    { label: 'Travel Desk', href: '/admin/travel', icon: Car, badge: '50 Pickups', phase: 1 },
    { label: 'Activity Log', href: '/admin/activity', icon: History, badge: '18', phase: 1 },
  ];

  const quickLinks = [
    { label: 'All Weddings Grid', href: '/admin/weddings', icon: Sparkles },
  ];

  return (
    <aside
      className={clsx(
        'hidden md:flex flex-col justify-between border-r border-[#D97387]/20 bg-white/95 backdrop-blur-xl transition-all duration-300 select-none z-40 sticky top-0 h-screen shadow-luxury',
        isCollapsed ? 'w-20' : 'w-68',
        className
      )}
    >
      {/* Top Header & Event Switcher (Pinned) */}
      <div className="p-4 border-b border-[#D97387]/15 space-y-3 shrink-0">
        {/* Brand Logo / Wordmark */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white border border-[#D97387]/40 p-1 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
            <img
              src="/images/logo_sharp.png"
              alt="Shaddi Vivah"
              className="w-full h-full object-contain"
            />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="font-heading font-black text-lg text-[#391F38] leading-tight tracking-wide">
                Shaddi Vivah
              </h1>
              <p className="text-[9px] uppercase font-bold tracking-widest text-[#D97387] font-sans">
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
              className="w-full p-2.5 rounded-2xl bg-[#FFF9F8] hover:bg-[#FCE5E2] border border-[#D97387]/30 text-left flex items-center justify-between transition-all group cursor-pointer"
            >
              <div className="truncate pr-2">
                <span className="text-[9px] uppercase font-bold text-[#D97387] block tracking-wider font-sans">
                  Active Wedding
                </span>
                <span className="text-xs font-black font-heading text-[#391F38] truncate block">
                  {activeEvent ? `${activeEvent.bride_name?.split(' ')[0]} & ${activeEvent.groom_name?.split(' ')[0]}` : 'Ananya & Aarav'}
                </span>
              </div>
              <Sparkles className="w-3.5 h-3.5 text-[#D97387] shrink-0 group-hover:rotate-12 transition-transform" />
            </button>

            {showEventDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 p-1.5 rounded-2xl bg-white border border-[#D97387]/30 shadow-xl z-50 space-y-1">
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
                        ? 'bg-[#5E3D5C] text-white'
                        : 'text-gray-700 hover:bg-[#FFF9F8]'
                    )}
                  >
                    <div className="font-heading font-bold">{evt.name}</div>
                    <div className="text-[10px] opacity-80 font-sans">{evt.primary_city || 'Jaipur'}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="w-8 h-8 rounded-xl bg-[#FFF9F8] border border-[#D97387]/30 flex items-center justify-center text-[#5E3D5C] text-[10px] font-bold">
              {activeEvent?.code || 'SV'}
            </span>
          </div>
        )}
      </div>

      {/* Scrollable Navigation Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5 scrollbar-thin scrollbar-thumb-[#D97387]/20">
        {/* Section: WEDDING */}
        <div className="space-y-1">
          {!isCollapsed && (
            <p className="px-3 py-1 text-[10px] uppercase font-extrabold tracking-widest text-[#7D7992] font-sans">
              Wedding Modules
            </p>
          )}

          {weddingNav.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin/rsvp' && pathname?.startsWith(item.href));
            const Icon = item.icon;

            if (item.disabled) {
              return (
                <div
                  key={item.label}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold text-gray-400 cursor-not-allowed opacity-60 select-none font-sans',
                    isCollapsed && 'justify-center'
                  )}
                  title={`${item.label} (${item.badge})`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-gray-400" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between w-full">
                      <span className="truncate">{item.label}</span>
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
                  'flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold transition-all group relative font-sans',
                  isActive
                    ? 'bg-[#5E3D5C] text-white shadow-md'
                    : 'text-gray-700 hover:bg-[#FFF9F8] hover:text-[#5E3D5C]',
                  isCollapsed && 'justify-center'
                )}
                title={item.label}
              >
                <Icon
                  className={clsx(
                    'w-4 h-4 shrink-0 transition-transform group-hover:scale-110',
                    isActive ? 'text-[#FAD3CE]' : 'text-[#D97387]'
                  )}
                />
                {!isCollapsed && (
                  <div className="flex items-center justify-between w-full">
                    <span className="truncate tracking-tight">{item.label}</span>
                    {item.badge && (
                      <span
                        className={clsx(
                          'text-[9px] font-extrabold px-1.5 py-0.2 rounded-full font-mono shrink-0 ml-1',
                          isActive
                            ? 'bg-[#D97387] text-white'
                            : 'bg-[#FFF2F0] text-[#D97387] border border-[#D97387]/30'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
                {isCollapsed && item.badge && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D97387] ring-2 ring-white" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Section: QUICK LINKS */}
        <div className="space-y-1 pt-2 border-t border-[#D97387]/15">
          {!isCollapsed && (
            <p className="px-3 py-1 text-[10px] uppercase font-extrabold tracking-widest text-[#7D7992] font-sans">
              Quick Links
            </p>
          )}

          {quickLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-bold transition-all group font-sans',
                  isActive
                    ? 'bg-[#5E3D5C] text-white shadow-md'
                    : 'text-gray-700 hover:bg-[#FFF9F8] hover:text-[#5E3D5C]',
                  isCollapsed && 'justify-center'
                )}
                title={item.label}
              >
                <Icon
                  className={clsx(
                    'w-4 h-4 shrink-0 transition-transform group-hover:scale-110',
                    isActive ? 'text-[#FAD3CE]' : 'text-[#D97387]'
                  )}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Footer (Pinned / Never Scrolls Away) */}
      <div className="p-3 border-t border-[#D97387]/20 space-y-2 shrink-0 bg-white/95">
        {!isCollapsed && (
          <div className="flex items-center justify-between p-2 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/20">
            <div className="truncate pr-2">
              <span className="text-[11px] font-bold text-[#391F38] block truncate font-sans">
                {user?.label || 'Staff Coordinator'}
              </span>
              <span className="text-[9px] text-[#7D7992] block uppercase font-mono">
                {user?.role || 'Lead Ops'}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-xl hover:bg-white text-gray-500 hover:text-[#D97387] transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center gap-2 p-2 rounded-2xl bg-[#FAF6F6] hover:bg-[#FCE5E2] text-gray-600 hover:text-[#5E3D5C] text-xs font-bold transition-all cursor-pointer border border-[#D97387]/20 font-sans"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-[#D97387]" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 text-[#D97387]" />
              <span>Collapse Sidebar</span>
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
        'hidden md:flex flex-col justify-between w-60 border-r border-[#D97387]/20 bg-white/95 backdrop-blur-xl sticky top-0 h-screen shadow-luxury p-4 select-none z-40',
        className
      )}
    >
      <div className="space-y-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-white border border-[#D97387]/40 p-1 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
            <img
              src="/images/logo_sharp.png"
              alt="Shaddi Vivah"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-heading font-black text-base text-[#391F38] leading-tight">
              Shaddi Vivah
            </h1>
            <p className="text-[9px] uppercase font-bold tracking-widest text-[#D97387]">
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
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all group font-sans',
                  isActive
                    ? 'bg-[#5E3D5C] text-white shadow-md'
                    : 'text-gray-700 hover:bg-[#FFF9F8] hover:text-[#5E3D5C]'
                )}
              >
                <Icon
                  className={clsx(
                    'w-4 h-4 shrink-0 transition-transform group-hover:scale-110',
                    isActive ? 'text-[#FAD3CE]' : 'text-[#D97387]'
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-3 border-t border-[#D97387]/20">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-[#FFF9F8] hover:bg-[#FCE5E2] text-gray-600 hover:text-[#D97387] text-xs font-bold transition-all cursor-pointer border border-[#D97387]/20 font-sans"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit Guest Pass</span>
        </button>
      </div>
    </aside>
  );
}
