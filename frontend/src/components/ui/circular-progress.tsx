'use client';

import React from 'react';
import { clsx } from 'clsx';
import { CountUp } from './count-up';

interface CircularProgressProps {
  value: number; // Current value
  max?: number; // Maximum value (default 100)
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: 'emerald' | 'gold' | 'burgundy' | 'rose' | 'amber' | 'slate';
  strokeWidth?: number;
  showValue?: boolean;
  valueFormat?: 'percent' | 'fraction' | 'raw';
  label?: string;
  sublabel?: string;
  className?: string;
}

export function CircularProgress({
  value,
  max = 100,
  size = 'md',
  color = 'gold',
  strokeWidth,
  showValue = true,
  valueFormat = 'percent',
  label,
  sublabel,
  className,
}: CircularProgressProps) {
  const percentage = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;

  const sizeConfig = {
    xs: { dim: 32, defaultStroke: 3.5, font: 'text-[9px] font-bold' },
    sm: { dim: 48, defaultStroke: 4.5, font: 'text-xs font-black' },
    md: { dim: 72, defaultStroke: 6, font: 'text-base font-black' },
    lg: { dim: 96, defaultStroke: 7.5, font: 'text-xl font-black' },
    xl: { dim: 128, defaultStroke: 9, font: 'text-2xl font-black' },
  };

  const { dim, defaultStroke, font } = sizeConfig[size];
  const actualStroke = strokeWidth || defaultStroke;
  const radius = (dim - actualStroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const colorStyles = {
    rose: { stroke: '#D97387', track: '#FCEBF0', text: 'text-[#4A2C49]', glow: 'rgba(217, 115, 135, 0.25)' },
    purple: { stroke: '#5E3D5C', track: '#F4EAF3', text: 'text-[#391F38]', glow: 'rgba(94, 61, 92, 0.25)' },
    burgundy: { stroke: '#5E3D5C', track: '#F4EAF3', text: 'text-[#391F38]', glow: 'rgba(94, 61, 92, 0.25)' },
    gold: { stroke: '#D97387', track: '#FFF2F0', text: 'text-[#4A2C49]', glow: 'rgba(217, 115, 135, 0.25)' },
    emerald: { stroke: '#2E6F54', track: '#EAF3EF', text: 'text-[#1C4D39]', glow: 'rgba(46, 111, 84, 0.2)' },
    amber: { stroke: '#D97387', track: '#FCEBF0', text: 'text-[#4A2C49]', glow: 'rgba(217, 115, 135, 0.2)' },
    slate: { stroke: '#7D7992', track: '#ECEBF1', text: 'text-[#534F64]', glow: 'rgba(125, 121, 146, 0.2)' },
  };

  const selectedColor = colorStyles[color];

  return (
    <div className={clsx('inline-flex flex-col items-center justify-center gap-1.5', className)}>
      <div className="relative inline-flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg
          width={dim}
          height={dim}
          viewBox={`0 0 ${dim} ${dim}`}
          className="transform -rotate-90"
        >
          {/* Background Track */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke={selectedColor.track}
            strokeWidth={actualStroke}
            fill="transparent"
          />
          {/* Animated Progress Arc */}
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            stroke={selectedColor.stroke}
            strokeWidth={actualStroke}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 400ms cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 4px ${selectedColor.glow})`,
            }}
          />
        </svg>

        {showValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
            <span className={clsx(font, selectedColor.text, 'font-heading leading-none')}>
              {valueFormat === 'percent' ? (
                <>
                  <CountUp value={Math.round(percentage)} duration={300} />%
                </>
              ) : valueFormat === 'fraction' ? (
                <span>
                  <CountUp value={value} duration={300} />
                  <span className="text-[10px] text-gray-400 font-sans font-normal">/{max}</span>
                </span>
              ) : (
                <CountUp value={value} duration={300} />
              )}
            </span>
          </div>
        )}
      </div>

      {(label || sublabel) && (
        <div className="text-center">
          {label && (
            <p className="text-xs font-bold text-gray-800 leading-tight">
              {label}
            </p>
          )}
          {sublabel && (
            <p className="text-[10px] text-gray-500 font-medium">
              {sublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
