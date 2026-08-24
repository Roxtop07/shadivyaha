'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { EventFunction, GuestPortalOverview } from '@/lib/api/types';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Shirt,
  ArrowRight,
  Car,
  CheckSquare,
  Hotel,
  Heart,
} from 'lucide-react';
import { format } from 'date-fns';

export default function GuestHomePage() {
  const { dict, guestId } = useGuestAuth();
  const [overview, setOverview] = useState<GuestPortalOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      setIsLoading(true);
      try {
        const data = await api.getGuestPortalOverview(guestId);
        setOverview(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOverview();
  }, [guestId]);

  return (
    <div className="space-y-5">
      {/* Couple Welcome Hero Banner */}
      <div className="rounded-3xl bg-regal-gradient text-white p-6 text-center relative overflow-hidden shadow-luxury border border-brand-gold-500/30">
        <div className="w-10 h-10 rounded-full bg-white/10 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 mx-auto mb-2">
          <Heart className="w-5 h-5 fill-brand-gold-400 text-brand-gold-400" />
        </div>

        <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-300">
          {dict.portal.welcome}
        </p>

        <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-wide mt-1 text-white">
          {overview?.event.bride_name?.split(' ')[0] || 'Ananya'} & {overview?.event.groom_name?.split(' ')[0] || 'Aarav'}
        </h2>

        <p className="text-xs text-brand-gold-200 mt-1 font-semibold">
          {overview?.event.hashtag || '#AnanyaKiAarav'}
        </p>

        <div className="inline-flex items-center gap-2 mt-3 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs">
          <Calendar className="w-3.5 h-3.5 text-brand-gold-300" />
          <span>Aug 22 – Aug 25, 2026 • Jaipur</span>
        </div>

        {/* Welcome message */}
        <p className="text-xs text-gray-200 mt-4 leading-relaxed max-w-md mx-auto italic font-serif">
          "{overview?.event.welcome_message || 'We cannot wait to celebrate with our dearest family and friends in Jaipur!'}"
        </p>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/portal/travel" className="w-full">
          <div className="p-4 rounded-2xl bg-white border border-brand-gold-300/80 shadow-2xs hover:border-brand-gold-500 transition-all flex flex-col justify-between">
            <div className="w-8 h-8 rounded-lg bg-brand-gold-100 flex items-center justify-center text-brand-gold-800 mb-2">
              <Car className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-heading font-bold text-xs text-brand-burgundy-950">
                {dict.portal.tabs.travel}
              </h4>
              <p className="text-[10px] text-gray-500 mt-0.5">
                Airport & Train Pickup
              </p>
            </div>
          </div>
        </Link>

        <Link href="/portal/rsvp" className="w-full">
          <div className="p-4 rounded-2xl bg-white border border-brand-gold-300/80 shadow-2xs hover:border-brand-gold-500 transition-all flex flex-col justify-between">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 mb-2">
              <CheckSquare className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-heading font-bold text-xs text-brand-burgundy-950">
                {dict.portal.tabs.rsvp}
              </h4>
              <p className="text-[10px] text-gray-500 mt-0.5">
                Confirm Attendance
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Itinerary & Ceremony Cards */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-heading text-brand-burgundy-950">
              {dict.portal.schedule.title}
            </h3>
            <p className="text-[11px] text-gray-500">
              {dict.portal.schedule.subtitle}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-gray-400">
            Loading ceremony schedule...
          </div>
        ) : (
          <div className="space-y-3">
            {overview?.functions.map((fn: EventFunction) => (
              <div
                key={fn.id}
                className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] uppercase font-bold tracking-widest text-brand-gold-700 bg-brand-gold-50 px-2 py-0.5 rounded border border-brand-gold-200">
                      Ceremony {fn.sequence}
                    </span>
                    <h4 className="font-heading font-bold text-sm text-brand-burgundy-950 mt-1">
                      {fn.name}
                    </h4>
                  </div>

                  <span className="text-xs font-bold text-brand-burgundy-800 bg-brand-ivory-100 px-2.5 py-1 rounded-lg">
                    {fn.function_date}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-1">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-gold-600 shrink-0" />
                    <span>{fn.starts_at ? format(new Date(fn.starts_at), 'h:mm a') : 'Evening'}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-gold-600 shrink-0" />
                    <span className="truncate">{fn.venue_note || 'Rambagh Palace'}</span>
                  </div>
                </div>

                {fn.dress_code && (
                  <div className="p-2.5 rounded-xl bg-brand-ivory-100/60 border border-brand-gold-200/60 flex items-start gap-2 text-xs">
                    <Shirt className="w-3.5 h-3.5 text-brand-burgundy-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-brand-burgundy-900 block text-[10px] uppercase">
                        {dict.portal.schedule.dressCode}:
                      </span>
                      <span className="text-gray-700 text-[11px] leading-snug">
                        {fn.dress_code}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
