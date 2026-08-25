'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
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
  Check,
  Crown,
  Flower2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ShinyButton } from '@/components/ui/shiny-button';
import { SpotlightCard } from '@/components/ui/spotlight-card';
import { FloatingParticles } from '@/components/ui/floating-particles';
import { WeddingCountdown } from '@/components/ui/wedding-countdown';
import { RoyalCrest } from '@/components/ui/royal-crest';
import { RoyalRitualShowcase } from '@/components/ui/royal-ritual-showcase';
import { LanguageSelector } from '@/components/ui/language-selector';
import { useI18n } from '@/context/i18n-context';
import { clsx } from 'clsx';

export default function RootLandingPage() {
  const { dict, language } = useI18n();
  const [activeTab, setActiveTab] = useState<'admin' | 'portal'>('admin');
  const [simulatedRsvp, setSimulatedRsvp] = useState<string | null>(null);

  const sop = dict.landing?.sop || {
    badge: "Standard Operating Procedure",
    title: "The 7-Step Guest Arrival SOP",
    subtitle: "Every guest party is tracked from touchdown to room delivery with zero coordinator guesswork.",
    step1: { title: "Flight / Train Landed", desc: "Real-time terminal gate tracking & delay monitoring" },
    step2: { title: "Airport Meet & Greet", desc: "Hospitality coordinator stationed with name placard" },
    step3: { title: "Luggage Loaded", desc: "Baggage tags cross-checked with vehicle manifest" },
    step4: { title: "Chauffeur En Route", desc: "Automated WhatsApp driver details dispatched to guest" },
    step5: { title: "Hotel Reception Arrival", desc: "Bell desk alerted 15 minutes prior to vehicle arrival" },
    step6: { title: "Key Card Handover", desc: "Pre-allocated room key delivered with welcome drink" },
    step7: { title: "Hamper & Itinerary in Room", desc: "Personalized wedding itinerary & gift basket verified" },
    zeroDelays: "Zero Hospitality Delays",
    zeroDelaysDesc: "All 7 checklist stages update in real time with optimistic UI feedback.",
    inspectTravel: "Inspect Live Travel Board ➔"
  };

  const sopSteps = [
    { num: 1, ...sop.step1 },
    { num: 2, ...sop.step2 },
    { num: 3, ...sop.step3 },
    { num: 4, ...sop.step4 },
    { num: 5, ...sop.step5 },
    { num: 6, ...sop.step6 },
    { num: 7, ...sop.step7 },
  ];

  const landing = dict.landing || {
    announcement: "The Royal Jaipur Celebration — Aarav & Ananya (Oct 24–26, 2026)",
    openCommand: "Open Coordinator Command ➔",
    tagline: "Luxury Wedding Operations & Guest Logistics",
    nav: {
      portals: "Dual Portals",
      sop: "7-Step Travel SOP",
      whatsapp: "WhatsApp 2-Way Bot",
      security: "Privacy Isolation"
    },
    staffLogin: "Staff Login",
    guestLogin: "Guest Portal OTP",
    superbadge: "Built for High-Stakes Indian Destination Weddings",
    heroTitle: "Flawless Wedding Logistics & Royal Guest Hospitality",
    heroSubtitle: "Two distinct, security-bounded portals: a real-time operational command center for coordinators and a 30-second WhatsApp OTP mobile portal for attending guests.",
    enterCoordinator: "Enter Coordinator Dashboard",
    openGuest: "Open Guest Mobile Portal",
    stats: {
      guests: "Guests Managed",
      rsvpRate: "RSVP Response Rate",
      sopSteps: "Live Travel SOP Ticking",
      otpSpeed: "WhatsApp OTP Login"
    },
    architecture: {
      badge: "Architecture & Scope Isolation",
      title: "Two Portals. Hard Isolation. Zero Vendor Leakage.",
      subtitle: "Designed specifically for Indian luxury weddings where internal ops require deep spreadsheet control while guests experience pure frictionless elegance.",
      adminTab: "Admin & Coordinator Command",
      guestTab: "Mobile Guest Experience",
      guestMasterTitle: "Guest Master & Excel Round-Trip",
      guestMasterDesc: "Upload family spreadsheets with arbitrary column headers. Auto column mapping, date parsing, VIP tagging, and full export.",
      openGuestMaster: "Open Guest Master ➔",
      travelBoardTitle: "Travel Ops Board & 7-Step SOP",
      travelBoardDesc: "Flight and train arrival tracker, driver vehicle assignment, and optimistic 7-step checklist ticking for every arrival party.",
      openTravelBoard: "Open Travel Ops Board ➔",
      roomAllocTitle: "Hotel Room Allocation Matrix",
      roomAllocDesc: "Venue room inventory grid, unassigned party tracker, floor tags, and instant dropdown/drag allocations.",
      openRooms: "Open Room Allocations ➔",
      launchAdminSuite: "Launch Full Admin Suite ➔"
    },
    whatsapp: {
      badge: "Live Meta Cloud API & Inbound Webhooks",
      title: "Two-Way WhatsApp Automation & Instant RSVP NLP Bot",
      desc: "Send 1-click personalized luxury invitations, room key notifications, and chauffeur alerts. When guests reply naturally, our bot updates the live database automatically.",
      feat1: "Bulk automated RSVP reminder dispatch with delivery tracking",
      feat2: "Direct 1-click coordinator WhatsApp Web launcher (https://wa.me/)",
      feat3: "Automated room allocation SMS/WhatsApp alerts with digital key info",
      openLog: "Open WhatsApp Delivery Log ➔",
      simTitle: "Live WhatsApp Bot Simulator",
      botMsg1: "Namaste Rajesh Malhotra ji! Kindly confirm your attendance for Aarav & Ananya's wedding celebrations: shaddivivah.app/portal/home",
      guestReply: "Namaste! YES, all 4 of us will attend all functions.",
      botMsg2: "✨ Thank you Rajesh ji! Your attendance has been confirmed for 4 guests. Your itinerary is ready on your portal.",
      simYes: 'Simulate "YES (4 Pax)"',
      simNo: 'Simulate "NO (Decline)"'
    },
    security: {
      badge: "Strict Security Contract",
      title: "Zero Vendor & Zero Pricing Exposure in Guest Portals",
      desc: "Guest endpoints are isolated at the database, query, and serialization layers. No vendor contracts, staff contact notes, internal pricing, or cost budgets can ever be queried or exposed to guest tokens."
    },
    modules: {
      title: "Explore All 16 Platform Modules",
      subtitle: "Direct access to every screen across Admin and Guest Portal environments."
    },
    footer: {
      tagline: "The Operating System for Luxury Indian Wedding Logistics",
      copyright: "© 2026 Shaddi Vivah. Designed for ultra-high-stakes destination celebrations.",
      cities: "Jaipur • Udaipur • Goa • Dubai • Thailand"
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF7F2] via-[#F6EFE2] to-[#EAE0CD] text-[#1E252B] flex flex-col justify-between selection:bg-brand-burgundy-100 selection:text-brand-burgundy-900 relative overflow-hidden bg-mandala-pattern">
      {/* Floating Canvas Royal Golden Dust & Sparkles */}
      <FloatingParticles count={35} className="opacity-45" />

      {/* Top Banner Announcement with Ambient Shimmer */}
      <div className="bg-regal-gradient text-brand-gold-200 text-xs py-2.5 px-4 text-center font-medium border-b border-brand-gold-500/40 flex items-center justify-center gap-2 relative z-30 shadow-md">
        <span className="inline-flex items-center gap-1 bg-brand-gold-500/25 text-brand-gold-300 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border border-brand-gold-400/50 animate-pulse shadow-xs">
          <Crown className="w-3 h-3 text-brand-gold-300" />
          Live Palace Suite
        </span>
        <span className="font-sans font-bold text-white tracking-wide">{landing.announcement}</span>
        <span className="hidden sm:inline text-brand-gold-400/60">•</span>
        <Link href="/admin/guests" className="hidden sm:inline underline font-bold text-brand-gold-300 hover:text-white transition-colors">
          {landing.openCommand}
        </Link>
      </div>

      {/* Navigation Header with Frosted Glassmorphism & Gold Trim */}
      <header className="px-6 py-4 border-b border-brand-gold-300/60 bg-white/85 backdrop-blur-2xl sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Royal Crest Monogram & Brand Logo */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <RoyalCrest size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black font-heading text-brand-burgundy-950 tracking-wider">
                  SHAADI VIBHA
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-brand-gold-100 to-brand-gold-200 text-brand-burgundy-950 text-[10px] font-extrabold uppercase border border-brand-gold-400 shadow-2xs">
                  LUXURY OPS
                </span>
              </div>
              <p className="text-[10px] text-brand-gold-800 tracking-widest uppercase font-extrabold font-sans">
                {landing.tagline}
              </p>
            </div>
          </Link>

          {/* Center Links with Subtle Underline Transitions */}
          <nav className="hidden md:flex items-center space-x-7 text-xs font-bold text-gray-700">
            <a href="#portals" className="hover:text-brand-burgundy-900 transition-colors">
              {landing.nav.portals}
            </a>
            <a href="#sop" className="hover:text-brand-burgundy-900 transition-colors">
              {landing.nav.sop}
            </a>
            <a href="#whatsapp" className="hover:text-brand-burgundy-900 transition-colors">
              {landing.nav.whatsapp}
            </a>
            <a href="#security" className="hover:text-brand-burgundy-900 transition-colors">
              {landing.nav.security}
            </a>
          </nav>

          {/* Action CTAs & Multilingual Selector */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSelector variant="button" />

            <Link href="/admin/login">
              <ShinyButton variant="outline" size="sm" className="hidden sm:inline-flex border-brand-burgundy-300 text-brand-burgundy-900 shadow-xs">
                {landing.staffLogin}
              </ShinyButton>
            </Link>
            <Link href="/portal/login">
              <ShinyButton variant="gold" size="sm" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                {landing.guestLogin}
              </ShinyButton>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 relative z-10">
        <section className="relative px-6 pt-10 pb-20 overflow-hidden">
          {/* Subtle AI-Generated Background Artwork */}
          <div className="absolute inset-0 -z-20 opacity-25 mix-blend-multiply pointer-events-none">
            <img
              src="/images/hero_bg.jpg"
              alt="Palace Wedding"
              className="w-full h-full object-cover object-center filter blur-[1px]"
            />
          </div>

          {/* Ambient Royal Palace Glows */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-gradient-to-tr from-brand-gold-300/35 via-brand-burgundy-300/25 to-brand-gold-100/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow" />

          <div className="max-w-6xl mx-auto text-center">
            {/* Live Palace Wedding Countdown Ticker */}
            <div className="mb-8 flex justify-center">
              <WeddingCountdown />
            </div>

            {/* Superbadge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-brand-gold-100/95 border border-brand-gold-400 text-brand-burgundy-950 text-xs font-extrabold uppercase tracking-wider mb-6 shadow-md backdrop-blur-xs"
            >
              <Crown className="w-4 h-4 text-brand-gold-700 animate-bounce" />
              <span>{landing.superbadge}</span>
            </motion.div>

            {/* Headline with Gold Typography Sheen */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-7xl font-black font-heading text-brand-burgundy-950 tracking-tight leading-[1.12] max-w-4xl mx-auto"
            >
              {landing.heroTitle}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg lg:text-xl text-gray-700 mt-6 mb-10 max-w-2xl mx-auto leading-relaxed font-normal"
            >
              {landing.heroSubtitle}
            </motion.p>

            {/* Hero CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
            >
              <Link href="/admin/guests" className="w-full sm:w-auto">
                <ShinyButton
                  variant="burgundy"
                  size="lg"
                  className="w-full sm:w-auto px-9 shadow-2xl text-base"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-2" />}
                >
                  {landing.enterCoordinator}
                </ShinyButton>
              </Link>

              <Link href="/portal/home" className="w-full sm:w-auto">
                <ShinyButton
                  variant="gold"
                  size="lg"
                  className="w-full sm:w-auto px-9 shadow-2xl text-base"
                  rightIcon={<Smartphone className="w-4 h-4 ml-2" />}
                >
                  {landing.openGuest}
                </ShinyButton>
              </Link>
            </motion.div>

            {/* Stats Bar in Interactive Spotlight Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <SpotlightCard className="p-5 rounded-3xl text-center border-brand-gold-300 shadow-md">
                <div className="text-3xl lg:text-4xl font-black font-heading text-brand-burgundy-950">400+</div>
                <div className="text-[11px] text-gray-600 font-bold uppercase tracking-wider mt-1">
                  {landing.stats.guests}
                </div>
              </SpotlightCard>
              <SpotlightCard className="p-5 rounded-3xl text-center border-brand-gold-300 shadow-md">
                <div className="text-3xl lg:text-4xl font-black font-heading text-emerald-800">99.4%</div>
                <div className="text-[11px] text-gray-600 font-bold uppercase tracking-wider mt-1">
                  {landing.stats.rsvpRate}
                </div>
              </SpotlightCard>
              <SpotlightCard className="p-5 rounded-3xl text-center border-brand-gold-300 shadow-md">
                <div className="text-3xl lg:text-4xl font-black font-heading text-brand-gold-700">7-Step</div>
                <div className="text-[11px] text-gray-600 font-bold uppercase tracking-wider mt-1">
                  {landing.stats.sopSteps}
                </div>
              </SpotlightCard>
              <SpotlightCard className="p-5 rounded-3xl text-center border-brand-gold-300 shadow-md">
                <div className="text-3xl lg:text-4xl font-black font-heading text-brand-burgundy-900">&lt; 30s</div>
                <div className="text-[11px] text-gray-600 font-bold uppercase tracking-wider mt-1">
                  {landing.stats.otpSpeed}
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Dual Portals Deep Dive Section */}
        <section id="dual-portals" className="px-6 py-16 bg-white/75 border-y border-brand-gold-300/80 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-gold-900 bg-brand-gold-100 px-4 py-1.5 rounded-full mb-3 shadow-xs border border-brand-gold-300">
                <Layers className="w-3.5 h-3.5 text-brand-gold-700" />
                <span>{landing.architecture.badge}</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-black font-heading text-brand-burgundy-950">
                {landing.architecture.title}
              </h3>
              <p className="text-sm text-gray-600 mt-2 font-normal">
                {landing.architecture.subtitle}
              </p>
            </div>

            {/* Animated Tab Switcher */}
            <div className="flex justify-center mb-8">
              <div className="p-1.5 rounded-2xl bg-brand-ivory-100 border border-brand-gold-300 flex items-center gap-2 shadow-inner">
                <button
                  type="button"
                  onClick={() => setActiveTab('admin')}
                  className={clsx(
                    'flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer select-none',
                    activeTab === 'admin'
                      ? 'bg-regal-gradient text-white shadow-md'
                      : 'text-gray-700 hover:text-brand-burgundy-900'
                  )}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{landing.architecture.adminTab}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('portal')}
                  className={clsx(
                    'flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer select-none',
                    activeTab === 'portal'
                      ? 'bg-regal-gradient text-white shadow-md'
                      : 'text-gray-700 hover:text-brand-burgundy-900'
                  )}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>{landing.architecture.guestTab}</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Admin Command */}
            {activeTab === 'admin' && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-5 space-y-4">
                  <SpotlightCard className="p-5 space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Users className="w-5 h-5 text-brand-burgundy-700" />
                      <h4>{landing.architecture.guestMasterTitle}</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {landing.architecture.guestMasterDesc}
                    </p>
                    <Link href="/admin/guests" className="inline-flex items-center gap-1 text-xs font-bold text-brand-burgundy-700 hover:underline pt-1">
                      {landing.architecture.openGuestMaster}
                    </Link>
                  </SpotlightCard>

                  <SpotlightCard className="p-5 space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Car className="w-5 h-5 text-brand-burgundy-700" />
                      <h4>{landing.architecture.travelBoardTitle}</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {landing.architecture.travelBoardDesc}
                    </p>
                    <Link href="/admin/travel" className="inline-flex items-center gap-1 text-xs font-bold text-brand-burgundy-700 hover:underline pt-1">
                      {landing.architecture.openTravelBoard}
                    </Link>
                  </SpotlightCard>

                  <SpotlightCard className="p-5 space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Hotel className="w-5 h-5 text-brand-burgundy-700" />
                      <h4>{landing.architecture.roomAllocTitle}</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {landing.architecture.roomAllocDesc}
                    </p>
                    <Link href="/admin/rooms" className="inline-flex items-center gap-1 text-xs font-bold text-brand-burgundy-700 hover:underline pt-1">
                      {landing.architecture.openRooms}
                    </Link>
                  </SpotlightCard>
                </div>

                <div className="lg:col-span-7 bg-brand-burgundy-950 p-6 rounded-3xl border-2 border-brand-gold-400/50 text-white shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-rose-500" />
                      <span className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-xs font-mono text-gray-300 ml-2">shaddivivah.app/admin/guests</span>
                    </div>
                    <span className="text-[10px] uppercase font-bold text-brand-gold-300 bg-brand-gold-500/20 px-2.5 py-0.5 rounded border border-brand-gold-400/40">
                      Live Operations
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-heading text-brand-gold-300">Live Guest Logistics Manifest</span>
                      <span className="text-[11px] text-gray-400">Total: 400 Pax | 185 Attending</span>
                    </div>

                    <div className="space-y-2">
                      <div className="p-3 rounded-xl bg-white/10 flex items-center justify-between text-xs hover:bg-white/15 transition-colors">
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

                      <div className="p-3 rounded-xl bg-white/10 flex items-center justify-between text-xs hover:bg-white/15 transition-colors">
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
                      <ShinyButton variant="gold" size="sm">
                        {landing.architecture.launchAdminSuite}
                      </ShinyButton>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Tab 2: Guest Portal */}
            {activeTab === 'portal' && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-5 space-y-4">
                  <SpotlightCard className="p-5 space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Zap className="w-5 h-5 text-brand-gold-600" />
                      <h4>30-Second WhatsApp OTP Login</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      No passwords or app downloads. Guests enter their phone number and receive instant 6-digit WhatsApp access.
                    </p>
                    <Link href="/portal/login" className="inline-flex items-center gap-1 text-xs font-bold text-brand-gold-800 hover:underline pt-1">
                      Try Guest Login ➔
                    </Link>
                  </SpotlightCard>

                  <SpotlightCard className="p-5 space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Calendar className="w-5 h-5 text-brand-gold-600" />
                      <h4>Personalized Ritual Itinerary & Dress Codes</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Mehendi, Sangeet, Haldi, Varmala with maps, timings, calling times, and color palettes.
                    </p>
                  </SpotlightCard>

                  <SpotlightCard className="p-5 space-y-2">
                    <div className="flex items-center gap-2.5 text-brand-burgundy-900 font-bold font-heading text-base">
                      <Key className="w-5 h-5 text-brand-gold-600" />
                      <h4>Digital Room Key & Document Upload</h4>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Guests see their room number, hotel property, and can upload Aadhaar/Passport for zero-wait check-ins.
                    </p>
                  </SpotlightCard>
                </div>

                <div className="lg:col-span-7 flex justify-center">
                  {/* Phone Mockup Frame */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="w-[320px] bg-brand-dark-950 p-4 rounded-[40px] shadow-2xl border-4 border-brand-gold-400"
                  >
                    <div className="w-24 h-4 bg-black rounded-full mx-auto mb-3" />
                    <div className="bg-[#FDFBF7] rounded-[28px] p-4 text-[#1A1D20] space-y-3">
                      <div className="p-3 rounded-xl bg-regal-gradient text-white text-center shadow-md">
                        <span className="text-[10px] tracking-wider text-brand-gold-300 font-bold uppercase">
                          The Royal Jaipur Wedding
                        </span>
                        <h5 className="font-serif font-black text-sm text-white mt-0.5">
                          Aarav & Ananya
                        </h5>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-brand-gold-200 text-xs space-y-1.5 shadow-2xs">
                        <div className="flex justify-between font-bold">
                          <span>Sangeet Celebration</span>
                          <span className="text-brand-burgundy-700">07:00 PM</span>
                        </div>
                        <p className="text-[11px] text-gray-500">Dress: Royal Velvet & Emerald Glamour</p>
                        <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          ✓ RSVP Attending (4)
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-brand-gold-200 text-xs space-y-1.5 shadow-2xs">
                        <div className="flex justify-between font-bold">
                          <span>Assigned Suite</span>
                          <span className="text-brand-gold-700 font-mono">Room 304</span>
                        </div>
                        <p className="text-[11px] text-gray-500">Rambagh Palace • Heritage Wing</p>
                      </div>

                      <Link href="/portal/home" className="block text-center pt-1">
                        <ShinyButton variant="gold" size="sm" className="w-full text-xs">
                          Test Interactive Portal ➔
                        </ShinyButton>
                      </Link>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Ceremonial Rituals Showcase Section */}
        <section id="rituals" className="px-6 py-16 max-w-6xl mx-auto">
          <RoyalRitualShowcase />
        </section>

        {/* 7-Step Travel SOP Section */}
        <section id="workflow-sop" className="px-6 py-16 max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-burgundy-800 bg-brand-burgundy-50 px-4 py-1.5 rounded-full mb-3 border border-brand-burgundy-200 shadow-xs">
              <CheckSquare className="w-3.5 h-3.5 text-brand-burgundy-600" />
              <span>{sop.badge}</span>
            </div>
            <h3 className="text-3xl md:text-4xl font-black font-heading text-brand-burgundy-950">
              {sop.title}
            </h3>
            <p className="text-sm text-gray-600 mt-2 font-normal">
              {sop.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sopSteps.map((step) => (
              <SpotlightCard
                key={step.num}
                className={clsx(
                  'p-5 transition-all hover:scale-[1.02] shadow-sm',
                  step.num === 1 ? 'border-brand-burgundy-400 bg-brand-burgundy-50/50' : 'border-brand-gold-300'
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
              </SpotlightCard>
            ))}

            <div className="p-5 rounded-3xl bg-regal-gradient text-white border-2 border-brand-gold-400/50 flex flex-col justify-between shadow-2xl">
              <div>
                <div className="w-8 h-8 rounded-xl bg-brand-gold-400/20 text-brand-gold-300 font-black text-sm flex items-center justify-center mb-3">
                  ✓
                </div>
                <h4 className="font-heading font-bold text-sm text-brand-gold-300 mb-1">
                  {sop.zeroDelays}
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {sop.zeroDelaysDesc}
                </p>
              </div>
              <Link href="/admin/travel" className="text-xs font-bold text-brand-gold-200 hover:text-white underline mt-3">
                {sop.inspectTravel}
              </Link>
            </div>
          </div>
        </section>

        {/* Two-Way WhatsApp Automation & Bot Section */}
        <section id="whatsapp-automation" className="px-6 py-16 bg-gradient-to-br from-brand-burgundy-950 via-[#3B0A13] to-brand-burgundy-900 text-white relative overflow-hidden">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-wider shadow-xs">
                <Bot className="w-3.5 h-3.5" />
                <span>{landing.whatsapp.badge}</span>
              </div>

              <h3 className="text-3xl md:text-4xl font-black font-heading text-white leading-tight">
                {landing.whatsapp.title}
              </h3>

              <p className="text-sm text-gray-300 leading-relaxed">
                {landing.whatsapp.desc}
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3 text-xs text-gray-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold shrink-0">✓</div>
                  <span>{landing.whatsapp.feat1}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold shrink-0">✓</div>
                  <span>{landing.whatsapp.feat2}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold shrink-0">✓</div>
                  <span>{landing.whatsapp.feat3}</span>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-4">
                <Link href="/admin/notifications">
                  <ShinyButton variant="gold" size="md">
                    {landing.whatsapp.openLog}
                  </ShinyButton>
                </Link>
              </div>
            </div>

            {/* Live WhatsApp Bot Mock Simulator */}
            <div className="lg:col-span-6 p-6 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-400" />
                  <span className="font-heading font-bold text-sm text-white">
                    {landing.whatsapp.simTitle}
                  </span>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-2xl rounded-tl-xs bg-white/15 text-gray-100 max-w-sm">
                  <span className="font-bold text-brand-gold-300 block mb-0.5">Shaddi Vivah Bot</span>
                  {landing.whatsapp.botMsg1}
                </div>

                <div className="p-3.5 rounded-2xl rounded-tr-xs bg-emerald-800/80 text-white max-w-sm ml-auto text-right">
                  <span className="font-bold text-emerald-200 block mb-0.5">Guest Reply</span>
                  {simulatedRsvp === 'no' ? 'Sorry, we are unable to attend.' : landing.whatsapp.guestReply}
                </div>

                <div className="p-3.5 rounded-2xl rounded-tl-xs bg-white/15 text-gray-100 max-w-sm">
                  <span className="font-bold text-brand-gold-300 block mb-0.5">Automated Confirmation</span>
                  {simulatedRsvp === 'no'
                    ? 'Thank you for letting us know. We will miss you at the celebrations!'
                    : landing.whatsapp.botMsg2}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex gap-2">
                <button
                  type="button"
                  onClick={() => setSimulatedRsvp('yes')}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-600/60 hover:bg-emerald-600 text-xs font-bold transition-all cursor-pointer"
                >
                  {landing.whatsapp.simYes}
                </button>
                <button
                  type="button"
                  onClick={() => setSimulatedRsvp('no')}
                  className="flex-1 py-2 px-3 rounded-xl bg-rose-600/60 hover:bg-rose-600 text-xs font-bold transition-all cursor-pointer"
                >
                  {landing.whatsapp.simNo}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Hard Privacy Isolation Section */}
        <section id="security" className="px-6 py-16 max-w-6xl mx-auto">
          <SpotlightCard className="p-8 sm:p-10 rounded-3xl border border-brand-gold-300/80 shadow-2xl bg-white/95 backdrop-blur-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-8 space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-200 shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{landing.security.badge}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black font-heading text-brand-burgundy-950 leading-tight">
                  {landing.security.title}
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed font-normal max-w-2xl">
                  {landing.security.desc}
                </p>
              </div>

              <div className="lg:col-span-4 p-6 rounded-2xl bg-brand-ivory-50 border border-brand-gold-300 text-xs space-y-3 shadow-sm">
                <div className="flex items-center gap-2 font-bold text-brand-burgundy-900 text-sm">
                  <Lock className="w-4 h-4 text-brand-burgundy-700" />
                  <span>Hard Isolation Invariants</span>
                </div>
                <ul className="space-y-2 text-gray-700 text-xs font-medium">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Zero vendor endpoints or data in guest scope</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Isolated JWT token session claims</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>Strict 30s ephemeral WhatsApp OTP credentials</span>
                  </li>
                </ul>
              </div>
            </div>
          </SpotlightCard>
        </section>

        {/* Feature Grid Directory */}
        <section className="px-6 py-16 bg-brand-ivory-100/80 border-t border-brand-gold-300/80">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-10">
              <h3 className="text-2xl md:text-3xl font-black font-heading text-brand-burgundy-950">
                {landing.modules.title}
              </h3>
              <p className="text-xs text-gray-600 mt-1 font-normal">
                {landing.modules.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Link href="/admin/guests" className="group">
                <SpotlightCard className="p-5 hover:border-brand-burgundy-600 transition-all h-full shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Guest Master Table</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Excel import/export, column mapping, VIP tags, headcount breakdowns.</p>
                </SpotlightCard>
              </Link>

              <Link href="/admin/rsvp" className="group">
                <SpotlightCard className="p-5 hover:border-brand-burgundy-600 transition-all h-full shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-heading text-brand-burgundy-950 text-sm">RSVP Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Attendance confirmation rate, ceremony breakdown, bulk auto-remind.</p>
                </SpotlightCard>
              </Link>

              <Link href="/admin/travel" className="group">
                <SpotlightCard className="p-5 hover:border-brand-burgundy-600 transition-all h-full shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Travel Ops Board</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">7-step SOP checklist, flight & train live tracking, driver allocation.</p>
                </SpotlightCard>
              </Link>

              <Link href="/admin/rooms" className="group">
                <SpotlightCard className="p-5 hover:border-brand-burgundy-600 transition-all h-full shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Room Allocation Matrix</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Hotel room grid, unassigned party tracker, occupancy count.</p>
                </SpotlightCard>
              </Link>

              <Link href="/admin/notifications" className="group">
                <SpotlightCard className="p-5 hover:border-brand-burgundy-600 transition-all h-full shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-heading text-brand-burgundy-950 text-sm">WhatsApp Delivery Log</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-burgundy-700 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Real-time status feed, 2-way NLP bot tester, direct WhatsApp chat.</p>
                </SpotlightCard>
              </Link>

              <Link href="/portal/home" className="group">
                <SpotlightCard className="p-5 hover:border-brand-gold-500 transition-all h-full bg-brand-gold-50/80 border-brand-gold-300 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-heading text-brand-burgundy-950 text-sm">Guest Mobile Portal</span>
                    <ArrowRight className="w-4 h-4 text-brand-gold-700 group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Ceremony cards, dress codes, travel arrival form, digital room key.</p>
                </SpotlightCard>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Royal Palace Footer */}
      <footer className="px-6 py-12 bg-brand-burgundy-950 text-white border-t-2 border-brand-gold-500/40 relative z-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <RoyalCrest size="md" />
            <div>
              <span className="font-bold font-heading text-lg tracking-wider text-brand-gold-300">
                SHADDI VIVAH
              </span>
              <p className="text-[11px] text-gray-300">
                {landing.footer.tagline}
              </p>
            </div>
          </div>

          <div className="text-xs text-gray-300 text-center md:text-right">
            <p className="font-medium">{landing.footer.copyright}</p>
            <p className="text-[11px] text-brand-gold-400 mt-1 font-bold tracking-wider">
              {landing.footer.cities}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
