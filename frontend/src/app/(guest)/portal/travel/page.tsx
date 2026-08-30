'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { DriveArrangement, GuestTravelSubmission, TransportMode } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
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
  Phone,
  UserCheck,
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
    arrival_date: '2026-10-24',
    arrival_time: '11:30 AM',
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
      showToast(dict?.portal?.travel?.savedSuccess || 'Travel details saved!', 'success');
    } catch (e) {
      showToast('Failed to save travel details', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 font-sans select-none">
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black font-heading text-[#391F38]">
          {dict?.portal?.travel?.title || 'Travel & Airport Chauffeur'}
        </h2>
        <p className="text-xs text-gray-600 mt-0.5">
          {dict?.portal?.travel?.subtitle || 'Share your arrival flight or train details so our hospitality chauffeur meets you at your gate.'}
        </p>
      </div>

      {/* Prominent Saved State Confirmation Banner */}
      {isSaved && (
        <div className="p-4 rounded-2xl bg-[#EAF3EF] border border-[#C7DFD4] text-[#1C4D39] flex items-start gap-3 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-[#2E6F54] shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-sm">
              {dict?.portal?.travel?.savedSuccess || 'Chauffeur Pickup Confirmed!'}
            </p>
            <p className="text-[#245943] mt-0.5">
              A private chauffeur (Innova Crysta) will meet your party at Terminal 2, Gate 4.
              {lastSavedTime && ` (${dict?.portal?.travel?.lastUpdated || 'Updated'} at ${lastSavedTime})`}
            </p>
          </div>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Arrival Date & Time */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#5E3D5C] flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#D97387]" />
            <span>Arrival Schedule</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict?.portal?.travel?.arrivalDate || 'Arrival Date'}
              </label>
              <input
                type="date"
                required
                value={form.arrival_date}
                onChange={e => setForm({ ...form, arrival_date: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict?.portal?.travel?.arrivalTime || 'Estimated Time'}
              </label>
              <input
                type="text"
                required
                value={form.arrival_time || ''}
                onChange={e => setForm({ ...form, arrival_time: e.target.value })}
                placeholder="e.g. 11:30 AM"
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium"
              />
            </div>
          </div>
        </div>

        {/* Transport Mode & Carrier */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#5E3D5C] flex items-center gap-1.5">
            <Car className="w-4 h-4 text-[#D97387]" />
            <span>{dict?.portal?.travel?.mode || 'Transport Mode'}</span>
          </h3>

          {/* Mode Selector Radio Pills with 44px+ touch targets */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { mode: TransportMode.FLIGHT, label: dict?.portal?.travel?.flight || 'Flight', icon: <Plane className="w-4 h-4" /> },
              { mode: TransportMode.TRAIN, label: dict?.portal?.travel?.train || 'Train', icon: <Train className="w-4 h-4" /> },
              { mode: TransportMode.CAR, label: dict?.portal?.travel?.car || 'Self / Car', icon: <Car className="w-4 h-4" /> },
            ].map(item => (
              <button
                type="button"
                key={item.mode}
                onClick={() => setForm({ ...form, mode: item.mode })}
                className={clsx(
                  'min-h-[50px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 font-bold transition-all cursor-pointer select-none',
                  form.mode === item.mode
                    ? 'bg-[#5E3D5C] text-white border-[#5E3D5C] shadow-md'
                    : 'bg-[#FFF9F8] text-gray-700 hover:bg-[#FCE5E2] border-[#D97387]/25'
                )}
              >
                {item.icon}
                <span className="text-[11px] font-sans">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict?.portal?.travel?.travellingFrom || 'Origin City'}
              </label>
              <input
                type="text"
                required
                value={form.origin_city}
                onChange={e => setForm({ ...form, origin_city: e.target.value })}
                placeholder="e.g. New Delhi"
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict?.portal?.travel?.flightTrainNo || 'Flight / Train Number'}
              </label>
              <input
                type="text"
                value={form.service_number || ''}
                onChange={e => setForm({ ...form, service_number: e.target.value })}
                placeholder="e.g. AI-491 or Shatabdi 12015"
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict?.portal?.travel?.terminal || 'Terminal / Gate'}
              </label>
              <input
                type="text"
                value={form.terminal || ''}
                onChange={e => setForm({ ...form, terminal: e.target.value })}
                placeholder="e.g. T2 Gate 4"
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">
                {dict?.portal?.travel?.pnr || 'PNR / Booking Reference'}
              </label>
              <input
                type="text"
                value={form.pnr || ''}
                onChange={e => setForm({ ...form, pnr: e.target.value })}
                placeholder="e.g. AI893KL"
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium font-mono"
              />
            </div>
          </div>
        </div>

        {/* Chauffeur Arrangement Selection */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#5E3D5C] flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-[#D97387]" />
            <span>Pickup Requirement</span>
          </h3>

          <div className="space-y-2 text-xs">
            {[
              {
                value: DriveArrangement.COMPANY_PICKUP,
                title: 'Wedding Hospitality Chauffeur (Recommended)',
                desc: 'A private chauffeur with luggage assistance will meet you at Jaipur Airport / Junction.',
              },
              {
                value: DriveArrangement.SELF_DRIVE,
                title: 'Self-Arranged Transport',
                desc: 'You are arriving by personal vehicle or local ride directly to Rambagh Palace.',
              },
            ].map(opt => (
              <div
                key={opt.value}
                onClick={() => setForm({ ...form, drive_arrangement: opt.value })}
                className={clsx(
                  'p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3',
                  form.drive_arrangement === opt.value
                    ? 'border-[#5E3D5C] bg-[#FFF2F0] ring-1 ring-[#5E3D5C]'
                    : 'border-gray-200 bg-[#FFF9F8] hover:border-[#D97387]'
                )}
              >
                <input
                  type="radio"
                  name="drive_arrangement"
                  checked={form.drive_arrangement === opt.value}
                  onChange={() => setForm({ ...form, drive_arrangement: opt.value })}
                  className="mt-1 text-[#5E3D5C] focus:ring-[#5E3D5C]"
                />
                <div>
                  <span className="font-bold text-gray-900 block">{opt.title}</span>
                  <span className="text-[11px] text-gray-600 leading-relaxed block">{opt.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Group Details & Special Requests */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[#5E3D5C] flex items-center gap-1.5">
            <Luggage className="w-4 h-4 text-[#D97387]" />
            <span>Luggage & Special Assistance</span>
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Travelling Pax</label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.pax_travelling}
                onChange={e => setForm({ ...form, pax_travelling: parseInt(e.target.value) || 1 })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Elders Needing Assistance</label>
              <input
                type="number"
                min={0}
                max={10}
                value={form.elders_count}
                onChange={e => setForm({ ...form, elders_count: parseInt(e.target.value) || 0 })}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8]"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-gray-700 mb-1">Luggage Bags / Special Needs</label>
            <input
              type="text"
              value={form.special_requirements || ''}
              onChange={e => setForm({ ...form, special_requirements: e.target.value })}
              placeholder="e.g. 4 suitcases + wheelchair assistance"
              className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8]"
            />
          </div>
        </div>

        {/* Submit Action (Large Touch Target) */}
        <div className="pt-2">
          <ShinyButton
            type="submit"
            variant="rose"
            size="lg"
            disabled={isSaving}
            className="w-full min-h-[50px] shadow-lg text-sm"
            icon={<Save className="w-4 h-4" />}
          >
            {isSaving ? 'Saving...' : 'Save & Confirm Chauffeur Details'}
          </ShinyButton>
        </div>
      </form>
    </div>
  );
}
