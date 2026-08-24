'use client';

import React from 'react';
import { useI18n } from '@/context/i18n-context';
import { Globe, Check, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { clsx } from 'clsx';
import { Language } from '@/lib/i18n/dictionaries';

interface LanguageSelectorProps {
  variant?: 'pill' | 'button' | 'compact';
  className?: string;
}

export function LanguageSelector({ variant = 'pill', className }: LanguageSelectorProps) {
  const { language, setLanguage, currentLanguage, languages, isLanguageModalOpen, setIsLanguageModalOpen } = useI18n();

  return (
    <>
      {/* Trigger Button */}
      {variant === 'pill' && (
        <button
          type="button"
          onClick={() => setIsLanguageModalOpen(true)}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-brand-gold-400/50 text-xs font-bold text-brand-gold-200 transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95',
            className
          )}
          title="Select Indian Language"
        >
          <Globe className="w-3.5 h-3.5 text-brand-gold-300 animate-pulse" />
          <span className="font-semibold">{currentLanguage.nativeName}</span>
          <span className="text-[10px] text-brand-gold-300/80">({currentLanguage.name})</span>
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={() => setIsLanguageModalOpen(true)}
          className={clsx(
            'flex items-center gap-1 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-brand-gold-200 transition-colors',
            className
          )}
          title="Select Language"
        >
          <Globe className="w-4 h-4" />
          <span className="text-xs font-bold font-mono uppercase">{currentLanguage.code}</span>
        </button>
      )}

      {variant === 'button' && (
        <button
          type="button"
          onClick={() => setIsLanguageModalOpen(true)}
          className={clsx(
            'flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-ivory-100 hover:bg-brand-gold-100/70 border border-brand-gold-300 text-xs font-bold text-brand-burgundy-950 transition-all shadow-xs',
            className
          )}
        >
          <Globe className="w-4 h-4 text-brand-gold-700" />
          <span>{currentLanguage.nativeName} ({currentLanguage.name})</span>
        </button>
      )}

      {/* Multilingual Selection Modal */}
      <Modal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        title="Choose Language / भाषा चुनें"
        subtitle="Experience the complete wedding portal in your preferred Indian regional language."
        maxWidth="xl"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 p-3 rounded-xl bg-brand-gold-50 border border-brand-gold-200/80 text-xs text-brand-burgundy-950">
            <Sparkles className="w-4 h-4 text-brand-gold-600 shrink-0" />
            <span>Supported across all 10 major Indian wedding traditions & states.</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[55vh] overflow-y-auto pr-1">
            {languages.map(lang => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code as Language);
                    setIsLanguageModalOpen(false);
                  }}
                  className={clsx(
                    'flex items-center justify-between p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer',
                    isSelected
                      ? 'border-brand-burgundy-800 bg-brand-burgundy-50 shadow-sm ring-2 ring-brand-burgundy-600/20'
                      : 'border-gray-200 bg-white hover:border-brand-gold-400 hover:bg-brand-ivory-50/70'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900 leading-none">
                        {lang.nativeName}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        ({lang.name})
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1">
                      {lang.region}
                    </p>
                  </div>

                  {isSelected ? (
                    <div className="w-6 h-6 rounded-full bg-brand-burgundy-800 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-gray-300 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Modal>
    </>
  );
}
