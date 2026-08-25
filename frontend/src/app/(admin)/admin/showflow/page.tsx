'use client';

import React from 'react';
import { Clock, Sparkles, MapPin, Music, UserCheck } from 'lucide-react';

export default function ShowflowPage() {
  const schedule = [
    { time: '04:00 PM', event: 'Guest High Tea & Sufi Welcome', venue: 'Baradari Palace Gardens', cue: 'Shehnai & Dhol live acoustic ensemble', lead: 'Hospitality Desk' },
    { time: '06:30 PM', event: 'Royal Baraat Procession Assembly', venue: 'Palace Main Gate', cue: 'Vintage 1938 Rolls Royce + Brass Band', lead: 'Logistics Team' },
    { time: '07:15 PM', event: 'Groom & Bride Grand Entry', venue: 'Central Courtyard', cue: 'Cold pyros & aerial rose petal drop', lead: 'Production Team' },
    { time: '08:00 PM', event: 'Varmala & Ring Ceremony', venue: 'Lotus Pool Mandap', cue: 'Violin quartet crescendo', lead: 'Show Director' },
    { time: '09:00 PM', event: 'Royal Banquet Dinner Service', venue: 'Grand Durbar Hall', cue: 'Traditional Rajasthani Thali service', lead: 'F&B Curator' },
    { time: '11:00 PM', event: 'Vedic Pheras & Saptapadi', venue: 'Gold Mandap', cue: 'Chanting by 7 Vedic Pandits', lead: 'Family Liaison' },
  ];

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Showflow — Minute-by-Minute Run of Show
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              Main Wedding Day (Oct 25)
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Exact ceremony cues, music triggers, lighting effects, and department handoffs.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-4">
        <div className="divide-y divide-[#D97387]/15">
          {schedule.map((item, idx) => (
            <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-4">
                <div className="px-3 py-1.5 rounded-xl bg-[#5E3D5C] text-[#FAD3CE] font-mono font-black text-xs shrink-0 shadow-xs">
                  {item.time}
                </div>
                <div>
                  <h4 className="font-heading font-black text-base text-[#391F38]">
                    {item.event}
                  </h4>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 mt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D97387]" />
                      {item.venue}
                    </span>
                    <span className="flex items-center gap-1 text-[#5E3D5C] font-semibold">
                      <Sparkles className="w-3.5 h-3.5 text-[#D97387]" />
                      {item.cue}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs font-bold text-[#D97387] bg-[#FFF2F0] px-3 py-1 rounded-xl border border-[#D97387]/30 self-start sm:self-center">
                {item.lead}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
