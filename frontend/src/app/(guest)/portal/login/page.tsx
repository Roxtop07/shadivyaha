'use client';

import React, { useState, useEffect } from 'react';
import { useGuestAuth } from '@/context/guest-auth-context';
import { Button } from '@/components/ui/button';
import { Smartphone, ShieldCheck, ArrowRight, Sparkles, AlertCircle, RefreshCw, KeyRound } from 'lucide-react';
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
  const eventId = 'evt-001'; // Default active wedding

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

  const handleAutoFillOtp = (code: string) => {
    setOtp(code);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F6F0E4] to-[#ECE2D0] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Card Container */}
        <div className="bg-white rounded-3xl border border-brand-gold-300/80 shadow-2xl overflow-hidden">
          {/* Royal Header */}
          <div className="bg-regal-gradient px-6 py-7 text-center relative overflow-hidden text-white">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-brand-gold-400 flex items-center justify-center text-brand-gold-300 mx-auto mb-3 shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-brand-gold-300">
              {dict.portal.welcome}
            </p>
            <h2 className="text-xl font-bold font-heading text-white tracking-wide mt-1">
              Aarav & Ananya
            </h2>
            <p className="text-[11px] text-gray-200 mt-0.5">
              Rambagh Palace, Jaipur
            </p>
          </div>

          {/* Form Area */}
          <div className="p-6 space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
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
                      placeholder={dict.portal.phonePlaceholder}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  isLoading={isLoading}
                  className="w-full shadow-luxury-gold"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {dict.portal.sendOtp}
                </Button>

                {/* Quick test numbers */}
                <div className="pt-3 border-t border-gray-100 text-center">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1.5">
                    Demo Guest Profiles
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPhone('+91 98100 12345')}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-[11px] font-medium text-gray-700"
                    >
                      Rajesh Malhotra (4 Pax)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhone('+91 98200 98765')}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-[11px] font-medium text-gray-700"
                    >
                      Harsh Singhania (VIP)
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <h3 className="font-heading font-bold text-brand-burgundy-950 text-base">
                    {dict.portal.enterOtp}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {dict.portal.otpSentTo} <span className="font-bold text-gray-800">{maskedPhone}</span>
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-700 mb-1">
                    6-Digit Verification Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      required
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="• • • • • •"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-lg font-mono tracking-widest font-bold text-center focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600"
                    />
                  </div>
                </div>

                {/* Dev Code Quick Fill Pill */}
                {devCode && (
                  <div
                    onClick={() => handleAutoFillOtp(devCode)}
                    className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between cursor-pointer hover:bg-amber-100 transition-colors"
                  >
                    <span>{dict.portal.devCodeHint} <strong className="font-mono">{devCode}</strong></span>
                    <span className="text-[10px] font-bold bg-amber-200 px-1.5 py-0.5 rounded">Auto-fill</span>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="gold"
                  size="lg"
                  isLoading={isLoading}
                  className="w-full shadow-luxury-gold"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {dict.portal.verifyAndLogin}
                </Button>

                {/* Resend button */}
                <div className="flex items-center justify-between text-xs pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="text-gray-500 hover:text-gray-800"
                  >
                    Change Phone Number
                  </button>

                  {countdown > 0 ? (
                    <span className="text-gray-400">
                      {dict.portal.resendIn} {countdown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      className="text-brand-burgundy-700 font-bold hover:underline"
                    >
                      {dict.portal.resendCode}
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Back to admin switch */}
            <div className="text-center pt-2 border-t border-gray-100">
              <Link
                href="/admin/login"
                className="text-[11px] text-gray-500 hover:text-brand-burgundy-800 font-medium"
              >
                Wedding Company Staff Coordinator? Sign In Here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
