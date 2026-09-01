'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

export function RoyalCrest({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizeClasses = {
    sm: 'w-10 h-10 p-1.5',
    md: 'w-14 h-14 p-2',
    lg: 'w-20 h-20 p-2.5',
    xl: 'w-28 h-28 p-3',
  };

  return (
    <div className={clsx('relative inline-flex items-center justify-center shrink-0', className)}>
      {/* Outer Glow Aura */}
      <div className="absolute -inset-1 bg-gradient-to-r from-[#D97387] via-[#FAD3CE] to-[#5E3D5C] rounded-2xl blur-xs opacity-75 animate-pulse" />

      {/* Royal Crest Medallion with Official Logo */}
      <motion.div
        whileHover={{ scale: 1.08 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={clsx(
          'relative rounded-2xl bg-white flex items-center justify-center shadow-luxury border-2 border-[#D97387]/40 select-none cursor-pointer overflow-hidden backdrop-blur-md',
          sizeClasses[size]
        )}
      >
        <img
          src="/images/logo_sharp.png"
          alt="Shaddi Vivah Royal Crest"
          className="w-full h-full object-contain drop-shadow-xs"
        />
      </motion.div>
    </div>
  );
}
