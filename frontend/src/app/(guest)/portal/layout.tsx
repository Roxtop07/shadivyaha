'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GuestAuthProvider, useGuestAuth } from '@/context/guest-auth-context';
import {
  Calendar,
  Car,
  CheckSquare,
  Hotel,
  FileText,
  LogOut,
} from 'lucide-react';
import { clsx } from 'clsx';
import { LanguageSelector } from '@/components/ui/language-selector';
import { GuestSidebar } from '@/components/ui/sidebar';

function GuestPortalLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { guestName, dict, logout } = useGuestAuth();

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
    <div className="min-h-screen bg-[#FBF7F2] text-gray-900 flex justify-center selection:bg-brand-gold-200">
      {/* Desktop Persistent Left Sidebar */}
      <GuestSidebar />

      {/* Main App Container */}
      <div className="w-full max-w-xl flex flex-col min-h-screen bg-[#FBF7F2] shadow-2xl relative border-x border-brand-gold-200/50 pb-24 md:pb-8">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-brand-gold-300/80 px-4 py-3 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-maroon-700 text-brand-gold-300 font-heading font-black text-xs flex items-center justify-center shadow-xs">
              SV
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-brand-gold-800 font-bold leading-none">
                Shaadi Vibha Pass
              </p>
              <h1 className="text-xs font-bold text-brand-maroon-950 truncate max-w-[180px] mt-0.5 font-sans">
                {guestName ? `Namaste, ${guestName}` : 'Welcome Guest'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSelector variant="pill" />

            <button
              onClick={logout}
              title="Logout"
              className="md:hidden p-1.5 rounded-xl bg-brand-ivory-100 hover:bg-brand-rose-100 text-brand-rose-700 border border-brand-gold-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Portal Page Body */}
        <main className="flex-1 p-4 space-y-4">
          {children}
        </main>

        {/* Bottom Fixed Tab Navigation for Mobile */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 max-w-xl mx-auto bg-white/95 backdrop-blur-md border-t border-brand-gold-300/80 px-2 py-1.5 flex items-center justify-around z-40 shadow-lg">
          {tabs.map(tab => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={clsx(
                  'flex flex-col items-center justify-center p-1.5 rounded-xl transition-all duration-150 relative min-w-[56px]',
                  isActive
                    ? 'text-brand-maroon-800 font-bold'
                    : 'text-gray-500 hover:text-brand-maroon-700'
                )}
              >
                <div
                  className={clsx(
                    'p-1 rounded-xl transition-colors',
                    isActive ? 'bg-brand-maroon-50 text-brand-maroon-700' : 'text-gray-400'
                  )}
                >
                  {tab.icon}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                  {tab.label}
                </span>
                {isActive && (
                  <span className="absolute -top-1 w-6 h-0.5 rounded-full bg-brand-maroon-700" />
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
