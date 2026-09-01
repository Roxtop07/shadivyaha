'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'image' | 'crest' | 'badge' | 'full';
  showText?: boolean;
  className?: string;
  glow?: boolean;
}

export function BrandLogo({
  size = 'md',
  variant = 'image',
  showText = false,
  className,
  glow = false,
}: BrandLogoProps) {
  const sizeMap = {
    xs: { width: 36, height: 24, imgClass: 'h-6 w-auto' },
    sm: { width: 48, height: 32, imgClass: 'h-8 w-auto' },
    md: { width: 72, height: 48, imgClass: 'h-11 w-auto' },
    lg: { width: 110, height: 74, imgClass: 'h-16 w-auto' },
    xl: { width: 160, height: 108, imgClass: 'h-24 w-auto' },
    hero: { width: 220, height: 148, imgClass: 'h-32 w-auto' },
  };

  const crestSizes = {
    xs: 'w-8 h-8 p-1',
    sm: 'w-10 h-10 p-1.5',
    md: 'w-13 h-13 p-2',
    lg: 'w-18 h-18 p-2.5',
    xl: 'w-24 h-24 p-3',
    hero: 'w-32 h-32 p-4',
  };

  if (variant === 'crest') {
    return (
      <div className={clsx('relative inline-flex items-center justify-center', className)}>
        {glow && (
          <div className="absolute -inset-1 bg-gradient-to-r from-[#D97387] via-[#FAD3CE] to-[#5E3D5C] rounded-full blur-xs opacity-75 animate-pulse" />
        )}
        <motion.div
          whileHover={{ scale: 1.05, rotate: 3 }}
          transition={{ duration: 0.3 }}
          className={clsx(
            'relative rounded-2xl bg-white border border-[#D97387]/40 shadow-md flex items-center justify-center overflow-hidden',
            crestSizes[size]
          )}
        >
          <img
            src="/images/logo_sharp.png"
            alt="Shaddi Vivah Logo"
            className="w-full h-full object-contain"
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className={clsx('inline-flex items-center gap-2.5', className)}>
      <div className="relative flex items-center justify-center">
        {glow && (
          <div className="absolute -inset-1 bg-gradient-to-r from-[#D97387] via-[#FAD3CE] to-[#5E3D5C] rounded-2xl blur-xs opacity-60 animate-pulse" />
        )}
        <motion.div
          whileHover={{ scale: 1.04 }}
          transition={{ duration: 0.2 }}
          className="relative flex items-center justify-center"
        >
          <img
            src="/images/logo_sharp.png"
            alt="Shaddi Vivah Logo"
            className={clsx(sizeMap[size].imgClass, 'object-contain drop-shadow-xs')}
          />
        </motion.div>
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <span className="font-heading font-black text-lg text-[#391F38] leading-tight tracking-wide">
            Shaddi Vivah
          </span>
          <span className="text-[9px] uppercase font-bold tracking-widest text-[#D97387] font-sans">
            Wedding Planning Service
          </span>
        </div>
      )}
    </div>
  );
}
