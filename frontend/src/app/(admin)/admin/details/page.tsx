'use client';

import React from 'react';
import { useEvent } from '@/context/event-context';
import { CalendarHeart, MapPin, Users, Sparkles, Clock, Heart } from 'lucide-react';
import { ShinyButton } from '@/components/ui/shiny-button';

export default function EventDetailsPage() {
  const { activeEvent } = useEvent();

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Event Details & Royal Itinerary
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              Confirmed
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Ceremony dates, venue locations, host family contacts, and official hashtag.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <span className="text-[10px] uppercase font-bold text-[#D97387] tracking-wider block">Couple & Families</span>
          <h3 className="font-heading font-black text-xl text-[#391F38]">
            {activeEvent?.bride_name} & {activeEvent?.groom_name}
          </h3>
          <p className="text-xs text-gray-600">
            Hashtag: <strong>{activeEvent?.hashtag || '#AnanyaKiAarav'}</strong>
          </p>
          <div className="pt-2 text-xs text-gray-500">
            Total Target Pax: <strong className="text-[#391F38]">300 Guests</strong> (64 Hotel Suites)
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <span className="text-[10px] uppercase font-bold text-[#D97387] tracking-wider block">Destination & Venues</span>
          <h3 className="font-heading font-black text-xl text-[#391F38]">
            Jaipur, Rajasthan
          </h3>
          <p className="text-xs text-gray-600">
            Primary: <strong>Rambagh Palace</strong> • Secondary: <strong>Jai Mahal Palace</strong>
          </p>
          <div className="pt-2 text-xs text-gray-500">
            Dates: <strong className="text-[#391F38]">Oct 24, 2026 – Oct 26, 2026 (3 Days)</strong>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <span className="text-[10px] uppercase font-bold text-[#D97387] tracking-wider block">Lead Planners</span>
          <h3 className="font-heading font-black text-xl text-[#391F38]">
            Shaadi Vibha Royal Ops
          </h3>
          <p className="text-xs text-gray-600">
            Lead Coordinator: <strong>Mehak Bhandari</strong> (+91 98711 22334)
          </p>
          <div className="pt-2 text-xs text-gray-500">
            On-ground Team: <strong className="text-[#2E6F54]">54 Staff Members</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
