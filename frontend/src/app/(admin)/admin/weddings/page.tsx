'use client';

import React from 'react';
import Link from 'next/link';
import { useEvent } from '@/context/event-context';
import { Sparkles, MapPin, Calendar, Users, ArrowRight } from 'lucide-react';
import { ShinyButton } from '@/components/ui/shiny-button';

export default function WeddingsGridPage() {
  const { events, setActiveEventId, activeEventId } = useEvent();

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              All Weddings Master Grid
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              {events.length} Active Events
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Switch between wedding management dashboards or create a new luxury event.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map((evt) => {
          const isActive = evt.id === activeEventId;

          return (
            <div
              key={evt.id}
              className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-4 hover:border-[#D97387] transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#D97387] bg-[#FFF2F0] px-2.5 py-0.5 rounded-full border border-[#D97387]/30">
                    {evt.status}
                  </span>
                  {isActive && (
                    <span className="text-[10px] font-bold text-[#2E6F54] bg-[#EAF3EF] px-2 py-0.5 rounded-full border border-[#C7DFD4]">
                      Current Wedding
                    </span>
                  )}
                </div>

                <h3 className="font-heading font-black text-xl text-[#391F38]">
                  {evt.name}
                </h3>

                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D97387]" />
                    <span>{evt.primary_city || 'Jaipur'} • Rambagh Palace</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D97387]" />
                    <span>{evt.start_date || '2026-10-24'} to {evt.end_date || '2026-10-26'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#D97387]/15">
                <Link
                  href="/admin/rsvp"
                  onClick={() => setActiveEventId(evt.id)}
                  className="w-full"
                >
                  <ShinyButton variant={isActive ? 'purple' : 'rose'} size="sm" className="w-full text-xs" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    {isActive ? 'Active Dashboard' : 'Switch to this Wedding'}
                  </ShinyButton>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
