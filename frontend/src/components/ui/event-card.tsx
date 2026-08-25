'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
        'rounded-3xl p-6 bg-white border transition-all duration-300 shadow-luxury flex flex-col justify-between relative overflow-hidden backdrop-blur-xl group select-none',
        isActive
          ? 'border-brand-maroon-700 ring-2 ring-brand-maroon-600/30'
          : 'border-brand-gold-300/80 hover:border-brand-maroon-600'
      )}
    >
      {/* Editorial Couple Artwork Header Frame */}
      <div className="relative h-36 w-full rounded-2xl overflow-hidden mb-4 border border-brand-gold-300/80 bg-brand-ivory-100">
        <Image
          src="/images/event_placeholder.jpg"
          alt={event.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-brand-maroon-950 text-[10px] font-extrabold uppercase tracking-wider border border-brand-gold-300 shadow-2xs">
            <Sparkles className="w-3 h-3 text-brand-gold-700" />
            <span>{event.code}</span>
          </span>

          {isActive && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-sage-100/90 text-brand-sage-800 text-[10px] font-bold uppercase border border-brand-sage-300 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-sage-600 animate-ping" />
              Active
            </span>
          )}
        </div>

        {/* Hashtag Overlay */}
        <div className="absolute bottom-2.5 left-3">
          <span className="text-white text-xs font-heading font-bold drop-shadow-md">
            {event.hashtag || '#TheRoyalCelebration'}
          </span>
        </div>
      </div>

      {/* Couple Names & Details */}
      <div className="space-y-1 mb-4">
        <h3 className="text-xl font-black font-heading text-brand-maroon-950 leading-tight">
          {event.bride_name?.split(' ')[0] || 'Ananya'} & {event.groom_name?.split(' ')[0] || 'Aarav'}
        </h3>
        <p className="text-xs text-gray-500 font-medium line-clamp-1">
          {event.name}
        </p>
      </div>

      {/* Date & Destination */}
      <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-brand-ivory-100 border border-brand-gold-200 mb-4 text-xs">
        <div className="flex items-center gap-2 text-gray-700">
          <Calendar className="w-4 h-4 text-brand-gold-700 shrink-0" />
          <div>
            <span className="text-[9px] text-gray-400 font-bold block uppercase">Dates</span>
            <span className="font-bold font-sans">Oct 24–26, 2026</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-gray-700">
          <MapPin className="w-4 h-4 text-brand-gold-700 shrink-0" />
          <div>
            <span className="text-[9px] text-gray-400 font-bold block uppercase">Palace Venue</span>
            <span className="font-bold font-sans truncate block">{event.primary_city || 'Jaipur'}</span>
          </div>
        </div>
      </div>

      {/* Visual Stats Row */}
      <div className="flex items-center justify-between pt-2 pb-4 border-t border-brand-gold-200">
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
          <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider block">
            7-Step SOP
          </span>
          <span className="text-[11px] font-bold text-brand-sage-700 bg-brand-sage-50 px-2 py-0.5 rounded border border-brand-sage-200 inline-block mt-0.5 font-mono">
            100% Tracked
          </span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-2">
        <Link href="/admin/rsvp" onClick={onSelect} className="block w-full">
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
      className="rounded-3xl p-8 border-2 border-dashed border-brand-gold-400 bg-brand-ivory-50/60 hover:bg-white shadow-sm hover:shadow-xl hover:border-brand-maroon-600 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer min-h-[320px] group select-none"
    >
      <div className="w-14 h-14 rounded-3xl bg-brand-gold-100 border border-brand-gold-300 flex items-center justify-center text-brand-maroon-800 mb-4 group-hover:scale-110 group-hover:bg-brand-maroon-700 group-hover:text-white transition-all shadow-sm">
        <Plus className="w-7 h-7" />
      </div>

      <h3 className="text-xl font-black font-heading text-brand-maroon-950 group-hover:text-brand-maroon-800 transition-colors">
        Create New Wedding
      </h3>
      <p className="text-xs text-gray-600 max-w-xs mt-1.5 leading-relaxed font-sans font-medium">
        Onboard couple profiles, palace venues, ceremony schedules, and upload guest spreadsheets in seconds.
      </p>

      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-brand-maroon-800 bg-white px-4 py-2 rounded-2xl border border-brand-gold-300 shadow-2xs group-hover:border-brand-maroon-600">
        <Sparkles className="w-3.5 h-3.5 text-brand-gold-600" />
        <span>Start Onboarding Wizard ➔</span>
      </span>
    </motion.div>
  );
}
