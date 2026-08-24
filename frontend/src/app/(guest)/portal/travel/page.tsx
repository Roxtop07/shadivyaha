'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { DriveArrangement, GuestTravelSubmission, TransportMode } from '@/lib/api/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import {
  Car,
  Plane,
  Train,
  Clock,
  Calendar,
  MapPin,
  CheckCircle2,
  Users,
  Luggage,
  Sparkles,
  Save,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function GuestTravelPage() {
  const { dict, guestId } = useGuestAuth();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const [form, setForm] = useState<GuestTravelSubmission>({
    arrival_date: '2026-08-22',
    arrival_time: '09:45 AM',
    mode: TransportMode.FLIGHT,
    origin_city: 'New Delhi',
    carrier: 'Air India',
    service_number: 'AI-491',
    terminal: 'Terminal 2',
    pnr: 'AI893KL',
    drive_arrangement: DriveArrangement.COMPANY_PICKUP,
    pax_travelling: 4,
    elders_count: 2,
    children_count: 0,
    luggage_details: '4 large suitcases',
    special_requirements: 'Wheelchair assistance requested at airport gate',
  });

  useEffect(() => {
    const fetchTravel = async () => {
      setIsLoading(true);
      try {
        const data = await api.getGuestTravelDetails(guestId);
        if (data) {
          setForm(data);
          setIsSaved(true);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTravel();
  }, [guestId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.submitGuestTravelDetails(guestId, form);
      setIsSaved(true);
      setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      showToast(dict.portal.travel.savedSuccess, 'success');
    } catch (e) {
      showToast('Failed to save travel details', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold font-heading text-brand-burgundy-950">
          {dict.portal.travel.title}
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {dict.portal.travel.subtitle}
        </p>
      </div>

      {/* Prominent Saved State Confirmation Banner */}
      {isSaved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-start gap-3 shadow-xs animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-sm">
              {dict.portal.travel.savedSuccess}
            </p>
            <p className="text-emerald-800 mt-0.5">
              Our pickup coordinator has scheduled your airport chauffeur.
              {lastSavedTime && ` (${dict.portal.travel.lastUpdated} at ${lastSavedTime})`}
            </p>
          </div>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Arrival Date & Time */}
        <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-burgundy-900 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-brand-gold-600" />
            Arrival Schedule
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict.portal.travel.arrivalDate}
              </label>
              <input
                type="date"
                required
                value={form.arrival_date}
                onChange={e => setForm({ ...form, arrival_date: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict.portal.travel.arrivalTime}
              </label>
              <input
                type="text"
                required
                value={form.arrival_time || ''}
                onChange={e => setForm({ ...form, arrival_time: e.target.value })}
                placeholder="e.g. 09:45 AM or approx 2 pm"
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-medium"
              />
            </div>
          </div>
        </div>

        {/* Transport Mode & Carrier */}
        <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-burgundy-900 flex items-center gap-1.5">
            <Car className="w-4 h-4 text-brand-gold-600" />
            {dict.portal.travel.mode}
          </h3>

          {/* Mode Selector Radio Pills */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { mode: TransportMode.FLIGHT, label: dict.portal.travel.flight, icon: <Plane className="w-3.5 h-3.5" /> },
              { mode: TransportMode.TRAIN, label: dict.portal.travel.train, icon: <Train className="w-3.5 h-3.5" /> },
              { mode: TransportMode.CAR, label: dict.portal.travel.car, icon: <Car className="w-3.5 h-3.5" /> },
            ].map(item => (
              <button
                type="button"
                key={item.mode}
                onClick={() => setForm({ ...form, mode: item.mode })}
                className={clsx(
                  'p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 font-bold transition-all',
                  form.mode === item.mode
                    ? 'bg-brand-burgundy-700 text-white border-brand-burgundy-800 shadow-xs'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200'
                )}
              >
                {item.icon}
                <span className="text-[11px]">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-1">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict.portal.travel.travellingFrom}
              </label>
              <input
                type="text"
                required
                value={form.origin_city}
                onChange={e => setForm({ ...form, origin_city: e.target.value })}
                placeholder="e.g. New Delhi"
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict.portal.travel.flightTrainNo}
              </label>
              <input
                type="text"
                value={form.service_number || ''}
                onChange={e => setForm({ ...form, service_number: e.target.value })}
                placeholder="e.g. AI-491 or Shatabdi 12015"
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict.portal.travel.terminal}
              </label>
              <input
                type="text"
                value={form.terminal || ''}
                onChange={e => setForm({ ...form, terminal: e.target.value })}
                placeholder="e.g. T2 Gate 3 or Platform 1"
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict.portal.travel.pnr}
              </label>
              <input
                type="text"
                value={form.pnr || ''}
                onChange={e => setForm({ ...form, pnr: e.target.value })}
                placeholder="PNR code"
                className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Chauffeur Arrangement & Group Headcount */}
        <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-burgundy-900 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-brand-gold-600" />
            Pick-up & Party Details
          </h3>

          <div>
            <label className="block font-bold text-gray-700 text-xs mb-1">
              {dict.portal.travel.driveArrangement}
            </label>
            <select
              value={form.drive_arrangement}
              onChange={e => setForm({ ...form, drive_arrangement: e.target.value as any })}
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs font-semibold focus:ring-2 focus:ring-brand-burgundy-600 bg-white"
            >
              <option value={DriveArrangement.COMPANY_PICKUP}>
                {dict.portal.travel.companyPickup}
              </option>
              <option value={DriveArrangement.SELF_DRIVE}>
                {dict.portal.travel.selfDrive}
              </option>
              <option value={DriveArrangement.CHAUFFEUR}>
                {dict.portal.travel.chauffeur}
              </option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs pt-1">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Total Pax
              </label>
              <input
                type="number"
                min={1}
                value={form.pax_travelling}
                onChange={e => setForm({ ...form, pax_travelling: Number(e.target.value) })}
                className="w-full p-2 border rounded-lg text-center font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Elders
              </label>
              <input
                type="number"
                min={0}
                value={form.elders_count}
                onChange={e => setForm({ ...form, elders_count: Number(e.target.value) })}
                className="w-full p-2 border rounded-lg text-center font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                Children
              </label>
              <input
                type="number"
                min={0}
                value={form.children_count}
                onChange={e => setForm({ ...form, children_count: Number(e.target.value) })}
                className="w-full p-2 border rounded-lg text-center font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-700 text-xs mb-1">
              {dict.portal.travel.luggageDetails}
            </label>
            <input
              type="text"
              value={form.luggage_details || ''}
              onChange={e => setForm({ ...form, luggage_details: e.target.value })}
              placeholder="e.g. 4 suitcases, 2 carry-on"
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 text-xs mb-1">
              {dict.portal.travel.specialRequests}
            </label>
            <textarea
              rows={2}
              value={form.special_requirements || ''}
              onChange={e => setForm({ ...form, special_requirements: e.target.value })}
              placeholder="e.g. Wheelchair assistance, baby stroller, elder assistance"
              className="w-full p-2.5 rounded-xl border border-gray-300 text-xs"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="gold"
          size="lg"
          isLoading={isSaving}
          className="w-full shadow-luxury-gold"
          leftIcon={<Save className="w-4 h-4" />}
        >
          {dict.portal.travel.saveButton}
        </Button>
      </form>
    </div>
  );
}
