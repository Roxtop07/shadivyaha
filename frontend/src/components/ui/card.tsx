'use client';

import React from 'react';
import { clsx } from 'clsx';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'gold' | 'burgundy' | 'glass';
  hoverEffect?: boolean;
}

export function Card({
  className,
  variant = 'default',
  hoverEffect = false,
  children,
  ...props
}: CardProps) {
  const base = 'rounded-xl border transition-all duration-200';

  const variants = {
    default: 'bg-white border-brand-gold-200/50 shadow-xs',
    gold: 'bg-gradient-to-br from-brand-gold-50/80 via-white to-brand-gold-50/30 border-brand-gold-300 shadow-sm',
    burgundy: 'bg-regal-gradient text-white border-brand-burgundy-900 shadow-luxury',
    glass: 'glass-panel shadow-sm',
  };

  return (
    <div
      className={clsx(
        base,
        variants[variant],
        hoverEffect && 'hover:shadow-md hover:border-brand-gold-400/80 hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    label: string;
    positive?: boolean;
  };
  variant?: 'default' | 'gold' | 'burgundy' | 'emerald';
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  variant = 'default',
  className,
}: StatCardProps) {
  const getColors = () => {
    switch (variant) {
      case 'gold':
        return 'bg-gradient-to-br from-amber-500/10 via-white to-amber-500/5 border-amber-200 text-amber-900';
      case 'burgundy':
        return 'bg-gradient-to-br from-brand-burgundy-900 via-brand-burgundy-800 to-brand-burgundy-950 text-white border-brand-burgundy-700';
      case 'emerald':
        return 'bg-gradient-to-br from-emerald-500/10 via-white to-emerald-500/5 border-emerald-200 text-emerald-950';
      default:
        return 'bg-white border-gray-200/80 text-gray-900';
    }
  };

  return (
    <div
      className={clsx(
        'p-5 rounded-xl border shadow-xs flex flex-col justify-between relative overflow-hidden transition-all duration-200 hover:shadow-md',
        getColors(),
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className={clsx(
            'text-xs font-semibold uppercase tracking-wider',
            variant === 'burgundy' ? 'text-brand-gold-300' : 'text-gray-500'
          )}>
            {title}
          </p>
          <h4 className={clsx(
            'text-2xl lg:text-3xl font-bold mt-1 font-heading tracking-tight',
            variant === 'burgundy' ? 'text-white' : 'text-gray-900'
          )}>
            {value}
          </h4>
        </div>
        {icon && (
          <div
            className={clsx(
              'p-2.5 rounded-lg border',
              variant === 'burgundy'
                ? 'bg-white/10 text-brand-gold-300 border-white/10'
                : 'bg-brand-ivory-100 text-brand-burgundy-700 border-brand-gold-200'
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 pt-3 border-t border-gray-100/50 flex items-center justify-between text-xs">
          {subtitle && (
            <span className={variant === 'burgundy' ? 'text-gray-300' : 'text-gray-500'}>
              {subtitle}
            </span>
          )}
          {trend && (
            <span
              className={clsx(
                'font-medium px-2 py-0.5 rounded-full',
                trend.positive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              )}
            >
              {trend.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
