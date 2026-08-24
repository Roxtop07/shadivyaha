'use client';

import React, { useState, useEffect } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { ShinyButton } from '@/components/ui/shiny-button';
import { RoyalCrest } from '@/components/ui/royal-crest';
import { FloatingParticles } from '@/components/ui/floating-particles';
import { LanguageSelector } from '@/components/ui/language-selector';
import { Smartphone, ShieldCheck, ArrowRight, Sparkles, AlertCircle, RefreshCw, KeyRound, Crown } from 'lucide-react';
import Link from 'next/link';

export default function GuestOtpLoginPage() {
  const { requestOtp, verifyOtp, dict, isLoading } = useGuestAuth();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('+91 98100 12345');
  const [otp, setOtp] = useState('');
  const [devCode, setDevCode] = useState<string | undefined>('482910');
  const [maskedPhone, setMaskedPhone] = useState('+91 98100 *****');
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState('');
  const eventId = 'evt-001';

  useEffect(() => {
    let timer: any;
    if (step === 'otp' && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await requestOtp(eventId, phone);
      setDevCode(res.devCode);
      setMaskedPhone(res.maskedPhone);
      setCountdown(res.resendAfter || 60);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please verify your phone number.');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await verifyOtp(eventId, phone, otp);
    } catch (err: any) {
      setError(err.message || dict.portal.invalidCode);
    }
  };

  const handleQuickGuest = (guestPhone: string) => {
    setPhone(guestPhone);
    setDevCode('482910');
    setMaskedPhone(guestPhone.slice(0, 8) + '*****');
    setStep('otp');
    setOtp('482910');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF7F2] via-[#F6EFE2] to-[#ECE2D0] flex items-center justify-center p-4 relative overflow-hidden bg-mandala-pattern">
      <FloatingParticles count={25} className="opacity-40" />

      {/* Top right language switcher */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageSelector variant="pill" />
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Card Container */}
        <div className="bg-white/95 rounded-3xl border border-brand-gold-400/60 shadow-2xl overflow-hidden backdrop-blur-xl">
          {/* Royal Header */}
          <div className="bg-regal-gradient px-6 py-7 text-center relative overflow-hidden text-white border-b-2 border-brand-gold-500/40">
            <div className="mb-2 flex justify-center">
              <RoyalCrest size="sm" />
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-300 font-sans">
              {dict.portal.welcome}
            </p>
            <h2 className="text-xl font-bold font-heading text-white tracking-wider mt-1">
              Aarav & Ananya
            </h2>
            <p className="text-[11px] text-gray-200 mt-0.5">
              Rambagh Palace, Jaipur
            </p>
          </div>

          {/* Form Area */}
          <div className="p-6 space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {step === 'phone' ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <h3 className="font-heading font-bold text-brand-burgundy-950 text-base">
                    {dict.portal.loginTitle}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {dict.portal.loginSubtitle}
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">
                    WhatsApp Phone Number
                  </label>
                  <div className="relative">
                    <Smartphone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+91 98100 12345"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold-500 focus:border-brand-gold-500"
                    />
                  </div>
                </div>

                <ShinyButton
                  type="submit"
                  variant="gold"
                  size="md"
                  disabled={isLoading}
                  className="w-full text-xs shadow-lg"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}
                >
                  {isLoading ? dict.common.loading : dict.portal.sendOtp}
                </ShinyButton>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <h3 className="font-heading font-bold text-brand-burgundy-950 text-base">
                    {dict.portal.enterOtp}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {dict.portal.otpSentTo} <span className="font-bold text-gray-800">{maskedPhone}</span>
                  </p>
                </div>

                {/* Dev Code Simulation Banner */}
                {devCode && (
                  <div className="p-3 rounded-xl bg-brand-gold-50 border border-brand-gold-300 text-brand-gold-950 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span>✨ WhatsApp Simulated OTP:</span>
                      <span className="font-mono text-sm tracking-widest text-brand-burgundy-900 bg-white px-2 py-0.5 rounded border border-brand-gold-300">
                        {devCode}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtp(devCode)}
                      className="text-[11px] font-bold text-brand-burgundy-700 hover:underline block"
                    >
                      Click here to auto-fill "{devCode}" ➔
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">
                    6-Digit OTP
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      placeholder="482910"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-gold-500 focus:border-brand-gold-500 text-center"
                    />
                  </div>
                </div>

                <ShinyButton
                  type="submit"
                  variant="gold"
                  size="md"
                  disabled={isLoading || otp.length < 6}
                  className="w-full text-xs shadow-lg"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}
                >
                  {isLoading ? dict.common.loading : dict.portal.verifyAndLogin}
                </ShinyButton>

                <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="hover:underline"
                  >
                    Change Phone
                  </button>
                  <span>
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                  </span>
                </div>
              </form>
            )}

            {/* One-Click Guest Profiles Demo */}
            <div className="pt-4 border-t border-brand-gold-200">
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-brand-gold-600" />
                <span>Instant Demo Guest Profiles</span>
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickGuest('+91 98100 12345')}
                  className="p-2 rounded-xl bg-brand-ivory-50 border border-brand-gold-200 hover:border-brand-gold-400 text-left transition-colors cursor-pointer"
                >
                  <p className="font-bold text-brand-burgundy-950 truncate">Rajesh Malhotra</p>
                  <p className="text-[10px] text-gray-500">4 Pax • Suite 304</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickGuest('+91 98222 45678')}
                  className="p-2 rounded-xl bg-brand-ivory-50 border border-brand-gold-200 hover:border-brand-gold-400 text-left transition-colors cursor-pointer"
                >
                  <p className="font-bold text-brand-burgundy-950 truncate">Col. Ajay Verma</p>
                  <p className="text-[10px] text-gray-500">2 Pax • Flight 6E</p>
                </button>
              </div>
            </div>

            {/* Back link */}
            <div className="text-center pt-2">
              <Link href="/" className="text-xs font-bold text-brand-gold-800 hover:text-brand-burgundy-900 transition-colors">
                ← Back to Root Wedding Platform
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
