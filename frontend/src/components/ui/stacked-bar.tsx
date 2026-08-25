'use client';

import React from 'react';
import { clsx } from 'clsx';
import { CountUp } from './count-up';

export interface StackedSegment {
  id: string;
  label: string;
  count: number;
  color: string; // CSS color string or hex
  bgClass?: string; // Tailwind class
  description?: string;
}

interface StackedBarProps {
  segments: StackedSegment[];
  total?: number;
  height?: 'sm' | 'md' | 'lg';
  showLegend?: boolean;
  className?: string;
  label?: string;
  sublabel?: string;
}

export function StackedBar({
  segments,
  total: providedTotal,
  height = 'md',
  showLegend = true,
  className,
  label,
  sublabel,
}: StackedBarProps) {
  const calculatedTotal = segments.reduce((sum, s) => sum + s.count, 0);
  const total = providedTotal !== undefined ? providedTotal : calculatedTotal;

  const heightClasses = {
    sm: 'h-2.5 rounded-md',
    md: 'h-4 rounded-xl',
    lg: 'h-6 rounded-2xl',
  };

  return (
    <div className={clsx('space-y-3', className)}>
      {(label || sublabel) && (
        <div className="flex items-baseline justify-between">
          <div>
            {label && <h4 className="text-xs font-bold text-gray-900 font-sans">{label}</h4>}
            {sublabel && <p className="text-[11px] text-gray-500">{sublabel}</p>}
          </div>
          <span className="text-xs font-bold text-gray-700">
            Total: <CountUp value={total} duration={300} />
          </span>
        </div>
      )}

      {/* Proportional Stacked Bar Container */}
      <div
        className={clsx(
          'w-full bg-[#EFE7D8] overflow-hidden flex shadow-inner border border-brand-gold-300/40 p-0.5',
          heightClasses[height]
        )}
      >
        {total === 0 ? (
          <div className="w-full h-full bg-gray-200 rounded-sm" />
        ) : (
          segments.map((seg, idx) => {
            const percent = total > 0 ? (seg.count / total) * 100 : 0;
            if (percent === 0) return null;

            return (
              <div
                key={seg.id}
                style={{
                  width: `${percent}%`,
                  backgroundColor: seg.color,
                  transition: 'width 400ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className={clsx(
                  'h-full relative group cursor-pointer transition-all hover:opacity-90',
                  idx === 0 && 'rounded-l-sm',
                  idx === segments.length - 1 && 'rounded-r-sm'
                )}
                title={`${seg.label}: ${seg.count} (${Math.round(percent)}%)`}
              />
            );
          })
        )}
      </div>

      {/* Visual Legend with Plain-Language Numbers */}
      {showLegend && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {segments.map((seg) => {
            const percent = total > 0 ? Math.round((seg.count / total) * 100) : 0;
            return (
              <div
                key={seg.id}
                className="p-2 rounded-xl bg-white/70 border border-brand-gold-200/80 space-y-0.5 hover:bg-white transition-all shadow-2xs"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-[11px] font-bold text-gray-700 truncate font-sans">
                    {seg.label}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="text-sm font-black font-heading text-gray-900 leading-none">
                    <CountUp value={seg.count} duration={300} />
                  </span>
                  <span className="text-[10px] text-gray-500 font-semibold">
                    {percent}%
                  </span>
                </div>
                {seg.description && (
                  <p className="text-[9px] text-gray-400 leading-tight truncate">
                    {seg.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
