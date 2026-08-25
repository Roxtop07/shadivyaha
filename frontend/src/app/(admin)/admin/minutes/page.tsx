'use client';

import React from 'react';
import { FileText, Calendar, CheckCircle2, User } from 'lucide-react';

export default function MinutesPage() {
  const notes = [
    {
      date: 'Oct 18, 2026',
      title: 'Final Itinerary & Catering Sign-off with Malhotra & Singhania Families',
      attendees: 'Rajesh Malhotra, Harsh Singhania, Mehak Bhandari, Chef Vikram',
      decisions: [
        'Added live Rajasthani Dal Baati Churma counter at Sangeet',
        'Extended Sufi night performance until 01:30 AM per hotel permission',
        'Allocated Presidential Suite 201 for Bride’s immediate family',
      ],
    },
    {
      date: 'Oct 12, 2026',
      title: 'Logistics & Chauffeur Fleet Review with Transport Contractor',
      attendees: 'Karan Sharma, Ramesh Singh (Fleet Lead), Airport Greeter Team',
      decisions: [
        'Confirmed 18 Innova Crystas and 4 Luxury Sedans stationed at Terminal 2',
        'Enabled real-time GPS tracking on Shaadi Vibha coordinator mobile app',
      ],
    },
  ];

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Minutes of Meetings & Client Decisions
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              {notes.length} Meeting Logs
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Logged agreements, client sign-offs, and critical operational decisions with host families.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {notes.map((n, idx) => (
          <div key={idx} className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D97387]/15 pb-3">
              <h4 className="font-heading font-black text-base text-[#391F38]">{n.title}</h4>
              <span className="text-xs font-mono font-bold text-[#D97387] bg-[#FFF2F0] px-2.5 py-0.5 rounded-lg border border-[#D97387]/30 self-start sm:self-center">
                {n.date}
              </span>
            </div>

            <div className="text-xs text-gray-500 font-sans">
              Attendees: <strong>{n.attendees}</strong>
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Key Decisions & Actions:</span>
              {n.decisions.map((d, dIdx) => (
                <div key={dIdx} className="flex items-center gap-2 text-xs text-gray-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6F54] shrink-0" />
                  <span>{d}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
