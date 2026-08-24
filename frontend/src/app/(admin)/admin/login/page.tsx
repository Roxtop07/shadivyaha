'use client';

import React, { useState } from 'react';
import { useAdminAuth } from '@/context/admin-auth-context';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Mail, Lock, Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const { login, isLoading } = useAdminAuth();
  const [email, setEmail] = useState('karan.sharma@shaddivivah.com');
  const [password, setPassword] = useState('coordinator123');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please check and try again.');
    }
  };

  const handleQuickFill = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('coordinator123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDFBF7] via-[#F4EFE6] to-[#E9DFCE] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl border border-brand-gold-300/80 shadow-2xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-regal-gradient px-8 py-8 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold-500/10 rounded-full blur-2xl" />
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-brand-gold-400/50 flex items-center justify-center text-brand-gold-300 mx-auto mb-3 shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black font-heading text-white tracking-wide">
              SHADDI VIVAH
            </h2>
            <p className="text-xs uppercase tracking-widest text-brand-gold-300 font-semibold mt-1">
              Internal Ops & Staff Portal
            </p>
          </div>

          {/* Form Content */}
          <div className="p-8 space-y-6">
            {error && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Staff Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="coordinator@shaddivivah.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600 focus:border-brand-burgundy-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-burgundy-600 focus:border-brand-burgundy-600"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full mt-2"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In to Dashboard
              </Button>
            </form>

            {/* Quick Demo Fill Buttons */}
            <div className="pt-4 border-t border-gray-100">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider text-center mb-2.5">
                Quick Demo Role Sign In
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill('karan.sharma@shaddivivah.com')}
                  className="p-2 rounded-lg border border-brand-gold-300/80 bg-brand-gold-50/50 hover:bg-brand-gold-100 text-left transition-colors text-xs font-medium text-brand-burgundy-950"
                >
                  <p className="font-bold text-[11px]">Karan (Lead)</p>
                  <p className="text-[10px] text-gray-500">Coordinator Scope</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('pooja.verma@shaddivivah.com')}
                  className="p-2 rounded-lg border border-brand-gold-300/80 bg-brand-gold-50/50 hover:bg-brand-gold-100 text-left transition-colors text-xs font-medium text-brand-burgundy-950"
                >
                  <p className="font-bold text-[11px]">Pooja (Ground)</p>
                  <p className="text-[10px] text-gray-500">Hospitality Desk</p>
                </button>
              </div>
            </div>

            {/* Switch to guest portal link */}
            <div className="text-center pt-2">
              <Link
                href="/portal/login"
                className="inline-flex items-center gap-1.5 text-xs text-brand-burgundy-700 hover:text-brand-burgundy-900 font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-gold-600" />
                <span>Switch to Guest WhatsApp OTP Portal</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
