'use client';

import React, { useState } from 'react';
import { useAdminAuth } from '@/context/admin-auth-context';
import { ShinyButton } from '@/components/ui/shiny-button';
import { RoyalCrest } from '@/components/ui/royal-crest';
import { FloatingParticles } from '@/components/ui/floating-particles';
import { LanguageSelector } from '@/components/ui/language-selector';
import { ShieldCheck, Mail, Lock, Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const { login, isLoading } = useAdminAuth();
  const [email, setEmail] = useState('karan.sharma@shaadivibha.com');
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
    <div className="min-h-screen bg-gradient-to-br from-[#FAF6F6] via-[#F5ECEC] to-[#E6D8D8] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <FloatingParticles count={25} className="opacity-40" />

      {/* Top right language switcher */}
      <div className="absolute top-4 right-4 z-20">
        <LanguageSelector variant="pill" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Card */}
        <div className="bg-white/95 rounded-3xl border border-[#D97387]/30 shadow-2xl overflow-hidden backdrop-blur-xl">
          {/* Header Banner */}
          <div className="bg-regal-gradient px-8 py-8 text-center relative overflow-hidden border-b-2 border-[#D97387]/40">
            <div className="mb-3 flex justify-center">
              <RoyalCrest size="md" />
            </div>
            <h2 className="text-2xl font-black font-heading text-white tracking-wider">
              SHAADI VIBHA
            </h2>
            <p className="text-xs uppercase tracking-widest text-[#FAD3CE] font-extrabold mt-1 font-sans">
              Internal Ops & Staff Command
            </p>
          </div>

          {/* Form Content */}
          <div className="p-8 space-y-6">
            {error && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-1.5">
                  Staff Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="coordinator@shaadivibha.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#5E3D5C] focus:border-[#5E3D5C] font-sans bg-[#FFF9F8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-700 mb-1.5">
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#5E3D5C] focus:border-[#5E3D5C] bg-[#FFF9F8]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <ShinyButton
                  type="submit"
                  variant="purple"
                  size="lg"
                  disabled={isLoading}
                  className="w-full text-sm font-bold shadow-xl"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}
                >
                  {isLoading ? 'Authenticating...' : 'Enter Operations Command'}
                </ShinyButton>
              </div>
            </form>

            {/* Quick Fill Credentials */}
            <div className="pt-4 border-t border-[#D97387]/20">
              <div className="flex items-center gap-1.5 mb-2.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#D97387]" />
                <span>One-Click Demo Roles</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickFill('karan.sharma@shaadivibha.com')}
                  className="p-2.5 rounded-xl border border-[#D97387]/20 bg-[#FFF9F8] hover:bg-[#FCE5E2] text-left transition-colors cursor-pointer"
                >
                  <p className="font-bold text-[#391F38]">Lead Planner</p>
                  <p className="text-[10px] text-gray-500 truncate font-mono">karan.sharma</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('mehak.bhandari@shaadivibha.com')}
                  className="p-2.5 rounded-xl border border-[#D97387]/20 bg-[#FFF9F8] hover:bg-[#FCE5E2] text-left transition-colors cursor-pointer"
                >
                  <p className="font-bold text-[#391F38]">Hospitality Head</p>
                  <p className="text-[10px] text-gray-500 truncate font-mono">mehak.bhandari</p>
                </button>
              </div>
            </div>

            {/* Back link */}
            <div className="text-center pt-2">
              <Link href="/" className="text-xs font-bold text-[#D97387] hover:text-[#5E3D5C] transition-colors">
                ← Back to Root Wedding Platform
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
