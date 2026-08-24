'use client';

import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Calendar, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export function WeddingCountdown() {
  // Target: Oct 24, 2026 10:00 AM IST
  const targetDate = new Date('2026-10-24T10:00:00+05:30').getTime();

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#CBA034', '#7F182C', '#DEB95D', '#165441'],
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-6 px-6 py-3 rounded-3xl bg-white/80 border border-brand-gold-400/60 shadow-xl backdrop-blur-md cursor-pointer group hover:border-brand-gold-500 transition-all"
      onClick={triggerConfetti}
      title="Click to celebrate!"
    >
      <div className="flex items-center gap-2 text-brand-burgundy-900 font-bold text-xs uppercase tracking-wider">
        <Heart className="w-4 h-4 text-brand-burgundy-700 fill-brand-burgundy-700 animate-pulse" />
        <span className="hidden sm:inline">The Big Day Countdown:</span>
      </div>

      <div className="flex items-center gap-2 text-center">
        <div className="flex flex-col items-center">
          <span className="font-heading font-black text-base sm:text-lg text-brand-burgundy-950 leading-none">
            {timeLeft.days}
          </span>
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Days</span>
        </div>
        <span className="text-brand-gold-500 font-bold">:</span>

        <div className="flex flex-col items-center">
          <span className="font-heading font-black text-base sm:text-lg text-brand-burgundy-950 leading-none">
            {String(timeLeft.hours).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Hours</span>
        </div>
        <span className="text-brand-gold-500 font-bold">:</span>

        <div className="flex flex-col items-center">
          <span className="font-heading font-black text-base sm:text-lg text-brand-burgundy-950 leading-none">
            {String(timeLeft.minutes).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Mins</span>
        </div>
        <span className="text-brand-gold-500 font-bold">:</span>

        <div className="flex flex-col items-center">
          <span className="font-heading font-black text-base sm:text-lg text-brand-gold-700 leading-none font-mono">
            {String(timeLeft.seconds).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Secs</span>
        </div>
      </div>

      <span className="text-[10px] text-brand-gold-700 bg-brand-gold-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1 group-hover:scale-105 transition-transform">
        <Sparkles className="w-3 h-3 text-brand-gold-600 animate-spin" style={{ animationDuration: '4s' }} />
        Jaipur, India
      </span>
    </motion.div>
  );
}
