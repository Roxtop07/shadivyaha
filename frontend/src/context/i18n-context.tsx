'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { dictionaries, Language, SUPPORTED_LANGUAGES, LanguageOption } from '@/lib/i18n/dictionaries';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  dict: typeof dictionaries.en;
  currentLanguage: LanguageOption;
  languages: LanguageOption[];
  isLanguageModalOpen: boolean;
  setIsLanguageModalOpen: (open: boolean) => void;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = (localStorage.getItem('sv_language') || localStorage.getItem('sv_guest_lang')) as Language;
      if (stored && dictionaries[stored]) {
        setLanguageState(stored);
      }
    } catch (e) {
      console.warn('Failed to load language preference', e);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('sv_language', lang);
      localStorage.setItem('sv_guest_lang', lang);
    } catch (e) {
      console.warn('Failed to save language preference', e);
    }
  };

  const dict = dictionaries[language] || dictionaries.en;
  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <I18nContext.Provider
      value={{
        language,
        setLanguage,
        dict,
        currentLanguage,
        languages: SUPPORTED_LANGUAGES,
        isLanguageModalOpen,
        setIsLanguageModalOpen,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
