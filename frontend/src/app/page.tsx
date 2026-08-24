'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Smartphone,
  Users,
  Car,
  CheckSquare,
  Hotel,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Zap,
  Bot,
  Plane,
  Upload,
  Calendar,
  Key,
  Gift,
  CheckCircle2,
  Lock,
  PhoneCall,
  ExternalLink,
  ChevronRight,
  Layers,
  HeartHandshake,
  Star,
  MapPin,
  Clock,
  Flame,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageSelector } from '@/components/ui/language-selector';
import { clsx } from 'clsx';

export default function RootLandingPage() {
  const [activeTab, setActiveTab] = useState<'admin' | 'portal'>('admin');
  const [simulatedRsvp, setSimulatedRsvp] = useState<string | null>(null);

  const sopSteps = [
    { num: 1, title: 'Flight / Train Landed', desc: 'Real-time terminal gate tracking & delay monitoring' },
    { num: 2, title: 'Airport Meet & Greet', desc: 'Hospitality coordinator stationed with name placard' },
    { num: 3, title: 'Luggage Loaded', desc: 'Baggage tags cross-checked with vehicle manifest' },
    { num: 4, title: 'Chauffeur En Route', desc: 'Automated WhatsApp driver details dispatched to guest' },
    { num: 5, title: 'Hotel Reception Arrival', desc: 'Bell desk alerted 15 minutes prior to vehicle arrival' },
    { num: 6, title: 'Key Card Handover', desc: 'Pre-allocated room key delivered with welcome drink' },
    { num: 7, title: 'Hamper & Itinerary in Room', desc: 'Personalized wedding itinerary & gift basket verified' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F9F5EC] to-[#EFE7D8] text-[#1E252B] flex flex-col justify-between selection:bg-brand-burgundy-100 selection:text-brand-burgundy-900">
      {/* Top Banner Announcement */}
      <div className="bg-regal-gradient text-brand-gold-200 text-xs py-2 px-4 text-center font-medium border-b border-brand-gold-500/30 flex items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 bg-brand-gold-500/20 text-brand-gold-300 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-brand-gold-400/40">
          ✨ Live Platform
        </span>
        <span>The Royal Jaipur Celebration — Aarav & Ananya (Oct 24–26, 2026)</span>
        <span className="hidden sm:inline text-brand-gold-400/60">•</span>
        <Link href="/admin/guests" className="hidden sm:inline underline font-semibold hover:text-white transition-colors">
          Open Coordinator Command ➔
        </Link>
      </div>

      {/* Navigation Header */}
      <header className="px-6 py-4 border-b border-brand-gold-300/40 bg-white/80 backdrop-blur-md sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-regal-gradient flex items-center justify-center text-brand-gold-300 font-serif font-black text-2xl shadow-md border border-brand-gold-500/40 group-hover:scale-105 transition-transform">
              SV
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black font-heading text-brand-burgundy-950 tracking-wide">
                  SHADDI VIVAH
                </h1>
                <span className="px-1.5 py-0.5 rounded bg-brand-gold-100 text-brand-gold-900 text-[10px] font-extrabold uppercase border border-brand-gold-300">
                  v1.0
                </span>
              </div>
              <p className="text-[10px] text-brand-gold-800 tracking-widest uppercase font-bold">
                Luxury Wedding Operations & Guest Logistics
              </p>
            </div>
          </Link>

          {/* Center Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-bold text-gray-700 tracking-wide uppercase">
            <a href="#dual-portals" className="hover:text-brand-burgundy-800 transition-colors">Dual Portals</a>
            <a href="#workflow-sop" className="hover:text-brand-burgundy-800 transition-colors">7-Step Travel SOP</a>
            <a href="#whatsapp-automation" className="hover:text-brand-burgundy-800 transition-colors">WhatsApp 2-Way Bot</a>
            <a href="#security" className="hover:text-brand-burgundy-800 transition-colors">Privacy Isolation</a>
          </nav>

          {/* Action CTAs & Language Selector */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSelector variant="button" />

            <Link href="/admin/login">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex border-brand-burgundy-300 text-brand-burgundy-900">
                Staff Login
              </Button>
            </Link>
            <Link href="/portal/login">
              <Button variant="gold" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                Guest Portal OTP
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1">
        <section className="relative px-6 pt-16 pb-20 overflow-hidden">
          {/* Background Ambient Glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-brand-gold-200/30 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-6xl mx-auto text-center">
            {/* Superbadge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-gold-100/90 border border-brand-gold-400 text-brand-burgundy-950 text-xs font-bold uppercase tracking-wider mb-6 shadow-2xs">
              <Sparkles className="w-4 h-4 text-brand-gold-600 animate-pulse" />
              <span>Built for High-Stakes Indian Destination Weddings</span>
            </div>

            {/* Headline */}
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black font-heading text-brand-burgundy-950 tracking-tight leading-[1.15] max-w-4xl mx-auto">
              Flawless Wedding Logistics & Royal Guest Hospitality
            </h2>

            {/* Subheadline */}
            <p className="text-base sm:text-lg text-gray-700 mt-5 mb-8 max-w-2xl mx-auto leading-relaxed font-normal">
              Two distinct, security-bounded portals: a real-time operational command center for coordinators and a 30-second WhatsApp OTP mobile portal for attending guests.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link href="/admin/guests" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto px-8 shadow-luxury text-sm">
                  <span>Enter Coordinator Dashboard</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/portal/home" className="w-full sm:w-auto">
                <Button variant="gold" size="lg" className="w-full sm:w-auto px-8 shadow-luxury-gold text-sm">
                  <span>Open Guest Mobile Portal</span>
                  <Smartphone className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Operational Metric Badges */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <div className="p-4 rounded-2xl bg-white/90 border border-brand-gold-200 shadow-xs text-center backdrop-blur-xs">
                <div className="text-2xl lg:text-3xl font-black font-heading text-brand-burgundy-950">400+</div>
                <div className="text-[11px] text-gray-600 font-semibold uppercase tracking-wider mt-0.5">Guests Managed</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/90 border border-brand-gold-200 shadow-xs text-center backdrop-blur-xs">
                <div className="text-2xl lg:text-3xl font-black font-heading text-emerald-800">99.4%</div>
                <div className="text-[11px] text-gray-600 font-semibold uppercase tracking-wider mt-0.5">RSVP Response Rate</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/90 border border-brand-gold-200 shadow-xs text-center backdrop-blur-xs">
                <div className="text-2xl lg:text-3xl font-black font-heading text-brand-gold-700">7-Step</div>
                <div className="text-[11px] text-gray-600 font-semibold uppercase tracking-wider mt-0.5">Live Travel SOP Ticking</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/90 border border-brand-gold-200 shadow-xs text-center backdrop-blur-xs">
                <div className="text-2xl lg:text-3xl font-black font-heading text-brand-burgundy-900">&lt; 30s</div>
                <div className="text-[11px] text-gray-600 font-semibold uppercase tracking-wider mt-0.5">WhatsApp OTP Login</div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Dual-Portal Showcase Section */}
        <section id="dual-portals" className="px-6 py-16 bg-white/60 border-y border-brand-gold-200/80">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-gold-800 bg-brand-gold-100 px-3 py-1 rounded-full mb-3">
                <Layers className="w-3.5 h-3.5" />
                <span>Architecture & Scope Isolation</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-black font-heading text-brand-burgundy-950">
                Two Portals. Hard Isolation. Zero Vendor Leakage.
              </h3>
              <p className="text-sm text-gray-600 mt-2">
                Designed specifically for Indian luxury weddings where internal ops require deep spreadsheet control while guests experience pure frictionless elegance.
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="flex justify-center mb-8">
              <div className="p-1.5 rounded-2xl bg-brand-ivory-100 border border-brand-gold-300/80 flex items-center gap-2 shadow-inner">
                <button
                  onClick={() => setActiveTab('admin')}
                  className={clsx(
                    'flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs transition-all',
                    activeTab === 'admin'
                      ? 'bg-regal-gradient text-white shadow-md'
                      : 'text-gray-700 hover:text-brand-burgundy-900'
                  )}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin & Coordinator Command</span>
                </button>

                <button
                  onClick={() => setActiveTab('portal')}
                  className={clsx(
                    'flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs transition-all',
                    activeTab === 'portal'
                      ? 'bg-gold-gradient text-brand-burgundy-950 shadow-md font-extrabold'
                      : 'text-gray-700 hover:text-brand-burgundy-900'
                  )}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Mobile Guest Experience</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Admin Command Showcase */}
            {activeTab === 'admin' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 rounded-2xl bg-white border border-brand-gold-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Users className="w-5 h-5 text-brand-burgundy-700" />
                      <h4>Guest Master & Excel Round-Trip</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Upload family spreadsheets with arbitrary column headers. Auto column mapping, date parsing, VIP tagging, and full export.
                    </p>
                    <Link href="/admin/guests" className="inline-flex items-center gap-1 text-xs font-bold text-brand-burgundy-700 hover:underline pt-1">
                      Open Guest Master ➔
                    </Link>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-brand-gold-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Car className="w-5 h-5 text-brand-burgundy-700" />
                      <h4>Travel Ops Board & 7-Step SOP</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Flight and train arrival tracker, driver vehicle assignment, and optimistic 7-step checklist ticking for every arrival party.
                    </p>
                    <Link href="/admin/travel" className="inline-flex items-center gap-1 text-xs font-bold text-brand-burgundy-700 hover:underline pt-1">
                      Open Travel Ops Board ➔
                    </Link>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-brand-gold-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Hotel className="w-5 h-5 text-brand-burgundy-700" />
                      <h4>Hotel Room Allocation Matrix</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Venue room inventory grid, unassigned party tracker, floor tags, and instant dropdown/drag allocations.
                    </p>
                    <Link href="/admin/rooms" className="inline-flex items-center gap-1 text-xs font-bold text-brand-burgundy-700 hover:underline pt-1">
                      Open Room Allocations ➔
                    </Link>
                  </div>
                </div>

                {/* Simulated Admin Preview Card */}
                <div className="lg:col-span-7 bg-brand-burgundy-950 p-6 rounded-3xl border-2 border-brand-gold-400/40 text-white shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-rose-500" />
                      <span className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-xs font-mono text-gray-300 ml-2">shaddivivah.app/admin/guests</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-brand-gold-300 bg-brand-gold-500/20 px-2 py-0.5 rounded border border-brand-gold-400/40">
                      Live Operations
                    </span>
                  </div>

                  {/* Mock Table Header */}
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-heading text-brand-gold-300">Live Guest Logistics Manifest</span>
                      <span className="text-[11px] text-gray-400">Total: 400 Pax | 185 Attending</span>
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 rounded-lg bg-white/10 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-white block">Col. Ajay & Neena Verma</span>
                          <span className="text-[11px] text-brand-gold-300">Flight 6E-2134 (11:30 AM) • VIP</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                            Attending (2)
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-gold-500/20 text-brand-gold-300 border border-brand-gold-400/40">
                            Room 204
                          </span>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-white/10 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-white block">Rajesh & Sunita Malhotra</span>
                          <span className="text-[11px] text-brand-gold-300">Train Shatabdi (02:00 PM) • 4 Pax</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                            Attending (4)
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-gold-500/20 text-brand-gold-300 border border-brand-gold-400/40">
                            Room 301
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-gray-400">7-Step Checklist: 100% SOP Compliant</span>
                    <Link href="/admin/guests">
                      <Button variant="gold" size="sm">
                        Launch Full Admin Suite ➔
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Guest Portal Showcase */}
            {activeTab === 'portal' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 rounded-2xl bg-white border border-brand-gold-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Calendar className="w-5 h-5 text-brand-gold-700" />
                      <h4>Ceremony Itinerary & Dress Codes</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Mehendi, Sangeet, Haldi, Varmala, and Reception schedule with traditional royal color themes and venues.
                    </p>
                    <Link href="/portal/home" className="inline-flex items-center gap-1 text-xs font-bold text-brand-gold-700 hover:underline pt-1">
                      View Guest Home ➔
                    </Link>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-brand-gold-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Car className="w-5 h-5 text-brand-gold-700" />
                      <h4>Self-Service Travel Arrival Form</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Guests input flight/train number and arrival time with instant auto-save and airport pickup confirmation.
                    </p>
                    <Link href="/portal/travel" className="inline-flex items-center gap-1 text-xs font-bold text-brand-gold-700 hover:underline pt-1">
                      View Travel Form ➔
                    </Link>
                  </div>

                  <div className="p-5 rounded-2xl bg-white border border-brand-gold-200 shadow-sm space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Users className="w-5 h-5 text-brand-gold-700" />
                      <h4>Per-Function RSVP & Headcount</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Toggle attendance for individual ceremonies and specify adult/elder/child counts and dietary preferences.
                    </p>
                    <Link href="/portal/rsvp" className="inline-flex items-center gap-1 text-xs font-bold text-brand-gold-700 hover:underline pt-1">
                      View RSVP Screen ➔
                    </Link>
                  </div>
                </div>

                {/* Simulated Mobile Mockup */}
                <div className="lg:col-span-7 flex justify-center">
                  <div className="w-[320px] rounded-[40px] bg-brand-burgundy-950 p-3 shadow-2xl border-4 border-brand-gold-400">
                    <div className="bg-[#FDFBF7] rounded-[32px] p-5 space-y-4 text-[#1E252B] overflow-hidden">
                      {/* Mobile Header */}
                      <div className="text-center pt-2">
                        <span className="text-[10px] uppercase font-bold text-brand-gold-700 tracking-widest">
                          Welcome to the Wedding of
                        </span>
                        <h4 className="text-lg font-black font-heading text-brand-burgundy-950">
                          Aarav & Ananya
                        </h4>
                        <span className="text-[11px] text-gray-500">Oct 24–26, 2026 • Jaipur</span>
                      </div>

                      {/* Mock Ceremony Card */}
                      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-brand-burgundy-900 to-brand-burgundy-950 text-white space-y-1.5 shadow-md">
                        <span className="text-[10px] uppercase font-bold text-brand-gold-300">Next Ceremony</span>
                        <h5 className="font-heading font-bold text-sm">Royal Sangeet & Musical Night</h5>
                        <div className="text-[11px] text-gray-300 flex items-center justify-between pt-1">
                          <span>7:00 PM • Grand Ballroom</span>
                          <span className="text-brand-gold-300 font-semibold">Dress: Indo-Western</span>
                        </div>
                      </div>

                      {/* Mock Assigned Room */}
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-emerald-950 block">Room 204 (Taj Jai Mahal)</span>
                          <span className="text-[10px] text-emerald-700">Check-in: Oct 24, 12:00 PM</span>
                        </div>
                        <Key className="w-4 h-4 text-emerald-600" />
                      </div>

                      <Link href="/portal/home" className="block w-full">
                        <Button variant="primary" size="sm" className="w-full text-xs">
                          Enter Mobile Portal ➔
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 7-Step Travel SOP Workflow Section */}
        <section id="workflow-sop" className="px-6 py-16 max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-burgundy-800 bg-brand-burgundy-50 px-3 py-1 rounded-full mb-3">
              <CheckSquare className="w-3.5 h-3.5 text-brand-burgundy-600" />
              <span>Standard Operating Procedure</span>
            </div>
            <h3 className="text-3xl md:text-4xl font-black font-heading text-brand-burgundy-950">
              The 7-Step Guest Arrival SOP
            </h3>
            <p className="text-sm text-gray-600 mt-2">
              Every guest party is tracked from touchdown to room delivery with zero coordinator guesswork.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sopSteps.map((step, idx) => (
              <div
                key={step.num}
                className={clsx(
                  'p-5 rounded-2xl bg-white border transition-all hover:shadow-md relative',
                  idx === 0 ? 'border-brand-burgundy-400 bg-brand-burgundy-50/30' : 'border-brand-gold-200'
                )}
              >
                <div className="w-8 h-8 rounded-xl bg-brand-burgundy-900 text-brand-gold-300 font-heading font-black text-sm flex items-center justify-center mb-3 shadow-xs">
                  {step.num}
                </div>
                <h4 className="font-heading font-bold text-sm text-brand-burgundy-950 mb-1">
                  {step.title}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}

            {/* Final Outcome Card */}
            <div className="p-5 rounded-2xl bg-regal-gradient text-white border border-brand-gold-400/40 flex flex-col justify-between shadow-luxury">
              <div>
                <div className="w-8 h-8 rounded-xl bg-brand-gold-400/20 text-brand-gold-300 font-black text-sm flex items-center justify-center mb-3">
                  ✓
                </div>
                <h4 className="font-heading font-bold text-sm text-brand-gold-300 mb-1">
                  Zero Hospitality Delays
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  All 7 checklist stages update in real time with optimistic UI feedback.
                </p>
              </div>
              <Link href="/admin/travel" className="text-xs font-bold text-brand-gold-200 hover:text-white underline mt-3">
                Inspect Live Travel Board ➔
              </Link>
            </div>
          </div>
        </section>

        {/* WhatsApp Automation & 2-Way Bot Section */}
        <section id="whatsapp-automation" className="px-6 py-16 bg-gradient-to-br from-brand-burgundy-950 via-[#3B0A13] to-brand-burgundy-900 text-white">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <Bot className="w-3.5 h-3.5" />
                <span>Live Meta Cloud API & Inbound Webhooks</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-black font-heading text-white leading-tight">
                Two-Way WhatsApp Automation & Instant RSVP NLP Bot
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Send 1-click personalized luxury invitations, room key notifications, and chauffeur alerts. When guests reply with natural text like <em>"YES, 4 of us are attending!"</em> or <em>"HAAN"</em>, our bot automatically updates the database in real-time.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3 text-xs text-gray-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">✓</div>
                  <span>Bulk automated RSVP reminder dispatch with delivery tracking</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">✓</div>
                  <span>Direct 1-click coordinator WhatsApp Web launcher (<code>https://wa.me/</code>)</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">✓</div>
                  <span>Automated room allocation SMS/WhatsApp alerts with digital key info</span>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-4">
                <Link href="/admin/notifications">
                  <Button variant="gold" size="md">
                    Open WhatsApp Delivery Log ➔
                  </Button>
                </Link>
              </div>
            </div>

            {/* Interactive WhatsApp Simulation Widget */}
            <div className="lg:col-span-6 p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-400" />
                  <span className="font-heading font-bold text-sm text-white">Live WhatsApp Bot Simulator</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>

              {/* Chat Bubble Simulation */}
              <div className="space-y-3 text-xs">
                {/* Outbound Invitation */}
                <div className="p-3.5 rounded-2xl rounded-tl-xs bg-white/15 text-gray-100 max-w-sm">
                  <span className="font-bold text-brand-gold-300 block mb-0.5">Shaddi Vivah Bot</span>
                  Namaste Rajesh Malhotra ji! Kindly confirm your attendance for Aarav & Ananya's wedding celebrations: <span className="underline text-brand-gold-200">shaddivivah.app/portal/home</span>
                </div>

                {/* Inbound Guest Reply */}
                <div className="p-3.5 rounded-2xl rounded-tr-xs bg-emerald-800/80 text-white max-w-sm ml-auto text-right">
                  <span className="font-bold text-emerald-200 block mb-0.5">Guest Reply</span>
                  {simulatedRsvp || 'Namaste! YES, all 4 of us will attend all functions.'}
                </div>

                {/* Auto Response */}
                <div className="p-3.5 rounded-2xl rounded-tl-xs bg-white/15 text-gray-100 max-w-sm">
                  <span className="font-bold text-brand-gold-300 block mb-0.5">Automated Confirmation</span>
                  ✨ Thank you Rajesh ji! Your attendance has been confirmed for 4 guests. Your itinerary is ready on your portal.
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex gap-2">
                <button
                  onClick={() => setSimulatedRsvp('YES, 4 of us are attending!')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-emerald-600/60 hover:bg-emerald-600 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Simulate "YES (4 Pax)"
                </button>
                <button
                  onClick={() => setSimulatedRsvp('NO, unfortunately we cannot attend.')}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-600/60 hover:bg-rose-600 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Simulate "NO (Decline)"
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Zero-Leakage Privacy Section */}
        <section id="security" className="px-6 py-16 max-w-6xl mx-auto">
          <div className="p-8 rounded-3xl bg-white border border-brand-gold-300/80 shadow-luxury grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Strict Security Contract</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black font-heading text-brand-burgundy-950">
                Zero Vendor & Zero Pricing Exposure in Guest Portals
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Guest endpoints are isolated at the database, query, and serialization layers. No vendor contracts, staff contact notes, internal pricing, or cost budgets can ever be queried or exposed to guest tokens.
              </p>
            </div>

            <div className="md:col-span-4 p-5 rounded-2xl bg-brand-ivory-100 border border-brand-gold-300 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-brand-burgundy-900">
                <Lock className="w-4 h-4 text-brand-burgundy-700" />
                <span>Hard Isolation Invariants</span>
              </div>
              <ul className="space-y-1.5 text-gray-700">
                <li>• No vendor queries in guest router</li>
                <li>• Separate guest JWT session scopes</li>
                <li>• Ephemeral 30s WhatsApp OTPs</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Quick Route Launcher Grid */}
        <section className="px-6 py-16 bg-brand-ivory-100/80 border-t border-brand-gold-200">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <h3 className="text-2xl md:text-3xl font-black font-heading text-brand-burgundy-950">
                Explore All 16 Platform Modules
              </h3>
              <p className="text-xs text-gray-600 mt-1">
                Direct access to every screen across Admin and Guest Portal environments.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Link href="/admin/guests" className="p-4 rounded-2xl bg-white border border-brand-gold-200 hover:border-brand-burgundy-600 transition-all group">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Guest Master Table</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Excel import/export, column mapping, VIP tags, headcount breakdowns.</p>
              </Link>

              <Link href="/admin/rsvp" className="p-4 rounded-2xl bg-white border border-brand-gold-200 hover:border-brand-burgundy-600 transition-all group">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-heading text-brand-burgundy-950 text-sm">RSVP Dashboard</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Attendance confirmation rate, ceremony breakdown, bulk auto-remind.</p>
              </Link>

              <Link href="/admin/travel" className="p-4 rounded-2xl bg-white border border-brand-gold-200 hover:border-brand-burgundy-600 transition-all group">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Travel Ops Board</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-gray-500 mt-1">7-step SOP checklist, flight & train live tracking, driver allocation.</p>
              </Link>

              <Link href="/admin/rooms" className="p-4 rounded-2xl bg-white border border-brand-gold-200 hover:border-brand-burgundy-600 transition-all group">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Room Allocation Matrix</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Hotel room grid, unassigned party tracker, occupancy count.</p>
              </Link>

              <Link href="/admin/notifications" className="p-4 rounded-2xl bg-white border border-brand-gold-200 hover:border-brand-burgundy-600 transition-all group">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-heading text-brand-burgundy-950 text-sm">WhatsApp Delivery Log</span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-gray-500 mt-1">Real-time status feed, 2-way NLP bot tester, direct WhatsApp chat.</p>
              </Link>

              <Link href="/portal/home" className="p-4 rounded-2xl bg-brand-gold-50/70 border border-brand-gold-300 hover:border-brand-gold-500 transition-all group">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Guest Mobile Portal</span>
                  <ArrowRight className="w-4 h-4 text-brand-gold-700 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-gray-600 mt-1">Ceremony cards, dress codes, travel arrival form, digital room key.</p>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Luxury Royal Footer */}
      <footer className="px-6 py-10 bg-brand-burgundy-950 text-white border-t border-brand-gold-500/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gold-gradient text-brand-burgundy-950 flex items-center justify-center font-serif font-black text-xl">
              SV
            </div>
            <div>
              <span className="font-bold font-heading text-base tracking-wide text-brand-gold-300">
                SHADDI VIVAH
              </span>
              <p className="text-[11px] text-gray-400">
                The Operating System for Luxury Indian Wedding Logistics
              </p>
            </div>
          </div>

          <div className="text-xs text-gray-400 text-center md:text-right">
            <p>© 2026 Shaddi Vivah. Designed for ultra-high-stakes destination celebrations.</p>
            <p className="text-[11px] text-brand-gold-400 mt-0.5">Jaipur • Udaipur • Goa • Dubai • Thailand</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
