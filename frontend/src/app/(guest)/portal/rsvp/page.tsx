'use client';

import React, { useEffect, useState } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { api } from '@/lib/api/client';
import { EventFunction, GuestPortalOverview, RsvpStatus } from '@/lib/api/types';
import { Button } from '@/components/ui/button';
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
    <div className="space-y-5">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold font-heading text-brand-burgundy-950">
          {dict.portal.rsvp.title}
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          {dict.portal.rsvp.subtitle}
        </p>
      </div>

      {/* Confirmed Banner */}
      {isSaved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-start gap-3 shadow-xs animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-sm">
              {dict.portal.rsvp.confirmedBadge}!
            </p>
            <p className="text-emerald-800 mt-0.5">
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
                  'p-4 rounded-2xl border-2 transition-all space-y-3 bg-white',
                  isAttending
                    ? 'border-emerald-300 shadow-2xs'
                    : 'border-gray-200 bg-gray-50/50'
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-brand-burgundy-950">
                      {fn.name}
                    </h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-gold-600" />
                      {fn.function_date} • {fn.venue_note || 'Palace Lawns'}
                    </p>
                  </div>
                </div>

                {/* Attending / Not Attending Toggle Buttons */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(fn.id, RsvpStatus.ATTENDING)}
                    className={clsx(
                      'p-2.5 rounded-xl border flex items-center justify-center gap-1.5 font-bold transition-all',
                      isAttending
                        ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'
                    )}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{dict.portal.rsvp.attending}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(fn.id, RsvpStatus.NOT_ATTENDING)}
                    className={clsx(
                      'p-2.5 rounded-xl border flex items-center justify-center gap-1.5 font-bold transition-all',
                      !isAttending
                        ? 'bg-rose-700 text-white border-rose-800 shadow-xs'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200'
                    )}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{dict.portal.rsvp.notAttending}</span>
                  </button>
                </div>

                {/* Headcount selector if attending and party pax > 1 */}
                {isAttending && maxPax > 1 && (
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">
                      {dict.portal.rsvp.headcountPrompt}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={answer.pax}
                        onChange={e => handlePaxChange(fn.id, Number(e.target.value))}
                        className="px-3 py-1 rounded-lg border border-gray-300 font-bold text-xs bg-white focus:ring-1 focus:ring-brand-burgundy-600"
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
        <div className="p-4 rounded-2xl bg-white border border-brand-gold-200/90 shadow-2xs space-y-3 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-brand-gold-600" />
              {dict.portal.rsvp.dietaryTitle}
            </label>
            <input
              type="text"
              value={dietary}
              onChange={e => setDietary(e.target.value)}
              placeholder={dict.portal.rsvp.dietaryPlaceholder}
              className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-brand-burgundy-600" />
              {dict.portal.rsvp.personalNote}
            </label>
            <textarea
              rows={2}
              value={personalWishes}
              onChange={e => setPersonalWishes(e.target.value)}
              placeholder="Blessings and wishes for Aarav & Ananya..."
              className="w-full p-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-burgundy-600"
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
          {dict.portal.rsvp.saveRsvp}
        </Button>
      </form>
    </div>
  );
}
