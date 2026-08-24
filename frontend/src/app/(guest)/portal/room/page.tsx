'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { GuestRoomView } from '@/lib/api/types';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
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
    <div className="space-y-5">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold font-heading text-brand-burgundy-950">
          {dict.portal.room.title}
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {dict.portal.room.subtitle}
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-xs text-gray-400">
          Loading accommodation details...
        </div>
      ) : roomView && roomView.is_assigned ? (
        <div className="space-y-4">
          {/* Room Highlight Card */}
          <div className="rounded-3xl bg-regal-gradient text-white p-6 shadow-luxury border border-brand-gold-400/40 relative overflow-hidden text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 mx-auto">
              <Key className="w-6 h-6" />
            </div>

            <div>
              <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-300">
                {dict.portal.room.roomNumber}
              </p>
              <h3 className="text-4xl font-black font-heading text-white tracking-tight mt-1">
                Room {roomView.room_number}
              </h3>
              <p className="text-xs font-semibold text-brand-gold-200 mt-1">
                {roomView.room_type || 'Palace Luxury Suite'} • {roomView.floor || '1st Floor'}
              </p>
            </div>

            <div className="pt-2 border-t border-white/15">
              <p className="text-xs font-bold text-white flex items-center justify-center gap-1.5">
                <Hotel className="w-4 h-4 text-brand-gold-300" />
                <span>{roomView.hotel_name || 'Rambagh Palace Jaipur'}</span>
              </p>
            </div>
          </div>

          {/* Check-in & Check-out info */}
          <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-3 text-xs">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-burgundy-900">
              Stay Schedule & Welcome
            </h4>

            <div className="grid grid-cols-2 gap-3 text-gray-700">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  {dict.portal.room.checkIn}
                </span>
                <span className="font-bold text-gray-900 mt-0.5 block">
                  {roomView.check_in_date || 'Aug 22, 2026'}
                </span>
                <span className="text-[11px] text-gray-500">12:00 PM onwards</span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  {dict.portal.room.checkOut}
                </span>
                <span className="font-bold text-gray-900 mt-0.5 block">
                  {roomView.check_out_date || 'Aug 26, 2026'}
                </span>
                <span className="text-[11px] text-gray-500">11:00 AM</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-[11px] font-medium">
                Your key will be ready at the hotel reception on arrival.
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State before Room Allocation */
        <EmptyState
          icon={<Hotel className="w-6 h-6" />}
          title={dict.portal.room.unassignedTitle}
          description={dict.portal.room.unassignedDesc}
        />
      )}

      {/* Hospitality Desk Contact Card */}
      <div className="p-4 rounded-2xl bg-brand-ivory-100/80 border border-brand-gold-200 text-center space-y-2">
        <p className="text-xs font-semibold text-gray-700">
          {dict.portal.room.hospitalityDesk}
        </p>
        <a
          href="tel:+919829012345"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-brand-gold-300 text-brand-burgundy-900 font-bold text-xs shadow-2xs hover:bg-brand-gold-50 transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-emerald-600" />
          <span>+91 98290 12345 (Hospitality Desk)</span>
        </a>
      </div>
    </div>
  );
}
