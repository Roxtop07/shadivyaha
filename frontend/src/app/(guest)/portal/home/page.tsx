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
    <div className="space-y-5 select-none font-sans">
      {/* 🌸 AI-Generated Cherry Blossom Palace Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden text-white shadow-luxury border-2 border-[#D97387]/40 bg-[#281327] min-h-[220px] flex flex-col justify-end p-6">
        {/* Cherry Blossom Palace Backdrop */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/cherry_hero.jpg"
            alt="Cherry Blossom Palace Arch"
            fill
            priority
            className="object-cover object-center opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#281327] via-[#281327]/60 to-transparent" />
        </div>

        <div className="relative z-10 text-center space-y-1.5">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#FAD3CE] font-sans block">
            {dict.portal.welcome}
          </span>

          <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-wide text-white drop-shadow-md">
            {overview?.event.bride_name?.split(' ')[0] || 'Ananya'} & {overview?.event.groom_name?.split(' ')[0] || 'Aarav'}
          </h2>

          <p className="text-xs text-[#FAD3CE] font-semibold">
            {overview?.event.hashtag || '#AnanyaKiAarav'}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/40 border border-[#D97387]/50 text-[11px] text-[#FAD3CE] backdrop-blur-md">
            <Calendar className="w-3 h-3 text-[#D97387]" />
            <span>Oct 24 – Oct 26, 2026 • Rambagh Palace, Jaipur</span>
          </div>
        </div>
      </div>

      {/* 🌸 Simple Plain-Language Checklist ("2 of 3 Steps Completed") */}
      <div className="p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block font-sans">
              Trip Preparation
            </span>
            <h4 className="font-heading font-bold text-base text-[#391F38]">
              <span className="text-[#2E6F54] font-black">2 of 3 steps</span> completed
            </h4>
          </div>
          <span className="text-xs font-bold text-[#2E6F54] bg-[#EAF3EF] px-2.5 py-0.5 rounded-full border border-[#C7DFD4]">
            Almost Ready
          </span>
        </div>

        {/* 3 Step Track */}
        <div className="grid grid-cols-3 gap-2 text-xs pt-1">
          <div className="p-2.5 rounded-2xl bg-[#EAF3EF] border border-[#C7DFD4] text-center">
            <div className="flex items-center justify-center gap-1 text-[#2E6F54] font-bold text-[11px]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6F54]" />
              <span>RSVP</span>
            </div>
            <span className="text-[9px] text-[#1C4D39] font-semibold block mt-0.5">Attending (4)</span>
          </div>

          <Link href="/portal/travel" className="p-2.5 rounded-2xl bg-[#FFF2F0] border border-[#D97387]/30 text-center hover:bg-[#FCE5E2] transition-colors">
            <div className="flex items-center justify-center gap-1 text-[#5E3D5C] font-bold text-[11px]">
              <Car className="w-3.5 h-3.5 text-[#D97387]" />
              <span>Travel</span>
            </div>
            <span className="text-[9px] text-[#D97387] font-bold block mt-0.5">Edit Pickup ➔</span>
          </Link>

          <Link href="/portal/documents" className="p-2.5 rounded-2xl bg-[#F6F6F9] border border-[#D7D5E0] text-center hover:bg-[#ECEBF1] transition-colors">
            <div className="flex items-center justify-center gap-1 text-[#534F64] font-bold text-[11px]">
              <FileText className="w-3.5 h-3.5 text-[#7D7992]" />
              <span>Govt ID</span>
            </div>
            <span className="text-[9px] text-[#7D7992] font-medium block mt-0.5">Upload ➔</span>
          </Link>
        </div>
      </div>

      {/* 🌸 Single Primary Action Card */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-[#FFF9F8] via-white to-[#FCE5E2] border border-[#D97387]/30 shadow-md space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF2F0] border border-[#D97387]/30 flex items-center justify-center text-[#D97387] shrink-0">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm text-[#391F38]">
              Airport & Train Station Chauffeur
            </h4>
            <p className="text-xs text-gray-600 mt-0.5 leading-relaxed font-sans">
              Share your arrival flight or train number so our hospitality team has a chauffeur waiting at your gate.
            </p>
          </div>
        </div>

        <Link href="/portal/travel" className="block pt-1">
          <ShinyButton variant="rose" size="md" className="w-full text-xs" rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}>
            Confirm Pickup & Travel Details
          </ShinyButton>
        </Link>
      </div>

      {/* Assigned Suite Pass */}
      <Link href="/portal/room" className="block">
        <div className="p-4 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury hover:border-[#D97387] transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5E3D5C] flex items-center justify-center text-[#FAD3CE] font-heading font-bold text-sm shadow-xs">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-bold block">Assigned Suite</span>
              <h4 className="font-heading font-black text-sm text-[#391F38]">
                Suite Room 304 • Rambagh Palace
              </h4>
              <p className="text-[10px] text-[#D97387] font-semibold">
                Heritage Wing • Key ready at arrival
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#D97387]" />
        </div>
      </Link>

      {/* Ceremonies Timeline */}
      <div className="space-y-3">
        <h4 className="font-heading font-bold text-sm text-[#391F38] px-1">
          Wedding Ceremonies & Dress Codes
        </h4>

        {overview?.functions && overview.functions.map((fn) => (
          <div
            key={fn.id}
            className="p-4 rounded-2xl bg-white border border-[#D97387]/20 shadow-2xs space-y-2 hover:border-[#D97387]/50 transition-all"
          >
            <div className="flex items-baseline justify-between">
              <h5 className="font-heading font-bold text-sm text-[#391F38]">
                {fn.name}
              </h5>
              <span className="text-xs font-bold text-[#D97387] font-mono">
                {fn.starts_at ? new Date(fn.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '07:00 PM'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#D97387]" />
                <span>{fn.venue_note || 'Baradari Palace Gardens'}</span>
              </div>

              {fn.dress_code && (
                <div className="flex items-center gap-1 text-[#5E3D5C] font-semibold">
                  <Shirt className="w-3.5 h-3.5 text-[#D97387]" />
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
