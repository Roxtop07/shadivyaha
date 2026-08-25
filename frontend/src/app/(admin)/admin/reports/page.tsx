'use client';

import React from 'react';
import { BarChart3, Download, FileSpreadsheet, Users, Car, Hotel } from 'lucide-react';
import { ShinyButton } from '@/components/ui/shiny-button';

export default function ReportsPage() {
  const reports = [
    { title: 'Full Guest Master RSVP Summary', desc: 'Dietary preferences, ceremony attendance, and party head counts.', rows: 300, format: 'XLSX / PDF' },
    { title: 'Airport Chauffeur & Flight Manifest', desc: 'Terminal assignments, driver vehicle numbers, and arrival times.', rows: 50, format: 'XLSX / PDF' },
    { title: 'Palace Suite Room Allocation Report', desc: 'Hotel room numbers, occupancy, extra beds, and guest phone numbers.', rows: 64, format: 'XLSX / PDF' },
    { title: 'WhatsApp Broadcast Delivery Report', desc: 'Sent, delivered, read, and response funnel statistics.', rows: 3, format: 'CSV' },
  ];

  return (
    <div className="space-y-6 select-none font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D97387]/20 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-[#391F38]">
              Pre-Built Summary Reports
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#2E6F54] text-[10px] font-extrabold uppercase border border-[#C7DFD4]">
              Ready for Export
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Export standardized spreadsheets for hotel management, transport contractors, and client families.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reports.map((rep, idx) => (
          <div key={idx} className="p-6 rounded-3xl bg-white border border-[#D97387]/20 shadow-luxury space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF2F0] border border-[#D97387]/30 flex items-center justify-center text-[#5E3D5C]">
                  <FileSpreadsheet className="w-5 h-5 text-[#D97387]" />
                </div>
                <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                  {rep.format}
                </span>
              </div>
              <h4 className="font-heading font-bold text-base text-[#391F38]">{rep.title}</h4>
              <p className="text-xs text-gray-600 leading-relaxed">{rep.desc}</p>
            </div>

            <div className="pt-3 border-t border-[#D97387]/15 flex items-center justify-between">
              <span className="text-xs text-gray-500 font-mono">{rep.rows} Records</span>
              <ShinyButton variant="rose" size="sm" icon={<Download className="w-3.5 h-3.5" />}>
                Export Report
              </ShinyButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
