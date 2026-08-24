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

interface StatusPillProps {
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
  let badgeColor = 'bg-gray-100 text-gray-700 border-gray-200';
  let Icon: React.ReactNode = null;

  if (type === 'rsvp') {
    switch (status) {
      case RsvpStatus.ATTENDING:
        displayLabel = label || 'Attending';
        badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-300/80';
        Icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
        break;
      case RsvpStatus.NOT_ATTENDING:
        displayLabel = label || 'Declined';
        badgeColor = 'bg-rose-50 text-rose-800 border-rose-300/80';
        Icon = <XCircle className="w-3.5 h-3.5 text-rose-600" />;
        break;
      case RsvpStatus.TENTATIVE:
        displayLabel = label || 'Tentative';
        badgeColor = 'bg-amber-50 text-amber-800 border-amber-300/80';
        Icon = <Clock className="w-3.5 h-3.5 text-amber-600" />;
        break;
      case RsvpStatus.PENDING:
      default:
        displayLabel = label || 'Pending';
        badgeColor = 'bg-amber-50/80 text-amber-700 border-amber-200';
        Icon = <Clock className="w-3.5 h-3.5 text-amber-500" />;
        break;
    }
  } else if (type === 'pickup') {
    switch (status) {
      case PickupStatus.GUEST_MET:
        displayLabel = label || 'Arrived';
        badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-400';
        Icon = <UserCheck className="w-3.5 h-3.5 text-emerald-600" />;
        break;
      case PickupStatus.EN_ROUTE:
        displayLabel = label || 'In Progress';
        badgeColor = 'bg-blue-50 text-blue-800 border-blue-300';
        Icon = <Car className="w-3.5 h-3.5 text-blue-600 animate-pulse" />;
        break;
      case PickupStatus.ASSIGNED:
        displayLabel = label || 'Assigned';
        badgeColor = 'bg-purple-50 text-purple-800 border-purple-300';
        Icon = <Clock className="w-3.5 h-3.5 text-purple-600" />;
        break;
      case PickupStatus.NO_SHOW:
        displayLabel = label || 'Issue Flagged';
        badgeColor = 'bg-red-50 text-red-800 border-red-400';
        Icon = <AlertTriangle className="w-3.5 h-3.5 text-red-600" />;
        break;
      case PickupStatus.DROPPED:
        displayLabel = label || 'Dropped at Hotel';
        badgeColor = 'bg-teal-50 text-teal-800 border-teal-300';
        Icon = <Building className="w-3.5 h-3.5 text-teal-600" />;
        break;
      case PickupStatus.UNASSIGNED:
      default:
        displayLabel = label || 'Not Started';
        badgeColor = 'bg-gray-100 text-gray-700 border-gray-300';
        Icon = <Clock className="w-3.5 h-3.5 text-gray-500" />;
        break;
    }
  } else if (type === 'room') {
    switch (status) {
      case RoomAllocationStatus.ASSIGNED:
        displayLabel = label || 'Assigned';
        badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-300';
        Icon = <Building className="w-3.5 h-3.5 text-emerald-600" />;
        break;
      case RoomAllocationStatus.CHECKED_IN:
        displayLabel = label || 'Checked In';
        badgeColor = 'bg-blue-50 text-blue-800 border-blue-300';
        Icon = <UserCheck className="w-3.5 h-3.5 text-blue-600" />;
        break;
      case RoomAllocationStatus.HELD:
      default:
        displayLabel = label || 'Held / Unassigned';
        badgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
        Icon = <Clock className="w-3.5 h-3.5 text-amber-500" />;
        break;
    }
  } else if (type === 'vip') {
    displayLabel = label || 'VIP GUEST';
    badgeColor = 'bg-gradient-to-r from-amber-100 via-amber-50 to-amber-100 text-amber-900 border-amber-300 shadow-sm';
    Icon = <Sparkles className="w-3.5 h-3.5 text-amber-600" />;
  }

  const sizeClasses = size === 'sm' ? 'text-[11px] px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full border shadow-2xs',
        badgeColor,
        sizeClasses,
        className
      )}
    >
      {Icon}
      <span>{displayLabel}</span>
    </span>
  );
}
