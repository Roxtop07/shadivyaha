'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { EventFunction, GuestPortalOverview } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import {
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
  Sparkles,
} from 'lucide-react';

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
    <div className="space-y-5 select-none">
      {/* 🌟 AI-Generated Bespoke Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden text-white shadow-luxury border-2 border-brand-gold-400/50 bg-brand-maroon-900 min-h-[220px] flex flex-col justify-end p-6">
        {/* AI Illustrated Wedding Backdrop */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/guest_welcome.jpg"
            alt="Royal Wedding Arch"
            fill
            priority
            className="object-cover object-top opacity-35 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-maroon-950 via-brand-maroon-950/60 to-transparent" />
        </div>

        <div className="relative z-10 text-center space-y-1.5">
          <span className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-300 font-sans block">
            {dict.portal.welcome}
          </span>

          <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-wide text-white">
            {overview?.event.bride_name?.split(' ')[0] || 'Ananya'} & {overview?.event.groom_name?.split(' ')[0] || 'Aarav'}
          </h2>

          <p className="text-xs text-brand-gold-300 font-semibold">
            {overview?.event.hashtag || '#AnanyaKiAarav'}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-brand-gold-300/30 text-[11px] text-brand-gold-200">
            <Calendar className="w-3 h-3 text-brand-gold-300" />
            <span>Oct 24 – Oct 26, 2026 • Rambagh Palace, Jaipur</span>
          </div>
        </div>
      </div>

      {/* 🌟 Simple Plain-Language Checklist ("2 of 3 Steps Completed") */}
      <div className="p-5 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
              Trip Preparation
            </span>
            <h4 className="font-heading font-bold text-base text-brand-maroon-950">
              <span className="text-brand-sage-600 font-black">2 of 3 steps</span> completed
            </h4>
          </div>
          <span className="text-xs font-bold text-brand-sage-700 bg-brand-sage-100 px-2.5 py-0.5 rounded-full border border-brand-sage-200">
            Almost Ready
          </span>
        </div>

        {/* 3 Step Track */}
        <div className="grid grid-cols-3 gap-2 text-xs pt-1">
          <div className="p-2.5 rounded-2xl bg-brand-sage-50 border border-brand-sage-200 text-center">
            <div className="flex items-center justify-center gap-1 text-brand-sage-700 font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-sage-600" />
              <span>RSVP</span>
            </div>
            <span className="text-[9px] text-brand-sage-800 font-semibold block mt-0.5">Attending (4)</span>
          </div>

          <Link href="/portal/travel" className="p-2.5 rounded-2xl bg-brand-gold-100/70 border border-brand-gold-300 text-center hover:bg-brand-gold-200 transition-colors">
            <div className="flex items-center justify-center gap-1 text-brand-maroon-900 font-bold text-[11px]">
              <Car className="w-3.5 h-3.5 text-brand-gold-700" />
              <span>Travel</span>
            </div>
            <span className="text-[9px] text-brand-gold-800 font-bold block mt-0.5">Edit Pickup ➔</span>
          </Link>

          <Link href="/portal/documents" className="p-2.5 rounded-2xl bg-brand-ivory-100 border border-brand-gold-200 text-center hover:bg-brand-ivory-200 transition-colors">
            <div className="flex items-center justify-center gap-1 text-gray-700 font-bold text-[11px]">
              <FileText className="w-3.5 h-3.5 text-gray-500" />
              <span>Govt ID</span>
            </div>
            <span className="text-[9px] text-gray-500 font-medium block mt-0.5">Upload ➔</span>
          </Link>
        </div>
      </div>

      {/* 🌟 Single Primary Action Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-brand-ivory-100 via-white to-brand-gold-50 border border-brand-gold-400 shadow-md space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-ivory-200 border border-brand-gold-300 flex items-center justify-center text-brand-maroon-800 shrink-0">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm text-brand-maroon-950">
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

      {/* Assigned Suite Pass */}
      <Link href="/portal/room" className="block">
        <div className="p-4 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury hover:border-brand-gold-500 transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-maroon-700 flex items-center justify-center text-brand-gold-300 font-heading font-bold text-sm shadow-xs">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">Assigned Suite</span>
              <h4 className="font-heading font-black text-sm text-brand-maroon-950">
                Suite Room 304 • Rambagh Palace
              </h4>
              <p className="text-[10px] text-brand-gold-800 font-semibold">
                Heritage Wing • Key ready at arrival
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-brand-gold-700" />
        </div>
      </Link>

      {/* Ceremonies Timeline */}
      <div className="space-y-3">
        <h4 className="font-heading font-bold text-sm text-brand-maroon-950 px-1">
          Wedding Ceremonies & Dress Codes
        </h4>

        {overview?.functions && overview.functions.map((fn) => (
          <div
            key={fn.id}
            className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-2 hover:border-brand-gold-400 transition-all"
          >
            <div className="flex items-baseline justify-between">
              <h5 className="font-heading font-bold text-sm text-brand-maroon-950">
                {fn.name}
              </h5>
              <span className="text-xs font-bold text-brand-maroon-800 font-mono">
                {fn.starts_at ? new Date(fn.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '07:00 PM'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-gold-700" />
                <span>{fn.venue_note || 'Baradari Palace Gardens'}</span>
              </div>

              {fn.dress_code && (
                <div className="flex items-center gap-1 text-brand-maroon-900 font-semibold">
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
