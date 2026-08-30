'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { GuestRoomView } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import {
  Hotel,
  Key,
  Calendar,
  Phone,
  Clock,
  MapPin,
  Sparkles,
  Building,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

export default function GuestRoomPage() {
  const { dict, guestId } = useGuestAuth();
  const [roomView, setRoomView] = useState<GuestRoomView | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRoom = async () => {
      setIsLoading(true);
      try {
        const data = await api.getGuestRoomDetails(guestId);
        setRoomView(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoom();
  }, [guestId]);

  return (
    <div className="space-y-4 select-none font-sans">
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black font-heading text-[#391F38]">
          {dict?.portal?.room?.title || 'Palace Suite & Digital Key Pass'}
        </h2>
        <p className="text-xs text-gray-600 mt-0.5">
          {dict?.portal?.room?.subtitle || 'Zero-wait contactless check-in pass and 24/7 dedicated butler concierge.'}
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-xs text-gray-400">
          Loading accommodation details...
        </div>
      ) : roomView && roomView.is_assigned ? (
        <div className="space-y-4">
          {/* 🌸 Luxury Apple Wallet Style Digital Suite Pass Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#281327] via-[#4A2C49] to-[#5E3D5C] text-white p-6 shadow-luxury border-2 border-[#D97387]/40 relative overflow-hidden text-center space-y-4">
            {/* Ambient NFC Pulse Glow */}
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-[#D97387]/60 flex items-center justify-center text-[#FAD3CE] mx-auto shadow-inner">
              <Key className="w-7 h-7 animate-pulse" />
            </div>

            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#FAD3CE] block">
                {dict?.portal?.room?.roomNumber || 'Assigned Suite Pass'}
              </span>
              <h3 className="text-4xl sm:text-5xl font-black font-heading text-white tracking-tight mt-1">
                Room {roomView.room_number || '304'}
              </h3>
              <p className="text-xs font-semibold text-[#FAD3CE] mt-1">
                {roomView.room_type || 'Royal Heritage Suite'} • {roomView.floor || 'Heritage Wing (3rd Floor)'}
              </p>
            </div>

            <div className="pt-3 border-t border-white/15 flex items-center justify-center gap-2 text-xs font-bold text-white">
              <Hotel className="w-4 h-4 text-[#D97387]" />
              <span>{roomView.hotel_name || 'Rambagh Palace Jaipur'}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2E6F54]/30 border border-[#2E6F54]/60 text-[10px] font-bold text-[#EAF3EF]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6F54]" />
              <span>Keycard Programmed & Ready at Arrival</span>
            </div>
          </div>

          {/* Check-in & Check-out info */}
          <div className="p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3 text-xs">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-[#5E3D5C]">
              Stay Schedule & Welcome
            </h4>

            <div className="grid grid-cols-2 gap-3 text-gray-700">
              <div className="p-3 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/20">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  {dict?.portal?.room?.checkIn || 'Check-in'}
                </span>
                <span className="font-bold text-gray-900 mt-0.5 block font-heading">
                  {roomView.check_in_date || 'Oct 24, 2026'}
                </span>
                <span className="text-[11px] text-[#2E6F54] font-semibold">12:00 PM (Zero Wait)</span>
              </div>

              <div className="p-3 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/20">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  {dict?.portal?.room?.checkOut || 'Check-out'}
                </span>
                <span className="font-bold text-gray-900 mt-0.5 block font-heading">
                  {roomView.check_out_date || 'Oct 27, 2026'}
                </span>
                <span className="text-[11px] text-gray-500">11:00 AM</span>
              </div>
            </div>
          </div>

          {/* 24/7 Butler & Hospitality Concierge Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-[#FFF9F8] via-white to-[#FCE5E2] border border-[#D97387]/30 shadow-md space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#5E3D5C] text-[#FAD3CE] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                MB
              </div>
              <div>
                <h5 className="font-heading font-black text-sm text-[#391F38]">
                  Dedicated Suite Hospitality Lead
                </h5>
                <p className="text-xs text-gray-600">
                  Mehak Bhandari • 24/7 Room Service & Luggage Assistance
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="tel:+919871122334"
                className="min-h-[46px] flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-white border border-[#D97387]/30 text-xs font-bold text-[#5E3D5C] hover:bg-[#FFF9F8] transition-colors shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-[#D97387]" />
                <span>Call Butler</span>
              </a>

              <a
                href="https://wa.me/919871122334?text=Namaste%20Mehak%20ji,%20reaching%20out%20regarding%20Suite%20304%20at%20Rambagh%20Palace."
                target="_blank"
                rel="noreferrer"
                className="min-h-[46px] flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-[#EAF3EF] border border-[#C7DFD4] text-xs font-bold text-[#2E6F54] hover:bg-[#D8EDE4] transition-colors shadow-2xs"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-[#D97387]/30 space-y-2">
          <Hotel className="w-10 h-10 text-[#D97387] mx-auto opacity-50" />
          <h4 className="font-heading font-bold text-[#391F38] text-base">
            Suite Allocation in Progress
          </h4>
          <p className="text-xs text-gray-500">
            Our palace hospitality team is assigning rooms. Check back shortly or contact your wedding coordinator.
          </p>
        </div>
      )}
    </div>
  );
}
