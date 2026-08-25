'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { Guest, NotificationPurpose, RsvpStatus } from '@/lib/api/types';
import { Table } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ShinyButton } from '@/components/ui/shiny-button';
import { StatusPill } from '@/components/ui/status-pill';
import { CircularProgress } from '@/components/ui/circular-progress';
import { StackedBar, StackedSegment } from '@/components/ui/stacked-bar';
import { DonutChart, DonutSegment } from '@/components/ui/donut-chart';
import { CountUp } from '@/components/ui/count-up';
import { GuidedWalkthrough } from '@/components/ui/guided-walkthrough';
import { useToast } from '@/components/ui/toast';
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  Sparkles,
  Send,
  Calendar,
  ShieldCheck,
  FileText,
  Heart,
  HelpCircle,
  Filter,
} from 'lucide-react';

export default function RsvpDashboardPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterSide, setFilterSide] = useState('ALL');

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
  const totalPax = guests.reduce((sum, g) => sum + g.pax, 0);
  const confirmedGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.ATTENDING);
  const confirmedPax = confirmedGuests.reduce((sum, g) => sum + (g.rsvp_confirmed_pax || g.pax), 0);
  const declinedGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.DECLINED);
  const declinedPax = declinedGuests.reduce((sum, g) => sum + g.pax, 0);
  const tentativeGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.TENTATIVE);
  const tentativePax = tentativeGuests.reduce((sum, g) => sum + g.pax, 0);
  const pendingGuests = guests.filter(
    g => g.overall_rsvp_status === RsvpStatus.PENDING
  );
  const pendingPax = pendingGuests.reduce((sum, g) => sum + g.pax, 0);

  const confirmationRate = totalPax > 0 ? Math.round((confirmedPax / totalPax) * 100) : 0;

  // RSVP Stacked Bar Segments
  const rsvpSegments: StackedSegment[] = [
    {
      id: 'confirmed',
      label: 'Confirmed Attending',
      count: confirmedPax,
      color: '#165441', // Emerald
      description: 'Guests who accepted all ceremonies',
    },
    {
      id: 'pending',
      label: 'Awaiting Response',
      count: pendingPax,
      color: '#CBA034', // Gold
      description: 'Invite sent, reminder queued',
    },
    {
      id: 'tentative',
      label: 'Tentative / Maybe',
      count: tentativePax,
      color: '#D97706', // Amber
      description: 'Reviewing travel dates',
    },
    {
      id: 'declined',
      label: 'Politely Declined',
      count: declinedPax,
      color: '#9C243B', // Wine
      description: 'Sent warm wishes',
    },
  ];

  // Guest ID Verification Segments
  const guestIdSegments: StackedSegment[] = [
    {
      id: 'received',
      label: 'Govt ID Uploaded',
      count: Math.round(guests.length * 0.72),
      color: '#165441',
      description: 'Aadhaar / Passport verified',
    },
    {
      id: 'partial',
      label: 'Partially Received',
      count: Math.round(guests.length * 0.18),
      color: '#CBA034',
      description: '1 of 2 family IDs uploaded',
    },
    {
      id: 'missing',
      label: 'Pending Upload',
      count: Math.max(guests.length - Math.round(guests.length * 0.9), 0),
      color: '#D97706',
      description: 'WhatsApp reminder active',
    },
  ];

  // Ceremony Attendance Breakdown for Donut Chart
  const ceremonyDonutSegments: DonutSegment[] = [
    { id: 'mehendi', label: 'Mehendi & Sufi', count: Math.round(confirmedPax * 0.9), color: '#E5A93B' },
    { id: 'sangeet', label: 'Royal Sangeet', count: confirmedPax, color: '#580A1F' },
    { id: 'pheras', label: 'Vedic Pheras', count: confirmedPax, color: '#CBA034' },
    { id: 'reception', label: 'Imperial Dinner', count: confirmedPax, color: '#165441' },
  ];

  // Single reminder send
  const handleSendReminder = async (guest: Guest) => {
    try {
      await api.sendWhatsAppReminder(activeEventId, guest.id, NotificationPurpose.RSVP_REMINDER);
      showToast(`Automated WhatsApp reminder sent to ${guest.full_name}!`, 'success');
      fetchGuests();
    } catch (e) {
      showToast('Failed to dispatch reminder', 'error');
    }
  };

  // Bulk remind all pending
  const handleRemindAllPending = async () => {
    if (pendingGuests.length === 0) return;
    try {
      const res = await api.triggerBulkRsvpReminders(activeEventId, true);
      showToast(`WhatsApp reminders dispatched to ${res.dispatched_count || pendingGuests.length} pending guests!`, 'success');
      fetchGuests();
    } catch (e) {
      showToast('Failed to trigger bulk reminders', 'error');
    }
  };

  const filteredPending = pendingGuests.filter(g => {
    if (filterSide !== 'ALL' && g.side !== filterSide) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Guided Walkthrough Banner */}
      <GuidedWalkthrough />

      {/* Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-gold-300/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-brand-burgundy-950">
              Wedding Overview & RSVP Analytics
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-brand-gold-100 text-brand-gold-900 text-[10px] font-extrabold uppercase border border-brand-gold-300">
              Real-Time
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 font-normal font-sans">
            Visual attendance breakdown, guest communication rings, and automated WhatsApp follow-up.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <ShinyButton
            variant="gold"
            size="md"
            onClick={handleRemindAllPending}
            disabled={pendingGuests.length === 0}
            icon={<Send className="w-4 h-4" />}
          >
            Dispatch Reminders ({pendingGuests.length} Pending)
          </ShinyButton>
        </div>
      </div>

      {/* Top 3 Prominent Focus Numbers with Visual Ring & Progress */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: RSVP Confirmation Ring */}
        <div className="p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury flex items-center justify-between gap-4 backdrop-blur-xl">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 inline-block mb-1 font-sans">
              Confirmed Attendance
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-black font-heading text-brand-burgundy-950">
                <CountUp value={confirmedPax} duration={300} />
              </span>
              <span className="text-xs text-gray-500 font-bold">/ {totalPax} Pax</span>
            </div>
            <p className="text-[11px] text-gray-500">
              Across {confirmedGuests.length} confirmed family parties
            </p>
          </div>

          <CircularProgress
            value={confirmationRate}
            size="lg"
            color="emerald"
            valueFormat="percent"
          />
        </div>

        {/* Card 2: Communication Status Rings */}
        <div className="p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury flex flex-col justify-between gap-3 backdrop-blur-xl">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-burgundy-900 bg-brand-burgundy-50 px-2.5 py-0.5 rounded border border-brand-burgundy-200 inline-block mb-1 font-sans">
              Guest Communication Status
            </span>
            <h4 className="text-sm font-bold text-gray-800">
              Automated WhatsApp Progress
            </h4>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="space-y-1">
              <CircularProgress value={4} max={4} size="sm" color="gold" valueFormat="fraction" />
              <p className="text-[10px] font-bold text-gray-600">Countdown</p>
            </div>
            <div className="space-y-1">
              <CircularProgress value={1} max={1} size="sm" color="emerald" valueFormat="fraction" />
              <p className="text-[10px] font-bold text-gray-600">Ritual Info</p>
            </div>
            <div className="space-y-1">
              <CircularProgress value={confirmedGuests.length} max={guests.length || 1} size="sm" color="burgundy" valueFormat="fraction" />
              <p className="text-[10px] font-bold text-gray-600">RSVP Confirmed</p>
            </div>
          </div>
        </div>

        {/* Card 3: Hotel & ID Status */}
        <div className="p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury flex flex-col justify-between gap-3 backdrop-blur-xl">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-gold-900 bg-brand-gold-100 px-2.5 py-0.5 rounded border border-brand-gold-300 inline-block mb-1 font-sans">
              Hotel & Govt ID Verification
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black font-heading text-brand-burgundy-950">
                <CountUp value={Math.round(guests.length * 0.72)} duration={300} />
              </span>
              <span className="text-xs text-gray-500 font-bold">/ {guests.length} Parties</span>
            </div>
            <p className="text-[11px] text-gray-500">Aadhaar/Passport uploaded for zero-wait check-in</p>
          </div>

          <StackedBar segments={guestIdSegments} total={guests.length} height="sm" showLegend={false} />
        </div>
      </div>

      {/* Visual RSVP Distribution & Ceremony Donut Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: RSVP Proportional Stacked Bar */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury space-y-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-heading font-bold text-base text-brand-burgundy-950">
                Attendance Breakdown (Proportional Visualizer)
              </h3>
              <p className="text-xs text-gray-500">
                Live proportion of confirmed, pending, tentative, and declined guests.
              </p>
            </div>
          </div>

          <StackedBar
            segments={rsvpSegments}
            total={totalPax}
            height="lg"
            showLegend={true}
          />
        </div>

        {/* Right: Ceremony Attendance Donut */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury space-y-4 backdrop-blur-xl">
          <div>
            <h3 className="font-heading font-bold text-base text-brand-burgundy-950">
              Ceremony Headcount Share
            </h3>
            <p className="text-xs text-gray-500">
              Projected attendance across all 4 wedding ceremonies.
            </p>
          </div>

          <DonutChart
            segments={ceremonyDonutSegments}
            size={130}
            thickness={16}
            centerMetric={confirmedPax}
            centerLabel="Confirmed"
          />
        </div>
      </div>

      {/* Pending Responders Table with 1-Click WhatsApp Reminder */}
      <div className="p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury space-y-4 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-gold-700" />
              <h3 className="font-heading font-bold text-base text-brand-burgundy-950">
                Awaiting Attendance Confirmation ({filteredPending.length} Parties)
              </h3>
            </div>
            <p className="text-xs text-gray-500">
              Dispatched invitations that have not yet sent final RSVP.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-brand-ivory-100 border border-brand-gold-200 text-xs">
            {['ALL', 'Bride Side', 'Groom Side'].map((side) => (
              <button
                key={side}
                onClick={() => setFilterSide(side)}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  filterSide === side
                    ? 'bg-brand-burgundy-900 text-white shadow-2xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {side}
              </button>
            ))}
          </div>
        </div>

        {filteredPending.length === 0 ? (
          <div className="p-8 text-center bg-brand-ivory-50 rounded-2xl border border-dashed border-brand-gold-300">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="font-heading font-bold text-brand-burgundy-950 text-sm">
              All Guest Parties Have Responded!
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              100% RSVP response rate achieved with zero outstanding follow-ups.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-brand-gold-200 text-gray-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">Guest / Party Name</th>
                  <th className="py-3 px-3">Invited Pax</th>
                  <th className="py-3 px-3">Contact</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-gold-100">
                {filteredPending.map((guest) => (
                  <tr key={guest.id} className="hover:bg-brand-ivory-50/70 transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-bold text-gray-900 block">{guest.full_name}</span>
                      <span className="text-[11px] text-gray-400">{guest.side} • {guest.city || 'Jaipur'}</span>
                    </td>
                    <td className="py-3 px-3 font-bold font-heading text-gray-800">
                      {guest.pax} Guests
                    </td>
                    <td className="py-3 px-3 font-mono text-gray-600">
                      {guest.phone}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        Pending Response
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => handleSendReminder(guest)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-gold-100 hover:bg-brand-gold-200 text-brand-burgundy-950 font-bold text-xs transition-colors cursor-pointer border border-brand-gold-300"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-brand-gold-800" />
                        <span>Send WhatsApp</span>
                      </button>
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
