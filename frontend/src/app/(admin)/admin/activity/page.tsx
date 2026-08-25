'use client';

import React from 'react';
import { History, UserCheck, CheckCircle2, Car, Key, MessageSquare } from 'lucide-react';

export default function ActivityLogPage() {
  const activities = [
    { time: '10 mins ago', staff: 'Mehak Bhandari (Hospitality)', action: 'Assigned Presidential Suite 201 to Rajesh Malhotra family', type: 'room' },
    { time: '25 mins ago', staff: 'Karan Sharma (Logistics)', action: 'Dispatched Innova RJ-14-EA-2026 to Airport Terminal 2 for Singhania party', type: 'travel' },
    { time: '1 hour ago', staff: 'AI Concierge Bot', action: 'Parsed incoming WhatsApp reply from Col. Ajay Verma: RSVP confirmed for 2 guests', type: 'bot' },
    { time: '2 hours ago', staff: 'Sunita Roy (Production)', action: 'Ticked checklist milestone: Vedic Mandap 24K gold floral pillar setup verified', type: 'task' },
    { time: '3 hours ago', staff: 'Aakash Verma (Hospitality)', action: 'Verified Aadhaar ID proof for 4 guests in Kapoor party', type: 'doc' },
  ];

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Live Operations Activity Stream
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              Real-time Audit
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Complete audit trail of coordinator actions, room assignments, and AI WhatsApp bot processing.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-4">
        <div className="divide-y divide-[#D97387]/15">
          {activities.map((act, idx) => (
            <div key={idx} className="py-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF2F0] border border-[#D97387]/30 flex items-center justify-center text-[#5E3D5C] shrink-0 mt-0.5">
                  <UserCheck className="w-4 h-4 text-[#D97387]" />
                </div>
                <div>
                  <span className="text-xs font-bold text-gray-900 block">{act.action}</span>
                  <span className="text-[11px] text-[#5E3D5C] font-semibold">{act.staff}</span>
                </div>
              </div>

              <span className="text-[11px] font-mono text-gray-400 shrink-0">
                {act.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
