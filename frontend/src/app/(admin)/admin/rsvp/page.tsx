'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { api } from '@/lib/api/client';
import { Guest, NotificationPurpose, RsvpStatus } from '@/lib/api/types';
import { StatCard } from '@/components/ui/card';
import { Table } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';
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
} from 'lucide-react';

export default function RsvpDashboardPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { showToast } = useToast();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  // Aggregate stats
  const totalPax = guests.reduce((sum, g) => sum + g.pax, 0);
  const confirmedGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.ATTENDING);
  const confirmedPax = confirmedGuests.reduce((sum, g) => sum + (g.rsvp_confirmed_pax || g.pax), 0);
  const declinedGuests = guests.filter(g => g.overall_rsvp_status === RsvpStatus.DECLINED);
  const declinedPax = declinedGuests.reduce((sum, g) => sum + g.pax, 0);
  const pendingGuests = guests.filter(
    g => g.overall_rsvp_status === RsvpStatus.PENDING || g.overall_rsvp_status === RsvpStatus.TENTATIVE
  );
  const pendingPax = pendingGuests.reduce((sum, g) => sum + g.pax, 0);

  const confirmationRate = totalPax > 0 ? Math.round((confirmedPax / totalPax) * 100) : 0;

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
      showToast(`Automated WhatsApp reminders dispatched to ${res.dispatched_count || pendingGuests.length} pending responders!`, 'success');
      fetchGuests();
    } catch (e) {
      showToast('Failed to trigger bulk reminders', 'error');
    }
  };

  const pendingColumns = [
    {
      key: 'full_name',
      header: 'Guest / Party Name',
      render: (g: Guest) => (
        <div>
          <span className="font-bold text-gray-900">{g.full_name}</span>
          <span className="text-xs text-gray-500 block">{g.side || 'Groom Side'}</span>
        </div>
      ),
    },
    {
      key: 'pax',
      header: 'Invited Pax',
      render: (g: Guest) => (
        <span className="font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-xs">
          {g.pax} Guests
        </span>
      ),
    },
    {
      key: 'phone',
      header: 'Contact Phone',
      render: (g: Guest) => (
        <span className="font-mono text-xs text-gray-700">{g.phone}</span>
      ),
    },
    {
      key: 'city',
      header: 'Location',
      render: (g: Guest) => (
        <span className="text-xs text-gray-600">{g.city || '—'}</span>
      ),
    },
    {
      key: 'status',
      header: 'RSVP Status',
      render: (g: Guest) => (
        <StatusPill type="rsvp" status={g.overall_rsvp_status} size="sm" />
      ),
    },
    {
      key: 'action',
      header: 'Actions',
      className: 'text-right',
      render: (g: Guest) => {
        const directUrl = api.getDirectWhatsAppUrl(
          g.phone,
          `Namaste ${g.full_name} ji! Kindly confirm your attendance for the wedding celebrations: https://shaddivivah.app/portal/home`
        );
        return (
          <div className="flex items-center justify-end gap-2">
            <a
              href={directUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 transition-colors"
              title="Open Direct in WhatsApp Web"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600" />
            </a>
            <Button
              variant="gold"
              size="sm"
              onClick={() => handleSendReminder(g)}
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              Auto Remind
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-brand-burgundy-950 tracking-tight">
            RSVP Attendance Dashboard
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Ceremony headcounts, real-time responses, and automated WhatsApp reminder cadence.
          </p>
        </div>

        {pendingGuests.length > 0 && (
          <Button
            variant="primary"
            size="sm"
            onClick={handleRemindAllPending}
            leftIcon={<Send className="w-4 h-4 text-brand-gold-300" />}
          >
            Remind All {pendingGuests.length} Pending Responders
          </Button>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Expected Pax"
          value={totalPax}
          subtitle="Across all invited parties"
          icon={<Users className="w-5 h-5" />}
          variant="default"
        />
        <StatCard
          title="Confirmed Attending"
          value={confirmedPax}
          subtitle={`${confirmationRate}% confirmed headcount`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          variant="emerald"
        />
        <StatCard
          title="Declined"
          value={declinedPax}
          subtitle={`${declinedGuests.length} parties unable to attend`}
          icon={<XCircle className="w-5 h-5" />}
          variant="default"
        />
        <StatCard
          title="Pending Response"
          value={pendingPax}
          subtitle={`${pendingGuests.length} parties awaiting reply`}
          icon={<Clock className="w-5 h-5" />}
          variant="gold"
        />
      </div>

      {/* Ceremony-Wise Breakdown Cards */}
      <div className="space-y-4">
        <h3 className="text-base font-bold font-heading text-brand-burgundy-900 uppercase tracking-wider text-xs">
          Per-Ceremony Headcount Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeEvent?.functions.map(fn => {
            // Calculate function specific attendance
            let fnConfirmed = 0;
            let fnDeclined = 0;
            let fnPending = 0;

            guests.forEach(g => {
              const r = g.rsvps.find(x => x.function_id === fn.id);
              const status = r ? r.status : g.overall_rsvp_status;
              const pax = r?.confirmed_pax || g.pax;

              if (status === RsvpStatus.ATTENDING) fnConfirmed += pax;
              else if (status === RsvpStatus.DECLINED) fnDeclined += pax;
              else fnPending += pax;
            });

            const fnTotal = fnConfirmed + fnDeclined + fnPending || 1;
            const pct = Math.round((fnConfirmed / fnTotal) * 100);

            return (
              <div
                key={fn.id}
                className="p-5 rounded-2xl bg-white border border-brand-gold-200/80 shadow-xs space-y-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold-700 bg-brand-gold-50 px-2 py-0.5 rounded">
                      Ceremony {fn.sequence}
                    </span>
                    <h4 className="text-base font-bold font-heading text-brand-burgundy-950 mt-1">
                      {fn.name}
                    </h4>
                  </div>
                  <span className="text-xl font-bold font-heading text-emerald-800">
                    {fnConfirmed} Pax
                  </span>
                </div>

                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-gold-600" />
                  {fn.function_date} • {fn.venue_note || 'Rambagh Palace'}
                </p>

                {/* Progress bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600">
                    <span>Attendance Rate</span>
                    <span className="text-emerald-700 font-bold">{pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden flex">
                    <div
                      style={{ width: `${(fnConfirmed / fnTotal) * 100}%` }}
                      className="bg-emerald-600 h-full"
                    />
                    <div
                      style={{ width: `${(fnDeclined / fnTotal) * 100}%` }}
                      className="bg-rose-500 h-full"
                    />
                    <div
                      style={{ width: `${(fnPending / fnTotal) * 100}%` }}
                      className="bg-amber-400 h-full"
                    />
                  </div>
                </div>

                {/* Legend */}
                <div className="flex items-center justify-between text-[11px] pt-1 text-gray-600 border-t border-gray-100">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    {fnConfirmed} Confirmed
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    {fnPending} Pending
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    {fnDeclined} Declined
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending Responders Table */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold font-heading text-brand-burgundy-950">
              Pending Responders ({pendingGuests.length} Parties)
            </h3>
            <p className="text-xs text-gray-500">
              Directly dispatch WhatsApp reminder message to secure headcount.
            </p>
          </div>
        </div>

        <Table
          columns={pendingColumns}
          data={pendingGuests}
          keyExtractor={g => g.id}
          isLoading={isLoading}
          emptyMessage="All guests have responded to the RSVP! No pending responders."
        />
      </div>
    </div>
  );
}
