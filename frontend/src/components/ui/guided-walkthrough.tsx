'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, CheckCircle2, Car, Users, MessageSquare, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { ShinyButton } from './shiny-button';

interface GuidedWalkthroughProps {
  onDismiss?: () => void;
}

export function GuidedWalkthrough({ onDismiss }: GuidedWalkthroughProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem('sv_walkthrough_dismissed');
      if (dismissed === 'true') {
        setIsVisible(false);
      }
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem('sv_walkthrough_dismissed', 'true');
    } catch (e) {}
    if (onDismiss) onDismiss();
  };

  const steps = [
    {
      icon: <Users className="w-5 h-5 text-brand-gold-600" />,
      title: 'Event Overview & Visual RSVP Progress',
      subtitle: 'See total invited guests, attendance percentage rings, and communication countdowns at a single glance without scanning dense spreadsheets.',
    },
    {
      icon: <Car className="w-5 h-5 text-brand-gold-600" />,
      title: 'Travel Ops Board & 7-Step Arrival SOP',
      subtitle: 'Track guest flight/train touchdown, driver car assignments, and tick off the 7-step checklist from runway to room key delivery in real time.',
    },
    {
      icon: <Users className="w-5 h-5 text-brand-gold-600" />,
      title: 'Guest Master & Flexible Excel Round-Trip',
      subtitle: 'Import existing family Excel spreadsheets with arbitrary headers. Map columns, assign VIP tags, and export back to Excel anytime.',
    },
    {
      icon: <MessageSquare className="w-5 h-5 text-brand-gold-600" />,
      title: 'Two-Way WhatsApp NLP Automation',
      subtitle: 'Dispatch 1-click personalized luxury invitations and room allocation alerts. When guests reply naturally on WhatsApp, your live dashboard updates automatically.',
    },
  ];

  if (!isVisible) return null;

  const currentStep = steps[step];

  return (
    <div className="mb-6 rounded-3xl bg-gradient-to-r from-brand-burgundy-950 via-[#4A0D1A] to-brand-burgundy-900 text-white p-5 sm:p-6 border border-brand-gold-400/50 shadow-2xl relative overflow-hidden backdrop-blur-xl">
      {/* Ambient gold glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-start justify-between gap-4 relative z-10">
        <div className="flex items-center gap-2 text-brand-gold-300 font-bold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-brand-gold-400 animate-pulse" />
          <span>Coordinator Quick-Start Guide ({step + 1} of {steps.length})</span>
        </div>
        <button
          onClick={handleDismiss}
          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors cursor-pointer"
          title="Dismiss Guide"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
          className="mt-3 grid grid-cols-1 md:grid-cols-12 gap-4 items-center relative z-10"
        >
          <div className="md:col-span-8 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand-gold-400/20 border border-brand-gold-400/40 flex items-center justify-center">
                {currentStep.icon}
              </div>
              <h4 className="font-heading font-bold text-base sm:text-lg text-white">
                {currentStep.title}
              </h4>
            </div>
            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-sans pl-10.5">
              {currentStep.subtitle}
            </p>
          </div>

          <div className="md:col-span-4 flex items-center justify-end gap-2.5 pt-2 md:pt-0">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-gray-200 transition-colors"
              >
                Previous
              </button>
            )}
            {step < steps.length - 1 ? (
              <ShinyButton
                variant="gold"
                size="sm"
                onClick={() => setStep(s => s + 1)}
                rightIcon={<ArrowRight className="w-3.5 h-3.5 ml-1" />}
              >
                Next Tip
              </ShinyButton>
            ) : (
              <ShinyButton
                variant="gold"
                size="sm"
                onClick={handleDismiss}
                rightIcon={<CheckCircle2 className="w-3.5 h-3.5 ml-1" />}
              >
                Got It, Let's Plan!
              </ShinyButton>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
