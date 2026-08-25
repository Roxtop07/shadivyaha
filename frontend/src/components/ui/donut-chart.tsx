'use client';

import React from 'react';
import { clsx } from 'clsx';
import { CountUp } from './count-up';

export interface DonutSegment {
  id: string;
  label: string;
  count: number;
  color: string;
  icon?: React.ReactNode;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centerMetric?: number | string;
  centerLabel?: string;
  className?: string;
  showLegend?: boolean;
}

export function DonutChart({
  segments,
  size = 140,
  thickness = 18,
  centerMetric,
  centerLabel,
  className,
  showLegend = true,
}: DonutChartProps) {
  const total = segments.reduce((sum, s) => sum + s.count, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;

  return (
    <div className={clsx('flex flex-col sm:flex-row items-center gap-6', className)}>
      {/* SVG Donut */}
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#EFE7D8"
            strokeWidth={thickness}
            fill="transparent"
          />
          {total > 0 &&
            segments.map((seg) => {
              const percent = (seg.count / total) * 100;
              const strokeDashoffset = circumference - (percent / 100) * circumference;
              const rotation = (cumulativePercent / 100) * 360;
              cumulativePercent += percent;

              return (
                <circle
                  key={seg.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={seg.color}
                  strokeWidth={thickness}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    transformOrigin: 'center',
                    transform: `rotate(${rotation}deg)`,
                    transition: 'all 500ms ease-out',
                  }}
                  className="hover:opacity-90 transition-opacity"
                />
              );
            })}
        </svg>

        {/* Center Metric Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
          <span className="text-xl font-black font-heading text-brand-burgundy-950 leading-none">
            {centerMetric !== undefined ? (
              typeof centerMetric === 'number' ? <CountUp value={centerMetric} duration={300} /> : centerMetric
            ) : (
              <CountUp value={total} duration={300} />
            )}
          </span>
          {centerLabel && (
            <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mt-0.5 font-sans">
              {centerLabel}
            </span>
          )}
        </div>
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 w-full">
          {segments.map((seg) => {
            const percent = total > 0 ? Math.round((seg.count / total) * 100) : 0;
            return (
              <div
                key={seg.id}
                className="p-2 rounded-xl bg-white/70 border border-brand-gold-200/80 flex items-center justify-between text-xs hover:bg-white transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="font-semibold text-gray-700 font-sans">{seg.label}</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-gray-900 font-heading">
                    <CountUp value={seg.count} duration={300} />
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">({percent}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
