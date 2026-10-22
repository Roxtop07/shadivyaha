'use client'

import { useEffect, useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, MessageSquare, ShieldCheck, KeyRound, ArrowRight, Sparkles } from 'lucide-react'
import { useAuth, AuthProvider } from '@/components/auth/AuthProvider'
import ShadiVyahaLogo from '@/components/ShadiVyahaLogo'
import ActionButton from '@/components/ActionButton'

const HERO_VIDEO = '/videos/auth-hero.mp4'
const VIDEO_POSTER = '/images/hero-palace.jpg'

/** Shared video props — muted autoplay enforced again in the ref (some browsers
 *  race the attribute), plus an explicit play() retry for paused autoplay. */
function videoRef(el: HTMLVideoElement | null) {
  if (!el) return
  el.muted = true
  el.play().catch(() => {})
}


export default function App() {
  return (
    <AuthProvider>
      <SigninForm />
    </AuthProvider>
  )
}

function SigninForm() {
  const router = useRouter()
  const { login, requestOtp, loginWithOtp } = useAuth()

  // Tab mode: 'staff' vs 'guest'
  const [authMode, setAuthMode] = useState<'staff' | 'guest'>('staff')

  // Staff Form
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })

  // Guest OTP Form
  const [otpStep, setOtpStep] = useState<'phone' | 'code'>('phone')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestEventId, setGuestEventId] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [maskedPhone, setMaskedPhone] = useState('')
  const [devCode, setDevCode] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Invitation links carry the wedding code: /signin?event=SHARMA-2026
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const code = params.get('event')
    if (code) {
      setGuestEventId(code.trim().toUpperCase())
      setAuthMode('guest')
    } else if (params.get('mode') === 'guest') {
      setAuthMode('guest')
    }
  }, [])

  // Staff login handler
  async function handleStaffSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!form.email || !form.password) {
      setError('Please enter your email and password.')
      return
    }
    setBusy(true)
    setError('')
    const result = await login(form.email, form.password)
    setBusy(false)
    if (!result.ok) {
      setError(result.error ?? 'Login failed')
      return
    }
    router.push('/dashboard')
  }

  // Guest OTP Request handler
  async function handleRequestOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!guestPhone.trim()) {
      setError('Please enter your WhatsApp mobile number.')
      return
    }
    if (!guestEventId.trim()) {
      setError('Please enter the wedding code from your invitation.')
      return
    }
    setBusy(true)
    setError('')
    const res = await requestOtp(guestEventId, guestPhone.trim())
    setBusy(false)
    if (!res.ok) {
      setError(res.error || 'Failed to request WhatsApp code.')
      return
    }
    setMaskedPhone(res.detail || guestPhone)
    if (res.dev_code) {
      setDevCode(res.dev_code)
      setOtpCode(res.dev_code) // auto-fill dev code for quick testing
    }
    setOtpStep('code')
  }

  // Guest OTP Verify handler
  async function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!otpCode.trim()) {
      setError('Please enter the 6-digit WhatsApp verification code.')
      return
    }
    setBusy(true)
    setError('')
    const res = await loginWithOtp(guestEventId, guestPhone.trim(), otpCode.trim())
    setBusy(false)
    if (!res.ok) {
      setError(res.error || 'Invalid verification code.')
      return
    }
    router.push('/dashboard/my-rsvp')
  }

  return (
    <main className="relative flex min-h-screen w-full bg-black p-2 font-sans text-white antialiased transition-all duration-500 selection:bg-white/30 sm:p-4 lg:h-screen lg:overflow-hidden lg:p-4">
      {/* MOBILE — full-bleed background video behind the form */}
      <div className="absolute inset-0 overflow-hidden lg:hidden" aria-hidden="true">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={VIDEO_POSTER}
          ref={videoRef}
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>
        {/* Readability scrim — keeps the form legible over the footage */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/85 to-black" />
      </div>

      {/* LEFT COLUMN — DESKTOP hero & background video */}
      <div className="relative hidden h-full w-[52%] flex-col items-center justify-end overflow-hidden rounded-3xl px-12 pb-32 shadow-2xl lg:flex">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={VIDEO_POSTER}
          ref={videoRef}
        >
          <source src={HERO_VIDEO} type="video/mp4" />
        </video>

        <div className="z-10 w-full max-w-xs space-y-8">
          <div className="auth-reveal auth-reveal-1 flex items-center gap-2.5">
            <ShadiVyahaLogo size={36} variant="light" />
          </div>

          <div className="auth-reveal auth-reveal-2 space-y-3">
            <h1 className="whitespace-nowrap text-4xl font-medium tracking-tight">
              {authMode === 'guest' ? 'Welcome Guest' : 'Welcome back'}
            </h1>
            <p className="px-4 text-sm leading-relaxed text-white/60">
              {authMode === 'guest'
                ? 'Access your personal itinerary, RSVP ceremonies, travel chauffeur, and hotel room.'
                : 'Follow these 3 quick phases to re-enter your operations layer.'}
            </p>
          </div>

          <div className="auth-reveal auth-reveal-3 space-y-3">
            {authMode === 'guest' ? (
              <>
                <StepItem number={1} text="Enter WhatsApp mobile number" active={otpStep === 'phone'} />
                <StepItem number={2} text="Verify 6-digit WhatsApp OTP" active={otpStep === 'code'} />
                <StepItem number={3} text="Access your wedding portal" />
              </>
            ) : (
              <>
                <StepItem number={1} text="Enter your credentials" active />
                <StepItem number={2} text="Verify your identity" />
                <StepItem number={3} text="Rejoin your wedding" />
              </>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN — SIGN IN FORM */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-12 sm:px-12 lg:overflow-hidden lg:py-6 lg:px-16 xl:px-24">
        <div className="w-full max-w-xl space-y-6 sm:space-y-8 lg:space-y-6">
          {/* Mobile brand — the desktop hero column is hidden below lg */}
          <div className="auth-reveal auth-reveal-1 flex items-center gap-2.5 lg:hidden">
            <ShadiVyahaLogo size={32} variant="light" />
          </div>

          <div className="auth-reveal auth-reveal-2 space-y-2">
            <h2 className="text-3xl font-medium tracking-tight">
              Log in to ShadiVyaha
            </h2>
            <p className="text-sm text-white/40">
              Select your access portal to continue.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="auth-reveal auth-reveal-3 grid grid-cols-2 rounded-2xl border border-white/10 bg-brand-gray/60 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode('staff')
                setError('')
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all duration-200 ${
                authMode === 'staff'
                  ? 'bg-white text-black shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <ShieldCheck size={14} />
              <span>Staff &amp; Planners</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('guest')
                setError('')
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all duration-200 ${
                authMode === 'guest'
                  ? 'bg-white text-black shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <MessageSquare size={14} className="text-emerald-500" />
              <span>Guest Portal (OTP)</span>
            </button>
          </div>

          {/* GUEST PORTAL OTP FORM */}
          {authMode === 'guest' ? (
            <div className="space-y-5">
              {otpStep === 'phone' ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <InputGroup
                    label="WhatsApp Mobile Number"
                    placeholder="+91 98765 43210"
                    type="tel"
                    autoComplete="tel"
                    value={guestPhone}
                    onChange={(v) => setGuestPhone(v)}
                  />

                  <div className="space-y-1.5">
                    <label htmlFor="wedding-code" className="text-sm font-medium text-white">Wedding Code</label>
                    <input
                      id="wedding-code"
                      type="text"
                      autoCapitalize="characters"
                      placeholder="e.g. SHARMA-2026"
                      value={guestEventId}
                      onChange={(e) => setGuestEventId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-4 font-mono text-sm text-white placeholder:text-white/40 focus:border-[#D97387] focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#D97387]/30"
                    />
                    <p className="text-[11px] text-white/50">
                      Enter the wedding code or link received in your invitation.
                    </p>
                  </div>

                  {error && <p className="text-sm text-red-400">{error}</p>}

                  <ActionButton
                    type="submit"
                    variant="light"
                    size="lg"
                    fullWidth
                    busy={busy}
                  >
                    {busy ? 'Sending WhatsApp code…' : 'Send WhatsApp Code'}
                  </ActionButton>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs text-emerald-300">
                    <p className="font-medium">Verification Code Dispatched</p>
                    <p className="mt-0.5 text-white/60">
                      Sent via WhatsApp to <span className="font-mono text-white">{maskedPhone || guestPhone}</span>.
                    </p>
                  </div>

                  {devCode && (
                    <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                      <div className="flex items-center gap-1.5">
                        <Sparkles size={13} className="text-amber-400" />
                        <span>Development Code: <strong className="font-mono text-white">{devCode}</strong></span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOtpCode(devCode)}
                        className="rounded-lg bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300 hover:bg-amber-400/30"
                      >
                        Auto-fill
                      </button>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="otp-code" className="text-sm font-medium text-white">6-Digit OTP Code</label>
                    <input
                      id="otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]*"
                      maxLength={6}
                      autoFocus
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-center font-mono text-xl tracking-widest text-white placeholder:text-white/40 focus:border-[#D97387] focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#D97387]/30"
                    />
                  </div>

                  {error && <p className="text-sm text-red-400">{error}</p>}

                  <ActionButton
                    type="submit"
                    variant="light"
                    size="lg"
                    fullWidth
                    busy={busy}
                  >
                    {busy ? 'Verifying…' : 'Verify & Enter Portal'}
                  </ActionButton>

                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep('phone')
                      setError('')
                    }}
                    className="w-full text-center text-xs text-white/40 transition-colors hover:text-white"
                  >
                    Entered the wrong phone number? Change number
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* STAFF LOGIN FORM */
            <form onSubmit={handleStaffSubmit} className="auth-reveal auth-reveal-5 space-y-5">
              <InputGroup
                label="Email"
                placeholder="you@example.com"
                type="email"
                autoComplete="username"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-white" htmlFor="password">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-4 pr-12 text-white placeholder:text-white/40 focus:border-[#D97387] focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#D97387]/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && <p className="text-sm text-red-400">{error}</p>}

              <ActionButton
                type="submit"
                variant="light"
                size="lg"
                fullWidth
                busy={busy}
              >
                {busy ? 'Signing in…' : 'Log In'}
              </ActionButton>
            </form>
          )}

          <p className="auth-reveal auth-reveal-5 text-center text-sm text-white/50">
            Team accounts are created by your wedding admin. Guests: use the
            Guest Portal tab with the number your invitation was sent to.
          </p>
        </div>
      </div>
    </main>
  )
}

function StepItem({
  number,
  text,
  active = false,
}: {
  number: number
  text: string
  active?: boolean
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl px-5 py-4 transition-all ${
        active
          ? 'border border-[#D97387] bg-white text-[#281327] shadow-xl shadow-black/30 font-semibold'
          : 'border border-white/15 bg-white/10 backdrop-blur-md text-white/90 hover:bg-white/15'
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
          active ? 'bg-[#281327] text-white' : 'bg-white/20 text-white/80'
        }`}
      >
        {number}
      </span>
      <span className="text-sm font-medium">{text}</span>
    </div>
  )
}

function SocialButton({
  icon,
  label,
}: {
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      type="button"
      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-sm font-medium text-white transition-colors hover:bg-white/10 active:scale-[0.98]"
    >
      {icon}
      {label}
    </button>
  )
}

function InputGroup({
  label,
  placeholder,
  type,
  value,
  onChange,
  autoComplete,
}: {
  label: string
  placeholder: string
  type: string
  value: string
  onChange: (value: string) => void
  autoComplete?: string
}) {
  const id = useId()
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-white">{label}</label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-4 text-white placeholder:text-white/40 focus:border-[#D97387] focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#D97387]/30"
      />
    </div>
  )
}
