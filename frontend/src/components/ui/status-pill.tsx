'use client';

import React from 'react';
import { clsx } from 'clsx';
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Car,
  UserCheck,
  Building,
  Sparkles,
} from 'lucide-react';
import { PickupStatus, RoomAllocationStatus, RsvpStatus } from '@/lib/api/types';

export interface StatusPillProps {
  type: 'rsvp' | 'pickup' | 'room' | 'vip' | 'custom';
  status?: string;
  label?: string;
  className?: string;
  size?: 'sm' | 'md';
}

export function StatusPill({
  type,
  status,
  label,
  className,
  size = 'md',
}: StatusPillProps) {
  let displayLabel = label || status || '';
  let badgeColor = 'bg-brand-ivory-100 text-gray-700 border-brand-gold-200';
  let Icon: React.ReactNode = null;

  if (type === 'rsvp') {
    switch (status) {
      case RsvpStatus.ATTENDING:
        displayLabel = label || 'Confirmed Coming';
        badgeColor = 'bg-brand-sage-50 text-brand-sage-800 border-brand-sage-300';
        Icon = <CheckCircle2 className="w-3.5 h-3.5 text-brand-sage-600" />;
        break;
      case RsvpStatus.DECLINED:
      case RsvpStatus.NOT_ATTENDING:
        displayLabel = label || 'Cannot Attend';
        badgeColor = 'bg-brand-rose-50 text-brand-rose-800 border-brand-rose-300';
        Icon = <XCircle className="w-3.5 h-3.5 text-brand-rose-600" />;
        break;
      case RsvpStatus.TENTATIVE:
        displayLabel = label || 'Reviewing Dates';
        badgeColor = 'bg-brand-gold-100 text-brand-gold-900 border-brand-gold-300';
        Icon = <Clock className="w-3.5 h-3.5 text-brand-gold-700" />;
        break;
      case RsvpStatus.PENDING:
      default:
        displayLabel = label || 'Awaiting Reply';
        badgeColor = 'bg-brand-terracotta-50 text-brand-terracotta-800 border-brand-terracotta-300';
        Icon = <Clock className="w-3.5 h-3.5 text-brand-terracotta-600" />;
        break;
    }
  } else if (type === 'pickup') {
    switch (status) {
      case PickupStatus.GUEST_MET:
        displayLabel = label || 'Guest Met & Received';
        badgeColor = 'bg-brand-sage-50 text-brand-sage-800 border-brand-sage-300';
        Icon = <UserCheck className="w-3.5 h-3.5 text-brand-sage-600" />;
        break;
      case PickupStatus.EN_ROUTE:
        displayLabel = label || 'On The Way to Palace';
        badgeColor = 'bg-sky-50 text-sky-800 border-sky-300';
        Icon = <Car className="w-3.5 h-3.5 text-sky-600" />;
        break;
      case PickupStatus.ASSIGNED:
        displayLabel = label || 'Chauffeur Assigned';
        badgeColor = 'bg-brand-gold-100 text-brand-gold-900 border-brand-gold-300';
        Icon = <Clock className="w-3.5 h-3.5 text-brand-gold-700" />;
        break;
      case PickupStatus.NO_SHOW:
        displayLabel = label || 'Flight / Train Delayed';
        badgeColor = 'bg-brand-rose-50 text-brand-rose-800 border-brand-rose-300';
        Icon = <AlertTriangle className="w-3.5 h-3.5 text-brand-rose-600" />;
        break;
      case PickupStatus.DROPPED:
        displayLabel = label || 'Arrived at Palace';
        badgeColor = 'bg-brand-sage-50 text-brand-sage-800 border-brand-sage-300';
        Icon = <Building className="w-3.5 h-3.5 text-brand-sage-600" />;
        break;
      case PickupStatus.UNASSIGNED:
      default:
        displayLabel = label || 'Pickup Not Started';
        badgeColor = 'bg-brand-ivory-100 text-gray-600 border-brand-gold-200';
        Icon = <Clock className="w-3.5 h-3.5 text-gray-500" />;
        break;
    }
  } else if (type === 'room') {
    switch (status) {
      case RoomAllocationStatus.ASSIGNED:
      case RoomAllocationStatus.CHECKED_IN:
        displayLabel = label || 'Suite Assigned';
        badgeColor = 'bg-brand-sage-50 text-brand-sage-800 border-brand-sage-300';
        Icon = <Building className="w-3.5 h-3.5 text-brand-sage-600" />;
        break;
      case RoomAllocationStatus.HELD:
        displayLabel = label || 'Suite Reserved';
        badgeColor = 'bg-brand-gold-100 text-brand-gold-900 border-brand-gold-300';
        Icon = <Clock className="w-3.5 h-3.5 text-brand-gold-700" />;
        break;
      default:
        displayLabel = label || 'Pending Room Allocation';
        badgeColor = 'bg-brand-terracotta-50 text-brand-terracotta-800 border-brand-terracotta-300';
        Icon = <Clock className="w-3.5 h-3.5 text-brand-terracotta-600" />;
        break;
    }
  } else if (type === 'vip') {
    displayLabel = label || 'VIP Family Guest';
    badgeColor = 'bg-brand-gold-100 text-brand-maroon-900 border-brand-gold-400 font-extrabold';
    Icon = <Sparkles className="w-3.5 h-3.5 text-brand-gold-700" />;
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center font-bold rounded-full border shadow-2xs select-none transition-colors font-sans',
        badgeColor,
        sizeClasses[size],
        className
      )}
    >
      {Icon}
      <span>{displayLabel}</span>
    </span>
  );
}
