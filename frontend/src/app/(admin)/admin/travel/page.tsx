'use client';

import React, { useEffect, useState } from 'react';
import { useEvent } from '@/context/event-context';
import { useAdminAuth } from '@/context/admin-auth-context';
import { api } from '@/lib/api/client';
import { Pickup, PickupStatus, TransportMode } from '@/lib/api/types';
import { StatusPill } from '@/components/ui/status-pill';
import { ChecklistItem } from '@/components/ui/checklist-item';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { ShinyButton } from '@/components/ui/shiny-button';
import { CircularProgress } from '@/components/ui/circular-progress';
import { DayHeatStrip, DayVolume } from '@/components/ui/day-heat-strip';
import { DonutChart, DonutSegment } from '@/components/ui/donut-chart';
import { CountUp } from '@/components/ui/count-up';
import { useToast } from '@/components/ui/toast';
import {
  Car,
  Plane,
  Train,
  Clock,
  MapPin,
  Phone,
  User,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Filter,
  Calendar,
  Layers,
  CheckSquare,
  MessageSquare,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function TravelOpsBoardPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { user } = useAdminAuth();
  const { showToast } = useToast();

  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateTab, setDateTab] = useState<'today' | 'tomorrow' | 'all'>('today');
  const [selectedHeatDate, setSelectedHeatDate] = useState<string>('2026-08-22');
  const [driverFilter, setDriverFilter] = useState('ALL');
  const [coordinatorFilter, setCoordinatorFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('ALL');

  const fetchPickups = async () => {
    setIsLoading(true);
    try {
      const data = await api.getTravelPickups(activeEventId, dateTab);
      setPickups(data);
    } catch (e) {
      console.error(e);
      showToast('Failed to load travel pickups', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, [activeEventId, dateTab]);

  // Handle SOP Item Toggle
  const handleToggleSop = async (pickupId: string, sopCode: string, checked: boolean) => {
    const staffName = user?.label || 'Staff Coordinator';
    try {
      const updated = await api.togglePickupSopItem(activeEventId, pickupId, sopCode, checked, staffName);
      setPickups(prev => prev.map(p => (p.id === pickupId ? updated : p)));
      if (checked) {
        showToast(`SOP step recorded by ${staffName}`, 'success');
      }
    } catch (e) {
      showToast('Failed to update SOP step', 'error');
    }
  };

  // Day Heat Strip Data
  const heatDays: DayVolume[] = [
    { dateStr: '2026-08-21', dayName: 'Thu', dateFormatted: 'Oct 23', arrivalCount: 45, departureCount: 0 },
    { dateStr: '2026-08-22', dayName: 'Fri', dateFormatted: 'Oct 24', arrivalCount: 220, departureCount: 0, isPeak: true },
    { dateStr: '2026-08-23', dayName: 'Sat', dateFormatted: 'Oct 25', arrivalCount: 110, departureCount: 15 },
    { dateStr: '2026-08-24', dayName: 'Sun', dateFormatted: 'Oct 26', arrivalCount: 25, departureCount: 370 },
  ];

  // Transport Donut Segments
  const transportSegments: DonutSegment[] = [
    { id: 'flight', label: 'Flights (6E / AI / UK)', count: 24, color: '#0284C7' },
    { id: 'train', label: 'Trains (Shatabdi / Vande)', count: 12, color: '#165441' },
    { id: 'car', label: 'Self Drive / Private Car', count: 8, color: '#CBA034' },
    { id: 'cab', label: 'Local City Cabs', count: 6, color: '#D97706' },
  ];

  // Filtered Pickups
  const filteredPickups = pickups.filter(p => {
    if (driverFilter !== 'ALL' && p.driver_name !== driverFilter) return false;
    if (coordinatorFilter !== 'ALL' && p.assigned_coordinator_name !== coordinatorFilter) return false;
    if (timeFilter !== 'ALL') {
      const hour = new Date(p.scheduled_at).getHours();
      if (timeFilter === 'morning' && (hour < 6 || hour >= 12)) return false;
      if (timeFilter === 'afternoon' && (hour < 12 || hour >= 17)) return false;
      if (timeFilter === 'evening' && (hour < 17 || hour >= 22)) return false;
      if (timeFilter === 'night' && (hour >= 6 && hour < 22)) return false;
    }
    return true;
  });

  const getModeIcon = (mode: TransportMode) => {
    switch (mode) {
      case TransportMode.FLIGHT:
        return <Plane className="w-4 h-4 text-sky-600" />;
      case TransportMode.TRAIN:
        return <Train className="w-4 h-4 text-emerald-600" />;
      case TransportMode.CAR:
      case TransportMode.CAB:
      default:
        return <Car className="w-4 h-4 text-amber-600" />;
    }
  };

  // Distinct Drivers & Coordinators for filters
  const drivers = Array.from(new Set(pickups.map(p => p.driver_name).filter(Boolean)));
  const coordinators = Array.from(new Set(pickups.map(p => p.assigned_coordinator_name).filter(Boolean)));

  // Calculate Overall SOP Progress
  const totalSopSteps = pickups.length * 7;
  const completedSopSteps = pickups.reduce(
    (sum, p) => sum + (p.sop_checklist ? p.sop_checklist.filter(i => i.is_checked).length : 0),
    0
  );
  const sopCompletionRate = totalSopSteps > 0 ? Math.round((completedSopSteps / totalSopSteps) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-gold-300/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-brand-burgundy-950">
              Travel Operations Board & 7-Step Arrival SOP
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase border border-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping inline-block mr-1" />
              Live Flight Tracking
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 font-normal font-sans">
            Airport meet-and-greets, chauffeur assignments, and real-time 7-stage hotel room deliveries.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-1 rounded-2xl bg-brand-ivory-100 border border-brand-gold-300 flex items-center gap-1 shadow-inner">
            {(['today', 'tomorrow', 'all'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setDateTab(tab)}
                className={clsx(
                  'px-3.5 py-1.5 rounded-xl font-bold text-xs capitalize transition-all cursor-pointer select-none',
                  dateTab === tab
                    ? 'bg-brand-burgundy-900 text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                {tab === 'today' ? 'Today (Fri)' : tab === 'tomorrow' ? 'Tomorrow (Sat)' : 'All Days'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Analytics Row: Day Heat-Strip + Mode Donut + SOP Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Daily Arrival Timeline Heat-Strip */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury space-y-3 backdrop-blur-xl">
          <DayHeatStrip
            days={heatDays}
            selectedDate={selectedHeatDate}
            onSelectDate={(d) => setSelectedHeatDate(d)}
          />
        </div>

        {/* Right: Transport Mode Donut & SOP Progress */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white/95 border border-brand-gold-300/80 shadow-luxury flex flex-col justify-between gap-4 backdrop-blur-xl">
          <div>
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-burgundy-900">
              Transport Fleet Distribution
            </h4>
            <p className="text-[11px] text-gray-500">Breakdown of arrival modes across all 50 parties</p>
          </div>

          <DonutChart
            segments={transportSegments}
            size={110}
            thickness={14}
            centerMetric={50}
            centerLabel="Pickups"
            showLegend={true}
          />

          <div className="pt-3 border-t border-brand-gold-200/80 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-700 font-sans">
              7-Step SOP Milestone Progress:
            </span>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-mono">
              {completedSopSteps} / {totalSopSteps} Ticked ({sopCompletionRate}%)
            </span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white/90 border border-brand-gold-300/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-brand-gold-700" />
            <span>Filter By:</span>
          </div>

          {/* Driver Filter */}
          <select
            value={driverFilter}
            onChange={e => setDriverFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-gray-300 bg-brand-ivory-50 text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-burgundy-700"
          >
            <option value="ALL">All Drivers ({drivers.length})</option>
            {drivers.filter((d): d is string => Boolean(d)).map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          {/* Coordinator Filter */}
          <select
            value={coordinatorFilter}
            onChange={e => setCoordinatorFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-gray-300 bg-brand-ivory-50 text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-burgundy-700"
          >
            <option value="ALL">All Coordinators ({coordinators.length})</option>
            {coordinators.filter((c): c is string => Boolean(c)).map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={e => setTimeFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-gray-300 bg-brand-ivory-50 text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-burgundy-700"
          >
            <option value="ALL">All Arrival Windows</option>
            <option value="morning">Morning (06:00 - 12:00)</option>
            <option value="afternoon">Afternoon (12:00 - 17:00)</option>
            <option value="evening">Evening (17:00 - 22:00)</option>
          </select>
        </div>

        <div className="text-xs font-bold text-gray-500 font-sans">
          Showing <span className="text-brand-burgundy-950 font-black">{filteredPickups.length}</span> of {pickups.length} Arrival Parties
        </div>
      </div>

      {/* Arrival Party Cards Grid */}
      {filteredPickups.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-brand-gold-300">
          <Car className="w-10 h-10 text-brand-gold-500 mx-auto mb-2 opacity-50" />
          <h3 className="font-heading font-bold text-brand-burgundy-950 text-base">
            No Scheduled Pickups for Selected Filters
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Try switching date tabs or resetting driver and time filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPickups.map((pickup) => {
            const completedCount = pickup.sop_checklist ? pickup.sop_checklist.filter(i => i.is_checked).length : 0;
            const completionPercent = Math.round((completedCount / 7) * 100);

            return (
              <div
                key={pickup.id}
                className="rounded-3xl p-6 bg-white/95 border border-brand-gold-300/80 shadow-luxury space-y-4 hover:border-brand-gold-500 transition-all backdrop-blur-xl"
              >
                {/* Top Card Bar */}
                <div className="flex items-start justify-between gap-3 border-b border-brand-gold-200/80 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-gold-100/90 border border-brand-gold-300 flex items-center justify-center shrink-0">
                      {getModeIcon(pickup.mode)}
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-base text-brand-burgundy-950">
                        {pickup.guest_name}
                      </h4>
                      <p className="text-xs text-brand-gold-800 font-semibold">
                        {pickup.service_number || '6E-2134'} • {pickup.arrival_point || 'Jaipur Terminal 2'} • {pickup.pax} Pax
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end">
                    <StatusPill type="pickup" status={pickup.status} />
                    <span className="text-[11px] font-mono font-bold text-gray-500 mt-1">
                      ETA: {pickup.scheduled_at ? new Date(pickup.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '12:00 PM'}
                    </span>
                  </div>
                </div>

                {/* Chauffeur & Hospitality Info */}
                <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-2xl bg-brand-ivory-50 border border-brand-gold-200/70">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-bold block">Assigned Chauffeur</span>
                    <span className="font-bold text-gray-900 block font-sans">{pickup.driver_name || 'Ramesh Singh'}</span>
                    <span className="text-[10px] text-gray-500">{pickup.vehicle_number || 'RJ-14-EA-2026'} ({pickup.vehicle_type || 'Innova Crysta'})</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-bold block">Airport Coordinator</span>
                    <span className="font-bold text-gray-900 block font-sans">{pickup.assigned_coordinator_name || 'Karan Sharma'}</span>
                    <span className="text-[10px] text-brand-burgundy-700 font-semibold">{pickup.terminal || 'Terminal 2, Gate 4'}</span>
                  </div>
                </div>

                {/* 7-Step SOP Checklist with Fast Satisfying Micro-Interactions */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-brand-burgundy-950 font-sans">
                      7-Step Arrival SOP ({completedCount}/7 Done)
                    </span>
                    <span className="text-[11px] font-bold text-emerald-800 font-mono">
                      {completionPercent}% Delivered
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    {pickup.sop_checklist && pickup.sop_checklist.map((item) => (
                      <ChecklistItem
                        key={item.code}
                        code={item.code}
                        question={item.question || item.code.replace(/_/g, ' ')}
                        isChecked={item.is_checked}
                        checkedAt={item.checked_at}
                        checkedByStaffName={item.checked_by_staff_name}
                        onToggle={(checked) => handleToggleSop(pickup.id, item.code, checked)}
                      />
                    ))}
                  </div>
                </div>

                {/* WhatsApp Dispatch Direct Action */}
                <div className="pt-2 border-t border-brand-gold-200/80 flex items-center justify-between text-xs">
                  <span className="text-gray-500 font-medium">Hotel Key: Suite 304</span>
                  <a
                    href={`https://wa.me/919810012345?text=Namaste%20${encodeURIComponent(pickup.guest_name)},%20your%20chauffeur%20${encodeURIComponent(pickup.driver_name || 'Ramesh')}%20(${encodeURIComponent(pickup.vehicle_number || 'RJ-14-EA-2026')})%20is%20stationed%20at%20Gate%204.`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold transition-colors cursor-pointer border border-emerald-300"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Dispatch Chauffeur Info</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
