'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GuestAuthProvider, useGuestAuth } from '@/context/guest-auth-context';
import {
  Home,
  Car,
  CheckSquare,
  Hotel,
  FileText,
  LogOut,
  Sparkles,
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
      label: dict?.portal?.tabs?.home || 'Home',
      href: '/portal/home',
      icon: Home,
    },
    {
      label: dict?.portal?.tabs?.travel || 'Travel',
      href: '/portal/travel',
      icon: Car,
    },
    {
      label: dict?.portal?.tabs?.rsvp || 'RSVP',
      href: '/portal/rsvp',
      icon: CheckSquare,
    },
    {
      label: dict?.portal?.tabs?.room || 'My Room',
      href: '/portal/room',
      icon: Hotel,
    },
    {
      label: dict?.portal?.tabs?.docs || 'Govt ID',
      href: '/portal/documents',
      icon: FileText,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F6] text-[#281327] flex justify-center selection:bg-[#F9CAD7] selection:text-[#5E3D5C] font-sans">
      {/* Desktop Persistent Left Sidebar */}
      <GuestSidebar />

      {/* Main Mobile/Desktop App Shell */}
      <div className="w-full max-w-xl flex flex-col min-h-screen bg-[#FAF6F6] shadow-2xl relative border-x border-[#D97387]/20 pb-24 md:pb-8">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xl border-b border-[#D97387]/20 px-4 py-3 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white border border-[#D97387]/40 p-0.5 flex items-center justify-center shadow-xs overflow-hidden">
              <img
                src="/images/logo_sharp.png"
                alt="Shaddi Vivah"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-widest text-[#D97387] font-bold leading-none font-sans">
                Shaddi Vivah Pass
              </p>
              <h1 className="text-xs font-bold text-[#391F38] truncate max-w-[180px] mt-0.5 font-heading">
                {guestName ? `Namaste, ${guestName}` : 'Welcome Guest'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <LanguageSelector variant="pill" />

            <button
              onClick={logout}
              title="Logout"
              className="md:hidden p-1.5 rounded-xl bg-[#FFF9F8] hover:bg-[#FFF2F0] text-gray-500 hover:text-[#D97387] border border-[#D97387]/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Portal Page Body */}
        <main className="flex-1 p-3.5 sm:p-5 space-y-4">
          {children}
        </main>

        {/* 📱 Bottom Fixed Tab Navigation for Mobile (Thumb Friendly) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 max-w-xl mx-auto bg-white/95 backdrop-blur-2xl border-t border-[#D97387]/30 px-2 py-1.5 flex items-center justify-around z-40 shadow-2xl safe-area-bottom">
          {tabs.map(tab => {
            const isActive = pathname === tab.href;
            const Icon = tab.icon;

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={clsx(
                  'flex flex-col items-center justify-center py-1 px-2.5 rounded-2xl transition-all min-w-[56px] min-h-[46px]',
                  isActive
                    ? 'text-[#5E3D5C] font-extrabold'
                    : 'text-gray-500 hover:text-[#5E3D5C]'
                )}
              >
                <div className="relative">
                  <Icon className={clsx('w-5 h-5 transition-transform', isActive && 'scale-110 text-[#5E3D5C]')} />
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
