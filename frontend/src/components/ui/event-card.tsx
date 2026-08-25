'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, ArrowRight, Sparkles, Heart, Plus, ShieldCheck } from 'lucide-react';
import { CircularProgress } from './circular-progress';
import { ShinyButton } from './shiny-button';
import { clsx } from 'clsx';
import { Event } from '@/lib/api/types';

interface EventCardProps {
  event: Event;
  isActive?: boolean;
  onSelect?: () => void;
}

export function EventCard({ event, isActive, onSelect }: EventCardProps) {
  const totalGuests = event.expected_guest_count || 400;
  const confirmedCount = 185;
  const confirmationRate = totalGuests > 0 ? Math.round((confirmedCount / totalGuests) * 100) : 0;

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={clsx(
        'rounded-3xl p-6 bg-white/95 border transition-all duration-300 shadow-luxury flex flex-col justify-between relative overflow-hidden backdrop-blur-xl group',
        isActive
          ? 'border-brand-gold-500 ring-2 ring-brand-gold-400/30'
          : 'border-brand-gold-300/70 hover:border-brand-gold-500'
      )}
    >
      {/* Top Badge & Active Indicator */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold-100/90 text-brand-burgundy-950 text-[11px] font-bold uppercase tracking-wider border border-brand-gold-300">
          <Sparkles className="w-3.5 h-3.5 text-brand-gold-700" />
          <span>{event.code}</span>
        </span>

        {isActive && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase border border-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
            Active
          </span>
        )}
      </div>

      {/* Couple Names & Editorial Header */}
      <div className="space-y-1 mb-5">
        <h3 className="text-xl sm:text-2xl font-black font-heading text-brand-burgundy-950 leading-tight">
          {event.bride_name?.split(' ')[0] || 'Ananya'} & {event.groom_name?.split(' ')[0] || 'Aarav'}
        </h3>
        <p className="text-xs font-semibold text-brand-gold-800 tracking-wide">
          {event.hashtag || '#TheRoyalCelebration'}
        </p>
        <p className="text-xs text-gray-500 font-medium line-clamp-1 pt-1">
          {event.name}
        </p>
      </div>

      {/* Date & Destination */}
      <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-brand-ivory-50 border border-brand-gold-200/80 mb-5 text-xs">
        <div className="flex items-center gap-2 text-gray-700">
          <Calendar className="w-4 h-4 text-brand-gold-700 shrink-0" />
          <div>
            <span className="text-[10px] text-gray-400 font-bold block uppercase">Dates</span>
            <span className="font-bold font-sans">Oct 24–26, 2026</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-gray-700">
          <MapPin className="w-4 h-4 text-brand-gold-700 shrink-0" />
          <div>
            <span className="text-[10px] text-gray-400 font-bold block uppercase">Palace Venue</span>
            <span className="font-bold font-sans truncate block">{event.primary_city || 'Jaipur'}</span>
          </div>
        </div>
      </div>

      {/* Visual Stats Row */}
      <div className="flex items-center justify-between pt-2 pb-4 border-t border-brand-gold-200/70">
        <div className="flex items-center gap-3">
          <CircularProgress
            value={confirmationRate}
            size="sm"
            color="emerald"
            valueFormat="percent"
          />
          <div>
            <span className="text-xs font-bold text-gray-900 block font-sans">
              {confirmedCount} Confirmed
            </span>
            <span className="text-[10px] text-gray-500">
              out of {totalGuests} invited
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
            7-Step SOP
          </span>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-0.5">
            100% Tracked
          </span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-2">
        <Link href="/admin/guests" onClick={onSelect} className="block w-full">
          <ShinyButton
            variant={isActive ? 'burgundy' : 'gold'}
            size="sm"
            className="w-full text-xs"
            rightIcon={<ArrowRight className="w-3.5 h-3.5 ml-1" />}
          >
            Launch Command Center
          </ShinyButton>
        </Link>
      </div>
    </motion.div>
  );
}

export function CreateEventCard({ onClick }: { onClick?: () => void }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      onClick={onClick}
      className="rounded-3xl p-8 border-2 border-dashed border-brand-gold-400 bg-gradient-to-b from-brand-ivory-50/80 via-white/90 to-brand-gold-50/50 shadow-sm hover:shadow-xl hover:border-brand-gold-600 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer min-h-[320px] group select-none"
    >
      <div className="w-16 h-16 rounded-3xl bg-brand-gold-100 border border-brand-gold-300 flex items-center justify-center text-brand-gold-800 mb-4 group-hover:scale-110 group-hover:bg-brand-gold-500 group-hover:text-white transition-all shadow-md">
        <Plus className="w-8 h-8" />
      </div>

      <h3 className="text-xl font-black font-heading text-brand-burgundy-950 group-hover:text-brand-burgundy-800 transition-colors">
        Create New Wedding
      </h3>
      <p className="text-xs text-gray-600 max-w-xs mt-1.5 leading-relaxed font-sans font-medium">
        Onboard couple profiles, venue palaces, ritual schedules, and upload guest spreadsheets in seconds.
      </p>

      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-brand-burgundy-800 bg-white px-4 py-2 rounded-2xl border border-brand-gold-300 shadow-2xs group-hover:border-brand-gold-500">
        <Sparkles className="w-3.5 h-3.5 text-brand-gold-600" />
        <span>Start Onboarding Wizard ➔</span>
      </span>
    </motion.div>
  );
}
