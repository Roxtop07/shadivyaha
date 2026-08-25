'use client';

import React from 'react';
import { clsx } from 'clsx';
import { CountUp } from './count-up';
import { Calendar, Plane, Car, Users, Sparkles } from 'lucide-react';

export interface DayVolume {
  dateStr: string; // e.g. '2026-08-22'
  dayName: string; // e.g. 'Thu'
  dateFormatted: string; // e.g. 'Oct 23'
  arrivalCount: number;
  departureCount: number;
  isPeak?: boolean;
}

interface DayHeatStripProps {
  days: DayVolume[];
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
  className?: string;
}

export function DayHeatStrip({
  days,
  selectedDate,
  onSelectDate,
  className,
}: DayHeatStripProps) {
  const maxArrivals = Math.max(...days.map(d => d.arrivalCount), 1);

  return (
    <div className={clsx('space-y-2.5', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold text-brand-burgundy-900 font-sans">
          <Calendar className="w-3.5 h-3.5 text-brand-gold-700" />
          <span>Daily Guest Arrival Distribution Timeline</span>
        </div>
        <span className="text-[10px] text-gray-500 font-medium">
          Click any day to filter operations
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {days.map((day) => {
          const heightPercent = Math.max((day.arrivalCount / maxArrivals) * 100, 15);
          const isSelected = selectedDate === day.dateStr;

          return (
            <div
              key={day.dateStr}
              onClick={() => onSelectDate && onSelectDate(day.dateStr)}
              className={clsx(
                'p-3 rounded-2xl border transition-all cursor-pointer select-none relative overflow-hidden flex flex-col justify-between',
                isSelected
                  ? 'bg-brand-burgundy-900 text-white border-brand-gold-400 shadow-md scale-[1.02]'
                  : day.isPeak
                  ? 'bg-brand-gold-50/80 border-brand-gold-400/80 hover:bg-brand-gold-100/90'
                  : 'bg-white/80 border-brand-gold-200/80 hover:bg-white'
              )}
            >
              {day.isPeak && !isSelected && (
                <span className="absolute top-2 right-2 text-[9px] font-bold bg-brand-gold-300/40 text-brand-gold-900 px-1.5 py-0.2 rounded-full border border-brand-gold-400/50">
                  Peak Day
                </span>
              )}

              <div>
                <div className="flex items-baseline justify-between">
                  <span className={clsx('text-xs font-bold font-sans', isSelected ? 'text-brand-gold-300' : 'text-brand-burgundy-950')}>
                    {day.dayName}, {day.dateFormatted}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className={clsx('text-xl font-black font-heading leading-none', isSelected ? 'text-white' : 'text-brand-burgundy-950')}>
                    <CountUp value={day.arrivalCount} duration={300} />
                  </span>
                  <span className={clsx('text-[10px] font-bold uppercase', isSelected ? 'text-brand-gold-300' : 'text-gray-500')}>
                    Arrivals
                  </span>
                </div>
              </div>

              {/* Visual Volume Bar */}
              <div className="mt-3 pt-2 border-t border-black/5 flex items-end gap-1.5 h-7">
                <div className="w-full bg-black/10 rounded-full h-2.5 overflow-hidden flex">
                  <div
                    style={{
                      width: `${heightPercent}%`,
                      backgroundColor: isSelected ? '#DEB95D' : day.isPeak ? '#CBA034' : '#165441',
                      transition: 'width 400ms ease-out',
                    }}
                    className="h-full rounded-full"
                  />
                </div>
                <span className={clsx('text-[10px] font-mono font-bold shrink-0', isSelected ? 'text-brand-gold-300' : 'text-gray-600')}>
                  {day.departureCount > 0 ? `${day.departureCount} dep` : '0 dep'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
