'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Crown } from 'lucide-react';

export function RoyalCrest({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-10 h-10 text-base',
    md: 'w-14 h-14 text-xl',
    lg: 'w-20 h-20 text-3xl',
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Outer Golden Glow Aura */}
      <div className="absolute -inset-1.5 bg-gradient-to-r from-[#CBA034] via-[#FDF3C7] to-[#84641A] rounded-full blur-xs opacity-75 animate-pulse" />

      {/* Royal Crest Medallion */}
      <motion.div
        whileHover={{ rotate: 360 }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
        className={`relative rounded-full bg-regal-gradient flex items-center justify-center text-brand-gold-300 font-serif font-black shadow-2xl border-2 border-brand-gold-400 select-none cursor-pointer ${sizeClasses[size]}`}
      >
        <span className="bg-gradient-to-b from-[#FFF5D0] via-[#DEB95D] to-[#96701B] bg-clip-text text-transparent drop-shadow-sm font-heading">
          SV
        </span>
      </motion.div>
    </div>
  );
}
