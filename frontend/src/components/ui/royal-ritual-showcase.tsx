'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Calendar, Clock, MapPin, CheckCircle2, ChevronRight, Flower2 } from 'lucide-react';
import { ShinyButton } from './shiny-button';
import { clsx } from 'clsx';

interface Ritual {
  id: string;
  name: string;
  nativeTitle: string;
  time: string;
  callTime: string;
  venue: string;
  palette: { name: string; hex: string }[];
  dressCode: string;
  vibe: string;
  tag: string;
}

const RITUALS: Ritual[] = [
  {
    id: 'mehendi',
    name: 'Mehendi & Sufi Baithak',
    nativeTitle: 'मेहंदी और सूफ़ी बैठक',
    time: 'Oct 24, 2026 • 03:00 PM',
    callTime: '02:30 PM (Guest Seating)',
    venue: 'Baradari Courtyard, Rambagh Palace',
    palette: [
      { name: 'Mustard Gold', hex: '#E5A93B' },
      { name: 'Marigold Yellow', hex: '#F3C044' },
      { name: 'Mint Emerald', hex: '#4BAE88' },
    ],
    dressCode: 'Bright Bohemian Florals / Festive Kurta Sets',
    vibe: 'Live Rajasthani Langa Troupe, Henna Artists & High Tea',
    tag: 'Ceremony 1 of 4',
  },
  {
    id: 'sangeet',
    name: 'The Royal Sangeet & Musical Night',
    nativeTitle: 'संगीत संध्या और नृत्य उत्सव',
    time: 'Oct 24, 2026 • 07:30 PM',
    callTime: '07:00 PM (Red Carpet Walk-in)',
    venue: 'Maharani Palace Amphitheatre',
    palette: [
      { name: 'Midnight Velvet', hex: '#1E0E3E' },
      { name: 'Antique 24k Gold', hex: '#CBA034' },
      { name: 'Deep Wine', hex: '#580A1F' },
    ],
    dressCode: 'Black Tie Glamour / Heavy Embroidered Lehengas & Bandhgalas',
    vibe: 'Celebrity DJ, Dhol Beats, Choreographed Family Performances',
    tag: 'Ceremony 2 of 4',
  },
  {
    id: 'pheras',
    name: 'Vedic Varmala & Royal Pheras',
    nativeTitle: 'वैदिक वरमाला एवं शुभ फेरे',
    time: 'Oct 25, 2026 • 10:30 AM',
    callTime: '10:00 AM (Baraat Assembly at Royal Gate)',
    venue: 'Sheesh Mahal Glass Pavillion',
    palette: [
      { name: 'Royal Crimson Red', hex: '#8B1425' },
      { name: 'Pearl Ivory', hex: '#FDFBF7' },
      { name: 'Rose Gold', hex: '#D4A373' },
    ],
    dressCode: 'Traditional Indian Elegance / Silk Sarees & Safas (Turbans)',
    vibe: '108 Temple Bells, Vedic Chants, Flower Petal Shower',
    tag: 'Main Wedding Ritual',
  },
  {
    id: 'reception',
    name: 'Imperial Gala & Grand Dinner',
    nativeTitle: 'शाही प्रीतिभोज एवं स्वागत समारोह',
    time: 'Oct 25, 2026 • 08:00 PM',
    callTime: '07:45 PM (Cocktail Reception)',
    venue: 'Jaigarh Terrace Ballroom',
    palette: [
      { name: 'Emerald Gemstone', hex: '#165441' },
      { name: 'Champagne Gold', hex: '#E7C875' },
      { name: 'Onyx Black', hex: '#141416' },
    ],
    dressCode: 'Indo-Western Tuxedos / Designer Gowns / Sherwanis',
    vibe: 'Symphony Strings, 50-Course Royal Thali, Aerial Drone Light Show',
    tag: 'Grand Finale',
  },
];

export function RoyalRitualShowcase() {
  const [selectedRitual, setSelectedRitual] = useState<Ritual>(RITUALS[0]);

  return (
    <div className="rounded-3xl bg-white/90 border border-brand-gold-400/60 p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
      {/* Subtle Golden Mandala Corner Accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-brand-gold-300/20 to-transparent rounded-bl-full pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-gold-200/80 pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold-100 border border-brand-gold-300 text-brand-burgundy-950 text-[11px] font-bold uppercase tracking-wider mb-2">
            <Flower2 className="w-3.5 h-3.5 text-brand-gold-700" />
            <span>Curated Palace Rituals</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black font-heading text-brand-burgundy-950">
            Interactive Wedding Ceremonies
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Explore dress codes, color palettes, and real-time coordination for all celebrations.
          </p>
        </div>

        {/* Ceremony Selectors */}
        <div className="flex flex-wrap gap-2">
          {RITUALS.map((ritual) => {
            const isSelected = selectedRitual.id === ritual.id;
            return (
              <button
                key={ritual.id}
                type="button"
                onClick={() => setSelectedRitual(ritual)}
                className={clsx(
                  'px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border select-none',
                  isSelected
                    ? 'bg-regal-gradient text-brand-gold-200 border-brand-gold-400 shadow-md scale-105'
                    : 'bg-brand-ivory-50 text-gray-700 border-gray-200 hover:border-brand-gold-300 hover:bg-brand-ivory-100'
                )}
              >
                {ritual.name.split('&')[0].trim()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Ritual Spotlight Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedRitual.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-md bg-brand-burgundy-900 text-brand-gold-300 text-[10px] font-bold uppercase tracking-wider">
                {selectedRitual.tag}
              </span>
              <span className="text-xs font-bold text-brand-gold-800 font-hindi">
                {selectedRitual.nativeTitle}
              </span>
            </div>

            <h4 className="text-xl sm:text-2xl font-black font-heading text-brand-burgundy-950 leading-tight">
              {selectedRitual.name}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-brand-ivory-50 border border-brand-gold-200/80 space-y-1">
                <div className="flex items-center gap-2 text-brand-burgundy-900 font-bold">
                  <Calendar className="w-3.5 h-3.5 text-brand-gold-700" />
                  <span>Date & Calling Time</span>
                </div>
                <p className="text-gray-800 font-semibold">{selectedRitual.time}</p>
                <p className="text-[11px] text-brand-burgundy-700 font-bold">⚡ {selectedRitual.callTime}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-brand-ivory-50 border border-brand-gold-200/80 space-y-1">
                <div className="flex items-center gap-2 text-brand-burgundy-900 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-brand-gold-700" />
                  <span>Palace Location</span>
                </div>
                <p className="text-gray-800 font-semibold">{selectedRitual.venue}</p>
                <p className="text-[11px] text-gray-500">Valet & Golf Cart buggy available</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-brand-gold-300 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-brand-burgundy-900">Recommended Color Palette</span>
                <span className="text-[11px] text-gray-500 font-medium">{selectedRitual.dressCode}</span>
              </div>
              <div className="flex items-center gap-3">
                {selectedRitual.palette.map((color) => (
                  <div key={color.name} className="flex items-center gap-1.5">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="text-[11px] font-semibold text-gray-700">{color.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Card: Atmosphere & Live Music Vibe */}
          <div className="lg:col-span-5 p-5 rounded-3xl bg-regal-gradient text-white border-2 border-brand-gold-400/50 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-xs text-brand-gold-300">
              <span className="uppercase font-bold tracking-wider">Atmosphere & Hospitality</span>
              <Sparkles className="w-4 h-4 text-brand-gold-400" />
            </div>

            <p className="text-xs text-gray-200 leading-relaxed font-sans">
              {selectedRitual.vibe}
            </p>

            <div className="p-3 rounded-xl bg-white/10 border border-white/15 space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-bold">
                <span className="text-white">Guest RSVP Status:</span>
                <span className="text-emerald-400">Attending (4)</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-gray-300">
                <span>Chauffeur Pickup Window:</span>
                <span className="text-brand-gold-300 font-mono">45 mins prior</span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
