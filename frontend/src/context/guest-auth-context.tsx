'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { dictionaries, Language } from '@/lib/i18n/dictionaries';
import { GuestPortalOverview, GuestSessionResponse } from '@/lib/api/types';

interface GuestAuthContextType {
  token: string | null;
  guestName: string;
  eventName: string;
  eventCode: string;
  guestId: string;
  language: Language;
  setLanguage: (lang: Language) => void;
  dict: typeof dictionaries.en;
  isLoading: boolean;
  requestOtp: (eventId: string, phone: string) => Promise<{ devCode?: string; maskedPhone: string; resendAfter: number }>;
  verifyOtp: (eventId: string, phone: string, code: string) => Promise<void>;
  logout: () => void;
}

const GuestAuthContext = createContext<GuestAuthContextType | undefined>(undefined);

export function GuestAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [guestName, setGuestName] = useState<string>('Rajesh Malhotra');
  const [eventName, setEventName] = useState<string>('The Royal Jaipur Celebration — Aarav & Ananya');
  const [eventCode, setEventCode] = useState<string>('AARAV-ANANYA-2026');
  const [guestId, setGuestId] = useState<string>('gst-001');
  const [language, setLanguageState] = useState<Language>('en');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('sv_guest_token');
      const storedGuestName = localStorage.getItem('sv_guest_name');
      const storedEventName = localStorage.getItem('sv_guest_event_name');
      const storedEventCode = localStorage.getItem('sv_guest_event_code');
      const storedGuestId = localStorage.getItem('sv_guest_id');
      const storedLang = localStorage.getItem('sv_guest_lang') as Language;

      if (storedToken) {
        setToken(storedToken);
        if (storedGuestName) setGuestName(storedGuestName);
        if (storedEventName) setEventName(storedEventName);
        if (storedEventCode) setEventCode(storedEventCode);
        if (storedGuestId) setGuestId(storedGuestId);
      }
      if (storedLang) setLanguageState(storedLang);
    } catch (e) {
      console.warn('Guest auth storage error', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('sv_guest_lang', lang);
  };

  const requestOtp = async (eventId: string, phone: string) => {
    const res = await api.requestGuestOtp(eventId, phone);
    return {
      devCode: res.dev_code,
      maskedPhone: res.masked_phone,
      resendAfter: res.resend_after_seconds,
    };
  };

  const verifyOtp = async (eventId: string, phone: string, code: string) => {
    setIsLoading(true);
    try {
      const session: GuestSessionResponse = await api.verifyGuestOtp(eventId, phone, code);
      setToken(session.access_token);
      setGuestName(session.guest_name);
      setEventName(session.event_name);
      setEventCode(session.event_code);
      setGuestId(session.principal.id);

      localStorage.setItem('sv_guest_token', session.access_token);
      localStorage.setItem('sv_guest_name', session.guest_name);
      localStorage.setItem('sv_guest_event_name', session.event_name);
      localStorage.setItem('sv_guest_event_code', session.event_code);
      localStorage.setItem('sv_guest_id', session.principal.id);

      router.push('/portal/home');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem('sv_guest_token');
    localStorage.removeItem('sv_guest_name');
    localStorage.removeItem('sv_guest_event_name');
    localStorage.removeItem('sv_guest_event_code');
    localStorage.removeItem('sv_guest_id');
    router.push('/portal/login');
  };

  const dict = dictionaries[language] || dictionaries.en;

  return (
    <GuestAuthContext.Provider
      value={{
        token,
        guestName,
        eventName,
        eventCode,
        guestId,
        language,
        setLanguage,
        dict,
        isLoading,
        requestOtp,
        verifyOtp,
        logout,
      }}
    >
      {children}
    </GuestAuthContext.Provider>
  );
}

export function useGuestAuth() {
  const context = useContext(GuestAuthContext);
  if (!context) {
    throw new Error('useGuestAuth must be used within a GuestAuthProvider');
  }
  return context;
}
