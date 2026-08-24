'use client';

import React from 'react';
import { clsx } from 'clsx';
import { Sparkles } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-brand-gold-300/80 bg-brand-ivory-50/50',
        className
      )}
    >
      <div className="w-12 h-12 rounded-full bg-brand-gold-100 flex items-center justify-center text-brand-gold-700 mb-3 shadow-2xs">
        {icon || <Sparkles className="w-6 h-6" />}
      </div>
      <h4 className="text-base font-bold text-brand-burgundy-950 font-heading">
        {title}
      </h4>
      <p className="text-xs text-gray-500 max-w-sm mt-1 mb-4 leading-relaxed">
        {description}
      </p>
      {action}
    </div>
  );
}
