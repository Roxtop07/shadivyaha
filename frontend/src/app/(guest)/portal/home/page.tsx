'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { EventFunction, GuestPortalOverview } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import { RoyalCrest } from '@/components/ui/royal-crest';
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
  CheckCircle2,
  FileText,
  Key,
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

  // Determine current step (e.g. 2 of 3 steps done)
  const isRsvpDone = true;
  const isTravelDone = true;
  const isIdDone = false;

  const completedStepsCount = [isRsvpDone, isTravelDone, isIdDone].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Couple Welcome Hero Banner */}
      <div className="rounded-3xl bg-regal-gradient text-white p-6 text-center relative overflow-hidden shadow-luxury border-2 border-brand-gold-500/40">
        <div className="mb-2 flex justify-center">
          <RoyalCrest size="sm" />
        </div>

        <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-300 font-sans">
          {dict.portal.welcome}
        </p>

        <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-wide mt-1 text-white">
          {overview?.event.bride_name?.split(' ')[0] || 'Ananya'} & {overview?.event.groom_name?.split(' ')[0] || 'Aarav'}
        </h2>

        <p className="text-xs text-brand-gold-200 mt-1 font-semibold">
          {overview?.event.hashtag || '#AnanyaKiAarav'}
        </p>

        <div className="inline-flex items-center gap-2 mt-3 px-3.5 py-1 rounded-full bg-white/10 border border-brand-gold-400/30 text-xs text-brand-gold-200 font-medium">
          <Calendar className="w-3.5 h-3.5 text-brand-gold-300" />
          <span>Oct 24 – Oct 26, 2026 • Rambagh Palace, Jaipur</span>
        </div>

        <p className="text-xs text-gray-200 mt-3.5 leading-relaxed max-w-md mx-auto italic font-serif">
          "{overview?.event.welcome_message || 'We are overjoyed to celebrate our wedding ceremonies with our dearest family!'}"
        </p>
      </div>

      {/* Effortless Progress Tracker: "2 of 3 Steps Done" */}
      <div className="p-4 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
              Guest Trip Checklist
            </span>
            <h4 className="font-heading font-bold text-sm text-brand-burgundy-950">
              {completedStepsCount} of 3 Steps Completed
            </h4>
          </div>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            {Math.round((completedStepsCount / 3) * 100)}% Ready
          </span>
        </div>

        {/* 3 Step Progress Track */}
        <div className="grid grid-cols-3 gap-2 text-xs pt-1">
          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-800 font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>RSVP</span>
            </div>
            <span className="text-[9px] text-emerald-700 font-semibold block mt-0.5">Attending (4)</span>
          </div>

          <Link href="/portal/travel" className="p-2 rounded-xl bg-brand-gold-50/80 border border-brand-gold-300 text-center hover:bg-brand-gold-100 transition-colors">
            <div className="flex items-center justify-center gap-1 text-brand-burgundy-900 font-bold text-[11px]">
              <Car className="w-3.5 h-3.5 text-brand-gold-700" />
              <span>Travel</span>
            </div>
            <span className="text-[9px] text-brand-gold-800 font-bold block mt-0.5">Edit Pickup ➔</span>
          </Link>

          <Link href="/portal/documents" className="p-2 rounded-xl bg-brand-ivory-100 border border-brand-gold-200 text-center hover:bg-brand-gold-50 transition-colors">
            <div className="flex items-center justify-center gap-1 text-gray-700 font-bold text-[11px]">
              <FileText className="w-3.5 h-3.5 text-gray-500" />
              <span>Govt ID</span>
            </div>
            <span className="text-[9px] text-gray-500 font-medium block mt-0.5">Upload ➔</span>
          </Link>
        </div>
      </div>

      {/* Primary Action Card: Single Clear Focus */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-ivory-50 via-white to-brand-gold-50 border border-brand-gold-400 shadow-md space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-gold-100 border border-brand-gold-300 flex items-center justify-center text-brand-gold-800 shrink-0">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm text-brand-burgundy-950">
              Airport & Train Station Chauffeur
            </h4>
            <p className="text-xs text-gray-600 mt-0.5 leading-relaxed font-sans">
              Share your arrival flight or train number so our hospitality team has a chauffeur waiting at your gate.
            </p>
          </div>
        </div>

        <Link href="/portal/travel" className="block pt-1">
          <ShinyButton variant="gold" size="md" className="w-full text-xs" rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}>
            Confirm Pickup & Travel Details
          </ShinyButton>
        </Link>
      </div>

      {/* Assigned Suite Card */}
      <Link href="/portal/room" className="block">
        <div className="p-5 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury hover:border-brand-gold-500 transition-all flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-regal-gradient flex items-center justify-center text-brand-gold-300 font-heading font-bold text-base shadow-sm">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">Assigned Accommodation</span>
              <h4 className="font-heading font-black text-base text-brand-burgundy-950">
                Suite Room 304
              </h4>
              <p className="text-[11px] text-brand-gold-800 font-semibold">
                Rambagh Palace Jaipur • Heritage Wing
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-brand-gold-700" />
        </div>
      </Link>

      {/* Ceremonies Timeline */}
      <div className="space-y-3">
        <h4 className="font-heading font-bold text-sm text-brand-burgundy-950 px-1">
          Wedding Ceremonies & Dress Codes
        </h4>

        {overview?.functions && overview.functions.map((fn) => (
          <div
            key={fn.id}
            className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-2 hover:border-brand-gold-400 transition-all"
          >
            <div className="flex items-baseline justify-between">
              <h5 className="font-heading font-bold text-sm text-brand-burgundy-950">
                {fn.name}
              </h5>
              <span className="text-xs font-bold text-brand-burgundy-800 font-mono">
                {fn.starts_at ? new Date(fn.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '07:00 PM'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-gold-700" />
                <span>{fn.venue_note || 'Baradari Palace Gardens'}</span>
              </div>

              {fn.dress_code && (
                <div className="flex items-center gap-1 text-brand-burgundy-900 font-semibold">
                  <Shirt className="w-3.5 h-3.5 text-brand-gold-700" />
                  <span>{fn.dress_code}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
