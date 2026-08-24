'use client';

import React, { useState } from 'react';
import { clsx } from 'clsx';
import { Check, Clock, User } from 'lucide-react';
import { format } from 'date-fns';

interface ChecklistItemProps {
  code: string;
  question: string;
  helperText?: string;
  isChecked: boolean;
  checkedAt?: string | null;
  checkedByStaffName?: string | null;
  onToggle: (checked: boolean) => Promise<void> | void;
  disabled?: boolean;
}

export function ChecklistItem({
  code,
  question,
  helperText,
  isChecked,
  checkedAt,
  checkedByStaffName,
  onToggle,
  disabled = false,
}: ChecklistItemProps) {
  const [localChecked, setLocalChecked] = useState(isChecked);
  const [isPending, setIsPending] = useState(false);

  // Sync state if prop changes externally
  React.useEffect(() => {
    setLocalChecked(isChecked);
  }, [isChecked]);

  const handleToggle = async () => {
    if (disabled || isPending) return;
    const nextVal = !localChecked;

    // Optimistic UI update
    setLocalChecked(nextVal);
    setIsPending(true);

    try {
      await onToggle(nextVal);
    } catch (e) {
      // Revert if failed
      setLocalChecked(!nextVal);
      console.error('SOP toggle failed', e);
    } finally {
      setIsPending(false);
    }
  };

  const formattedTime = checkedAt
    ? format(new Date(checkedAt), 'h:mm a')
    : null;

  return (
    <div
      onClick={handleToggle}
      className={clsx(
        'group flex items-start gap-3.5 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer select-none',
        localChecked
          ? 'bg-emerald-50/70 border-emerald-300/80 shadow-2xs'
          : 'bg-white hover:bg-brand-gold-50/40 border-gray-200/80 hover:border-brand-gold-300',
        disabled && 'opacity-60 pointer-events-none'
      )}
    >
      {/* Custom Checkbox Box */}
      <div
        className={clsx(
          'w-6 h-6 rounded-lg flex items-center justify-center border transition-all shrink-0 mt-0.5',
          localChecked
            ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
            : 'border-gray-300 bg-white group-hover:border-brand-gold-500'
        )}
      >
        {localChecked && <Check className="w-4 h-4 stroke-[3]" />}
      </div>

      <div className="flex-1 min-w-0">
        <p
          className={clsx(
            'text-sm font-medium leading-snug',
            localChecked ? 'text-emerald-950 line-through/20' : 'text-gray-900'
          )}
        >
          {question}
        </p>

        {helperText && !localChecked && (
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">{helperText}</p>
        )}

        {localChecked && (
          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-emerald-800 font-medium">
            {formattedTime && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-emerald-600" />
                {formattedTime}
              </span>
            )}
            {checkedByStaffName && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3 text-emerald-600" />
                {checkedByStaffName}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
