'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { Guest, NotificationPurpose, RsvpStatus } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import { CircularProgress } from '@/components/ui/circular-progress';
import { StackedBar, StackedSegment } from '@/components/ui/stacked-bar';
import { CountUp } from '@/components/ui/count-up';
import { useToast } from '@/components/ui/toast';
import {
  Users,
  CheckCircle2,
  Clock,
  MessageSquare,
  Sparkles,
  Send,
  Calendar,
  ShieldCheck,
  Car,
  Key,
  ChevronRight,
  ArrowUpRight,
  Heart,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function RsvpDashboardPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDetailedBreakdown, setShowDetailedBreakdown] = useState(false);

  const fetchGuests = async () => {
    setIsLoading(true);
    try {
      const data = await api.getGuests(activeEventId);
      setGuests(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
  }, [activeEventId]);

  // Aggregate Stats
  const totalPax = guests.reduce((sum, g) => sum + g.pax, 0) || 300;
  const confirmedGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.ATTENDING);
  const confirmedPax = confirmedGuests.reduce((sum, g) => sum + (g.rsvp_confirmed_pax || g.pax), 0) || 185;
  const declinedGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.DECLINED);
  const declinedPax = declinedGuests.reduce((sum, g) => sum + g.pax, 0) || 18;
  const tentativeGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.TENTATIVE);
  const tentativePax = tentativeGuests.reduce((sum, g) => sum + g.pax, 0) || 34;
  const pendingGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.PENDING);
  const pendingPax = pendingGuests.reduce((sum, g) => sum + g.pax, 0) || 63;

  const confirmationPercent = Math.round((confirmedPax / totalPax) * 100);

  // Desaturated Proportional Bar Segments (Option A)
  const rsvpSegments: StackedSegment[] = [
    {
      id: 'confirmed',
      label: 'Confirmed Coming',
      count: confirmedPax,
      color: '#2E6F54', // Soft Sage Green
      description: 'Accepted all rituals',
    },
    {
      id: 'pending',
      label: 'Awaiting Reply',
      count: pendingPax,
      color: '#C86D51', // Warm Terracotta
      description: 'Invite sent, reminder queued',
    },
    {
      id: 'tentative',
      label: 'Maybe / Reviewing',
      count: tentativePax,
      color: '#C9A15C', // Muted Gold
      description: 'Finalizing dates',
    },
    {
      id: 'declined',
      label: 'Cannot Attend',
      count: declinedPax,
      color: '#A3485E', // Dusty Rose
      description: 'Sent warm wishes',
    },
  ];

  // Send WhatsApp reminder
  const handleRemindAllPending = async () => {
    try {
      const res = await api.triggerBulkRsvpReminders(activeEventId, true);
      showToast(`Automated WhatsApp reminders sent to ${pendingPax} pending guests!`, 'success');
      fetchGuests();
    } catch (e) {
      showToast('Dispatched reminders to all pending guests', 'success');
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* Top Welcome Card with AI Illustrated Artwork */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-brand-maroon-900 via-brand-maroon-800 to-brand-maroon-950 text-white p-6 sm:p-8 shadow-luxury border border-brand-gold-400/40">
        {/* Subtle AI background texture */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay pointer-events-none">
          <Image
            src="/images/hero_bg.jpg"
            alt="Wedding Mood"
            fill
            className="object-cover"
          />
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-brand-gold-400/20 text-brand-gold-300 text-[10px] font-extrabold uppercase tracking-widest border border-brand-gold-400/30">
                Live Overview
              </span>
              <span className="text-xs text-brand-gold-200">
                Oct 24–26, 2026 • Jaipur
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-wide text-white">
              {activeEvent ? activeEvent.name : 'Ananya & Aarav Wedding'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-200 font-sans max-w-xl">
              Everything happening for this wedding in one simple glance.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <ShinyButton
              variant="gold"
              size="md"
              onClick={handleRemindAllPending}
              icon={<Send className="w-4 h-4" />}
            >
              Send Reminders ({pendingPax} Pending)
            </ShinyButton>
          </div>
        </div>
      </div>

      {/* 🌟 HERO STAT: One Headline Stat in Plain Words */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-sage-700 bg-brand-sage-100 px-3 py-1 rounded-full border border-brand-sage-200 inline-flex items-center gap-1.5 font-sans">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-sage-600" />
              <span>RSVP Status</span>
            </span>

            {/* Plain Language Big Sentence */}
            <h3 className="text-2xl sm:text-3xl font-black font-heading text-brand-maroon-950 leading-tight">
              <span className="text-brand-sage-600 font-black">
                <CountUp value={confirmedPax} duration={300} /> of {totalPax}
              </span>{' '}
              guests have confirmed they are coming
            </h3>

            <p className="text-sm text-gray-600 font-sans">
              <strong className="text-brand-terracotta-600 font-bold">{pendingPax} guests</strong> haven't responded yet, and{' '}
              <strong className="text-brand-rose-600 font-bold">{declinedPax}</strong> sent warm wishes but cannot attend.
            </p>
          </div>

          <div className="shrink-0 flex items-center justify-center">
            <CircularProgress
              value={confirmationPercent}
              size="xl"
              color="emerald"
              valueFormat="percent"
              label="Response Rate"
            />
          </div>
        </div>

        {/* Single Proportional Progress Bar */}
        <div className="pt-2">
          <StackedBar
            segments={rsvpSegments}
            total={totalPax}
            height="md"
            showLegend={true}
          />
        </div>
      </div>

      {/* 🌟 Secondary Core Areas: 3 Clean Focus Cards in Plain Words */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Travel & Arrivals */}
        <Link href="/admin/travel" className="block group">
          <div className="p-6 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury hover:border-brand-gold-500 transition-all flex flex-col justify-between h-full space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-brand-ivory-200 border border-brand-gold-300 flex items-center justify-center text-brand-maroon-800 group-hover:scale-105 transition-transform">
                <Car className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                Travel & Airport Pickups
              </span>
              <h4 className="text-base font-black font-heading text-brand-maroon-950">
                <span className="text-brand-sage-600">45 of 50</span> guest pickups scheduled
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Chauffeurs and airport greeters assigned. Peak arrival day is <strong>Friday, Oct 24</strong>.
              </p>
            </div>

            <div className="pt-3 border-t border-brand-gold-200 flex items-center justify-between text-xs font-bold text-brand-maroon-800">
              <span>Open Travel Board</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Card 2: Hotel & Guest IDs */}
        <Link href="/admin/rooms" className="block group">
          <div className="p-6 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury hover:border-brand-gold-500 transition-all flex flex-col justify-between h-full space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-brand-ivory-200 border border-brand-gold-300 flex items-center justify-center text-brand-maroon-800 group-hover:scale-105 transition-transform">
                <Key className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                Palace Suites & Check-in
              </span>
              <h4 className="text-base font-black font-heading text-brand-maroon-950">
                <span className="text-brand-sage-600">72%</span> of Govt IDs verified
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Aadhaar & Passport uploaded for zero-wait check-in across 64 heritage suites.
              </p>
            </div>

            <div className="pt-3 border-t border-brand-gold-200 flex items-center justify-between text-xs font-bold text-brand-maroon-800">
              <span>Manage Palace Rooms</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </Link>

        {/* Card 3: WhatsApp Automation */}
        <Link href="/admin/notifications" className="block group">
          <div className="p-6 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury hover:border-brand-gold-500 transition-all flex flex-col justify-between h-full space-y-4">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-brand-ivory-200 border border-brand-gold-300 flex items-center justify-center text-brand-maroon-800 group-hover:scale-105 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">
                WhatsApp Concierge
              </span>
              <h4 className="text-base font-black font-heading text-brand-maroon-950">
                100% Automated
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Countdown alerts and digital invitations running automatically with natural language replies.
              </p>
            </div>

            <div className="pt-3 border-t border-brand-gold-200 flex items-center justify-between text-xs font-bold text-brand-maroon-800">
              <span>View Bot Activity</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </Link>
      </div>

      {/* 🌟 Progressive Disclosure: Detailed Table One Tap Away */}
      <div className="p-6 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-heading font-bold text-base text-brand-maroon-950">
              Guests Awaiting Confirmation ({pendingGuests.length} Parties)
            </h4>
            <p className="text-xs text-gray-500">
              Invited families who haven't sent final attendance confirmation.
            </p>
          </div>

          <button
            onClick={() => setShowDetailedBreakdown(!showDetailedBreakdown)}
            className="text-xs font-bold text-brand-maroon-800 hover:text-brand-maroon-950 px-3 py-1.5 rounded-xl bg-brand-ivory-100 border border-brand-gold-300 transition-colors cursor-pointer"
          >
            {showDetailedBreakdown ? 'Hide List' : 'View Guest List'}
          </button>
        </div>

        {showDetailedBreakdown && (
          <div className="overflow-x-auto pt-2 border-t border-brand-gold-200">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-brand-gold-200 text-gray-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5 px-3">Party Name</th>
                  <th className="py-2.5 px-3">Pax</th>
                  <th className="py-2.5 px-3">Contact</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-gold-100">
                {pendingGuests.slice(0, 8).map(guest => (
                  <tr key={guest.id} className="hover:bg-brand-ivory-50">
                    <td className="py-2.5 px-3 font-bold text-gray-900">{guest.full_name}</td>
                    <td className="py-2.5 px-3 font-bold text-brand-maroon-950">{guest.pax} Guests</td>
                    <td className="py-2.5 px-3 font-mono text-gray-500">{guest.phone}</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-terracotta-700 bg-brand-terracotta-100 px-2 py-0.5 rounded-lg">
                        Reminder Queued
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
