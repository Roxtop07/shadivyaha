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
} from 'lucide-react';
import { clsx } from 'clsx';

export default function TravelOpsBoardPage() {
  const { activeEvent, activeEventId } = useEvent();
  const { user } = useAdminAuth();
  const { showToast } = useToast();

  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateTab, setDateTab] = useState<'today' | 'tomorrow' | 'all'>('today');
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
  const drivers = Array.from(new Set(pickups.map(p => p.driver_name).filter(Boolean))) as string[];
  const coordinators = Array.from(new Set(pickups.map(p => p.assigned_coordinator_name).filter(Boolean))) as string[];

  return (
    <div className="space-y-6">
      {/* Header & Date Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-brand-burgundy-950 tracking-tight">
            Travel Ops Board
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            Operational heart of guest arrivals — on-ground airport & station pickup tracking with Travel Terms SOP.
          </p>
        </div>

        {/* Date Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-white border border-brand-gold-200 shadow-2xs">
          <button
            onClick={() => setDateTab('today')}
            className={clsx(
              'px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer font-heading tracking-wide',
              dateTab === 'today'
                ? 'bg-brand-burgundy-700 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            Today (Aug 22)
          </button>
          <button
            onClick={() => setDateTab('tomorrow')}
            className={clsx(
              'px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer font-heading tracking-wide',
              dateTab === 'tomorrow'
                ? 'bg-brand-burgundy-700 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            Tomorrow (Aug 23)
          </button>
          <button
            onClick={() => setDateTab('all')}
            className={clsx(
              'px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer font-heading tracking-wide',
              dateTab === 'all'
                ? 'bg-brand-burgundy-700 text-white shadow-xs'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            All Arrivals
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="flex items-center gap-1.5 font-bold text-gray-600">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter Pickups:</span>
          </div>

          <select
            value={driverFilter}
            onChange={e => setDriverFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-brand-burgundy-600"
          >
            <option value="ALL">All Drivers</option>
            {drivers.map(d => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={coordinatorFilter}
            onChange={e => setCoordinatorFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-brand-burgundy-600"
          >
            <option value="ALL">All Assigned Coordinators</option>
            {coordinators.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={timeFilter}
            onChange={e => setTimeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-brand-burgundy-600"
          >
            <option value="ALL">All Arrival Windows</option>
            <option value="morning">Morning (6 AM - 12 PM)</option>
            <option value="afternoon">Afternoon (12 PM - 5 PM)</option>
            <option value="evening">Evening (5 PM - 10 PM)</option>
            <option value="night">Night (10 PM - 6 AM)</option>
          </select>
        </div>

        <div className="text-gray-500 font-semibold">
          Showing <span className="font-bold text-brand-burgundy-950">{filteredPickups.length}</span> Pickups
        </div>
      </div>

      {/* Pickups Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-gray-500 flex items-center justify-center gap-2">
          <div className="w-5 h-5 rounded-full border-2 border-brand-burgundy-700 border-t-transparent animate-spin" />
          <span>Loading live pickup operations...</span>
        </div>
      ) : filteredPickups.length === 0 ? (
        <EmptyState
          icon={<Car className="w-6 h-6" />}
          title="No Scheduled Pickups for this view"
          description="There are no guest pickups matching the selected filters or arrival date."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPickups.map(pickup => {
            const completedSopCount = pickup.sop_checklist.filter(s => s.is_checked).length;
            const totalSopCount = pickup.sop_checklist.length;
            const progressPct = Math.round((completedSopCount / totalSopCount) * 100);

            return (
              <div
                key={pickup.id}
                className="bg-white rounded-2xl border-2 border-brand-gold-200/90 shadow-sm p-6 space-y-5 hover:border-brand-gold-400 transition-all flex flex-col justify-between"
              >
                {/* Top: Guest Info & Status Pill */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold font-heading text-brand-burgundy-950">
                          {pickup.guest_name}
                        </h3>
                        {pickup.is_vip && <StatusPill type="vip" size="sm" />}
                      </div>
                      <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                        <span className="font-mono font-semibold">{pickup.guest_phone}</span>
                        <span>•</span>
                        <span className="font-bold text-brand-burgundy-800">{pickup.pax} Guests</span>
                      </p>
                    </div>

                    <StatusPill type="pickup" status={pickup.status} />
                  </div>

                  {/* Flight/Train Details Bar */}
                  <div className="mt-4 p-3 rounded-xl bg-brand-ivory-100/70 border border-brand-gold-200/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Carrier & No.
                      </span>
                      <div className="flex items-center gap-1 font-bold text-gray-900 mt-0.5">
                        {getModeIcon(pickup.mode)}
                        <span>{pickup.service_number || '—'}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Arrival Time
                      </span>
                      <span className="font-bold text-brand-burgundy-900 mt-0.5 block">
                        {pickup.scheduled_time_text || '—'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Terminal / Gate
                      </span>
                      <span className="font-semibold text-gray-800 mt-0.5 block truncate">
                        {pickup.terminal || 'Main Exit'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Origin City
                      </span>
                      <span className="font-semibold text-gray-800 mt-0.5 block truncate">
                        {pickup.origin_city}
                      </span>
                    </div>
                  </div>

                  {/* Assigned Driver & Coordinator Pill */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-[10px]">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-gray-500 text-[11px]">Chauffeur: </span>
                        <span className="font-bold text-gray-900">
                          {pickup.driver_name || 'Unassigned'}
                        </span>
                        {pickup.vehicle_number && (
                          <span className="text-[11px] text-gray-500 font-mono ml-1">
                            ({pickup.vehicle_type} • {pickup.vehicle_number})
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-gray-600">
                      <span>Coord: </span>
                      <span className="font-semibold text-brand-burgundy-800">
                        {pickup.assigned_coordinator_name || 'Team Ground'}
                      </span>
                    </div>
                  </div>

                  {/* Special requirements note */}
                  {pickup.special_requirements && (
                    <div className="mt-3 p-2.5 rounded-lg bg-rose-50/80 border border-rose-200 text-xs text-rose-900 font-medium">
                      <span className="font-bold">Important note: </span>
                      {pickup.special_requirements}
                    </div>
                  )}

                  {/* 7-Step SOP Checklist Header & Progress */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-heading font-bold uppercase tracking-wider text-brand-burgundy-900 text-[11px]">
                        Travel Terms SOP Checklist ({completedSopCount}/{totalSopCount})
                      </span>
                      <span className={clsx(
                        'font-bold text-xs',
                        progressPct === 100 ? 'text-emerald-700' : 'text-brand-gold-700'
                      )}>
                        {progressPct}% Complete
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        style={{ width: `${progressPct}%` }}
                        className={clsx(
                          'h-full transition-all duration-300',
                          progressPct === 100 ? 'bg-emerald-600' : 'bg-brand-gold-500'
                        )}
                      />
                    </div>

                    {/* Interactive 7 SOP Checklist Items */}
                    <div className="space-y-2 pt-1">
                      {pickup.sop_checklist.map(sop => (
                        <ChecklistItem
                          key={sop.code}
                          code={sop.code}
                          question={sop.question}
                          helperText={sop.helper_text}
                          isChecked={sop.is_checked}
                          checkedAt={sop.checked_at}
                          checkedByStaffName={sop.checked_by_staff_name}
                          onToggle={checked => handleToggleSop(pickup.id, sop.code, checked)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {pickup.driver_phone && (
                      <a
                        href={`tel:${pickup.driver_phone}`}
                        className="inline-flex items-center gap-1 text-xs text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Call Driver</span>
                      </a>
                    )}
                    <a
                      href={`tel:${pickup.guest_phone}`}
                      className="inline-flex items-center gap-1 text-xs text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg font-medium transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-brand-burgundy-600" />
                      <span>Call Guest</span>
                    </a>
                  </div>

                  {completedSopCount === totalSopCount ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      SOP Verified
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
