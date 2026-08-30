'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { EventFunction, GuestPortalOverview, RsvpStatus } from '@/lib/api/types';
import { ShinyButton } from '@/components/ui/shiny-button';
import { useToast } from '@/components/ui/toast';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  Users,
  Utensils,
  Heart,
  Save,
  Calendar,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { clsx } from 'clsx';

export default function GuestRsvpPage() {
  const { dict, guestId } = useGuestAuth();
  const { showToast } = useToast();

  const [overview, setOverview] = useState<GuestPortalOverview | null>(null);
  const [functionAnswers, setFunctionAnswers] = useState<Record<string, { status: RsvpStatus; pax: number }>>({});
  const [dietary, setDietary] = useState('');
  const [personalWishes, setPersonalWishes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const data = await api.getGuestPortalOverview(guestId);
        setOverview(data);

        // Pre-populate all functions as attending by default
        const initialAnswers: Record<string, { status: RsvpStatus; pax: number }> = {};
        data.functions.forEach(fn => {
          initialAnswers[fn.id] = {
            status: RsvpStatus.ATTENDING,
            pax: data.guest.pax || 1,
          };
        });
        setFunctionAnswers(initialAnswers);
      } catch (e) {
        console.error(e);
      }
    };
    fetchOverview();
  }, [guestId]);

  const handleToggleStatus = (functionId: string, status: RsvpStatus) => {
    setFunctionAnswers(prev => ({
      ...prev,
      [functionId]: {
        ...prev[functionId],
        status,
      },
    }));
  };

  const handlePaxChange = (functionId: string, pax: number) => {
    setFunctionAnswers(prev => ({
      ...prev,
      [functionId]: {
        ...prev[functionId],
        pax,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const submission = {
        function_rsvps: Object.entries(functionAnswers).map(([fnId, ans]) => ({
          function_id: fnId,
          status: ans.status,
          confirmed_pax: ans.status === RsvpStatus.ATTENDING ? ans.pax : 0,
        })),
        dietary_preference: dietary,
        personal_wishes: personalWishes,
      };

      await api.submitGuestRsvp(guestId, submission);
      setIsSaved(true);
      showToast('RSVP attendance confirmed successfully!', 'success');
    } catch (e) {
      showToast('Failed to save RSVP', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const maxPax = overview?.guest.pax || 4;

  return (
    <div className="space-y-4 select-none font-sans">
      {/* Title */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black font-heading text-[#391F38]">
          {dict?.portal?.rsvp?.title || 'RSVP & Ceremony Attendance'}
        </h2>
        <p className="text-xs text-gray-600 mt-0.5">
          {dict?.portal?.rsvp?.subtitle || 'Please let us know which ceremonies your party will be attending.'}
        </p>
      </div>

      {/* Confirmed Banner */}
      {isSaved && (
        <div className="p-4 rounded-2xl bg-[#EAF3EF] border border-[#C7DFD4] text-[#1C4D39] flex items-start gap-3 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-[#2E6F54] shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-sm">
              {dict?.portal?.rsvp?.confirmedBadge || 'Attendance Confirmed!'}
            </p>
            <p className="text-[#245943] mt-0.5">
              Thank you! Your ceremony attendance and catering headcount have been recorded.
            </p>
          </div>
        </div>
      )}

      {/* RSVP Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Ceremonies List */}
        <div className="space-y-3">
          {overview?.functions.map(fn => {
            const answer = functionAnswers[fn.id] || { status: RsvpStatus.ATTENDING, pax: maxPax };
            const isAttending = answer.status === RsvpStatus.ATTENDING;

            return (
              <div
                key={fn.id}
                className={clsx(
                  'p-4 sm:p-5 rounded-3xl border-2 transition-all space-y-3 bg-white shadow-luxury',
                  isAttending
                    ? 'border-[#2E6F54]/60 ring-1 ring-[#2E6F54]/30'
                    : 'border-gray-200 bg-[#FAF6F6]'
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-heading font-black text-base text-[#391F38]">
                      {fn.name}
                    </h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D97387]" />
                      <span>{fn.function_date || 'Oct 24, 2026'} • {fn.venue_note || 'Baradari Palace Lawns'}</span>
                    </p>
                  </div>
                </div>

                {/* Attending / Not Attending Toggle Buttons (min 48px touch targets) */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(fn.id, RsvpStatus.ATTENDING)}
                    className={clsx(
                      'min-h-[48px] p-2.5 rounded-2xl border flex items-center justify-center gap-1.5 font-bold transition-all cursor-pointer select-none',
                      isAttending
                        ? 'bg-[#2E6F54] text-white border-[#2E6F54] shadow-xs'
                        : 'bg-[#FFF9F8] text-gray-700 hover:bg-[#EAF3EF] border-gray-200'
                    )}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{dict?.portal?.rsvp?.attending || 'Will Attend'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(fn.id, RsvpStatus.NOT_ATTENDING)}
                    className={clsx(
                      'min-h-[48px] p-2.5 rounded-2xl border flex items-center justify-center gap-1.5 font-bold transition-all cursor-pointer select-none',
                      !isAttending
                        ? 'bg-[#873142] text-white border-[#873142] shadow-xs'
                        : 'bg-[#FFF9F8] text-gray-700 hover:bg-[#F8EBEF] border-gray-200'
                    )}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{dict?.portal?.rsvp?.notAttending || 'Cannot Attend'}</span>
                  </button>
                </div>

                {/* Headcount selector if attending and party pax > 1 */}
                {isAttending && maxPax > 1 && (
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">
                      {dict?.portal?.rsvp?.headcountPrompt || 'Number of Guests Attending:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={answer.pax}
                        onChange={e => handlePaxChange(fn.id, Number(e.target.value))}
                        className="px-3 py-1.5 rounded-xl border border-gray-300 font-bold text-xs bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C]"
                      >
                        {Array.from({ length: maxPax }, (_, i) => i + 1).map(num => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Dietary & Wishes Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-[#D97387]" />
              <span>{dict?.portal?.rsvp?.dietaryTitle || 'Dietary & Food Preferences'}</span>
            </label>
            <input
              type="text"
              value={dietary}
              onChange={e => setDietary(e.target.value)}
              placeholder={dict?.portal?.rsvp?.dietaryPlaceholder || 'e.g. Pure Jain / Vegetarian / Vegan / Nut Allergy'}
              className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C] font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-[#D97387]" />
              <span>{dict?.portal?.rsvp?.personalNote || 'Personal Wishes for the Couple'}</span>
            </label>
            <textarea
              rows={2}
              value={personalWishes}
              onChange={e => setPersonalWishes(e.target.value)}
              placeholder="Blessings and warm wishes for Aarav & Ananya..."
              className="w-full p-2.5 rounded-xl border border-gray-300 bg-[#FFF9F8] focus:ring-1 focus:ring-[#5E3D5C]"
            />
          </div>
        </div>

        <div className="pt-2">
          <ShinyButton
            type="submit"
            variant="rose"
            size="lg"
            disabled={isSaving}
            className="w-full min-h-[50px] shadow-lg text-sm"
            icon={<Save className="w-4 h-4" />}
          >
            {isSaving ? 'Recording Attendance...' : 'Save & Confirm All Ceremonies'}
          </ShinyButton>
        </div>
      </form>
    </div>
  );
}
