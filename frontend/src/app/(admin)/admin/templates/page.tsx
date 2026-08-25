'use client';

import React from 'react';
import { Bookmark, MessageSquare, Copy, Send } from 'lucide-react';
import { ShinyButton } from '@/components/ui/shiny-button';
import { useToast } from '@/components/ui/toast';

export default function TemplatesPage() {
  const { showToast } = useToast();
  const templates = [
    { name: 'RSVP Initial Invitation Cadence', channel: 'WhatsApp', text: 'Namaste {{guest_name}}! We are thrilled to invite you to Aarav & Ananya’s royal destination wedding in Jaipur. Please tap below to confirm your attendance.' },
    { name: 'Flight & Chauffeur Pickup Reminder', channel: 'WhatsApp', text: 'Namaste {{guest_name}}! Our hospitality team is coordinating private airport & railway transfers. Please share your arrival carrier and flight number.' },
    { name: 'Hotel Suite Allocation & Room Pass', channel: 'WhatsApp', text: 'Namaste {{guest_name}}! Your luxury suite at Rambagh Palace Jaipur is ready. Room number {{room_number}} has been allocated.' },
    { name: 'Day 1 Mehendi & Sufi Dress Code Guide', channel: 'WhatsApp', text: 'Namaste {{guest_name}}! Get ready for tonight’s Royal Mehendi at Baradari Palace Gardens at 04:00 PM. Dress Code: Pastel Florals & Ethnic Chic.' },
  ];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Template copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Message & Checklist Templates
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              {templates.length} Approved Templates
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Standardized natural-language WhatsApp copy for immediate broadcasts and coordinator dispatch.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {templates.map((tpl, idx) => (
          <div key={idx} className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#5E3D5C]">{tpl.name}</span>
                <span className="text-[10px] font-mono text-[#D97387] bg-[#FFF2F0] px-2 py-0.5 rounded border border-[#D97387]/30">
                  {tpl.channel}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FFF9F8] border border-[#D97387]/20 font-mono text-xs text-gray-700 leading-relaxed">
                {tpl.text}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => handleCopy(tpl.text)}
                className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-[#5E3D5C] px-3 py-1.5 rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
