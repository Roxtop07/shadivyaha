'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GuestAuthProvider, useGuestAuth } from '@/context/guest-auth-context';
import {
  Sparkles,
  Calendar,
  Car,
  CheckSquare,
  Hotel,
  FileText,
  Globe,
  LogOut,
} from 'lucide-react';
import { clsx } from 'clsx';

function GuestPortalLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { guestName, eventName, eventCode, language, setLanguage, dict, logout, token } = useGuestAuth();

  // If on login page, render plain without navigation shell
  if (pathname === '/portal/login') {
    return <>{children}</>;
  }

  const tabs = [
    {
      label: dict.portal.tabs.home,
      href: '/portal/home',
      icon: <Calendar className="w-5 h-5" />,
    },
    {
      label: dict.portal.tabs.travel,
      href: '/portal/travel',
      icon: <Car className="w-5 h-5" />,
    },
    {
      label: dict.portal.tabs.rsvp,
      href: '/portal/rsvp',
      icon: <CheckSquare className="w-5 h-5" />,
    },
    {
      label: dict.portal.tabs.room,
      href: '/portal/room',
      icon: <Hotel className="w-5 h-5" />,
    },
    {
      label: dict.portal.tabs.docs,
      href: '/portal/documents',
      icon: <FileText className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1E252B] flex flex-col justify-between selection:bg-brand-gold-200">
      {/* Mobile-First App Shell (Max width constraint on desktop for authentic mobile app feel) */}
      <div className="w-full max-w-lg mx-auto bg-[#FAF7F2] min-h-screen flex flex-col shadow-2xl relative border-x border-brand-gold-200/50 pb-24">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-regal-gradient text-white px-4 py-3.5 shadow-md flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-burgundy-800 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 font-serif font-black text-sm">
              SV
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-brand-gold-300 font-bold leading-none">
                GUEST PORTAL
              </p>
              <h1 className="text-xs font-bold text-white truncate max-w-[200px] mt-0.5 font-sans">
                {guestName ? `Namaste, ${guestName}` : 'Welcome Guest'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-brand-gold-400/40 text-[11px] font-bold text-brand-gold-200 transition-colors"
            >
              <Globe className="w-3 h-3" />
              <span>{language === 'en' ? 'हिंदी' : 'English'}</span>
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Portal Page Body */}
        <main className="flex-1 p-4 space-y-4">
          {children}
        </main>

        {/* Bottom Fixed Tab Navigation (Mobile App Bar) */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white/95 backdrop-blur-md border-t border-brand-gold-300/80 px-2 py-1.5 pb-safe flex items-center justify-around z-40 shadow-lg">
          {tabs.map(tab => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={clsx(
                  'flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 relative min-w-[56px]',
                  isActive
                    ? 'text-brand-burgundy-900 font-bold'
                    : 'text-gray-400 hover:text-gray-700 font-medium'
                )}
              >
                <div
                  className={clsx(
                    'p-1 rounded-lg transition-transform',
                    isActive && 'text-brand-burgundy-700 -translate-y-0.5'
                  )}
                >
                  {tab.icon}
                </div>
                <span className="text-[10px] tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
                {isActive && (
                  <span className="w-1 h-1 rounded-full bg-brand-burgundy-700 absolute bottom-0" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function GuestPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <GuestAuthProvider>
      <GuestPortalLayoutContent>{children}</GuestPortalLayoutContent>
    </GuestAuthProvider>
  );
}
