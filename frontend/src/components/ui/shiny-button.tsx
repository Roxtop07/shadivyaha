'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx } from 'clsx';

interface ShinyButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  variant?: 'gold' | 'burgundy' | 'outline' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function ShinyButton({
  children,
  variant = 'gold',
  size = 'md',
  className,
  icon,
  rightIcon,
  ...props
}: ShinyButtonProps) {
  const sizeStyles = {
    sm: 'px-3.5 py-1.5 text-xs gap-1.5 rounded-xl',
    md: 'px-5 py-2.5 text-sm gap-2 rounded-2xl font-bold',
    lg: 'px-7 py-3.5 text-base gap-2.5 rounded-2xl font-black',
  };

  const variantStyles = {
    gold: 'bg-gradient-to-r from-[#CBA034] via-[#F3DE91] to-[#CBA034] text-brand-burgundy-950 shadow-lg shadow-brand-gold-500/25 border border-brand-gold-300 font-bold',
    burgundy: 'bg-gradient-to-r from-brand-burgundy-900 via-brand-burgundy-800 to-[#4E0E1B] text-brand-gold-200 shadow-lg shadow-brand-burgundy-900/30 border border-brand-gold-500/30 font-bold',
    outline: 'bg-white/80 hover:bg-brand-gold-50/60 text-brand-burgundy-950 border-2 border-brand-gold-300 shadow-sm font-bold',
    glass: 'bg-white/20 backdrop-blur-md text-white border border-white/30 hover:bg-white/30 font-bold shadow-md',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={clsx(
        'relative inline-flex items-center justify-center overflow-hidden transition-all duration-300 cursor-pointer group select-none',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {/* Animated Light Sweep / Sheen from Uiverse */}
      <span className="absolute top-0 left-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 -translate-x-[150%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-out pointer-events-none" />

      {icon && <span className="shrink-0">{icon}</span>}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      {rightIcon && <span className="shrink-0 group-hover:translate-x-0.5 transition-transform">{rightIcon}</span>}
    </motion.button>
  );
}
