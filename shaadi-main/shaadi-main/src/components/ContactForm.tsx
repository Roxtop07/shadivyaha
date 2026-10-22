'use client'

/**
 * Enquiry form. It stores nothing on our servers: on submit it opens WhatsApp
 * (or the visitor's email app) with the enquiry written out, so the visitor
 * sees exactly what is sent and to whom.
 */

import { useId, useState } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { SITE, mailtoHref, whatsappHref } from '@/lib/site'

interface Fields {
  name: string
  phone: string
  email: string
  city: string
  date: string
  guests: string
  message: string
}

const EMPTY: Fields = { name: '', phone: '', email: '', city: '', date: '', guests: '', message: '' }

function validate(f: Fields): Partial<Record<keyof Fields, string>> {
  const e: Partial<Record<keyof Fields, string>> = {}
  if (f.name.trim().length < 2) e.name = 'Please enter your name.'
  const digits = f.phone.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15) e.phone = 'Enter a mobile number with country code, e.g. +91 98765 43210.'
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'That email address does not look right.'
  if (f.guests.trim() && !(Number(f.guests) > 0)) e.guests = 'Enter a number of guests, e.g. 250.'
  if (f.message.length > 1000) e.message = 'Please keep the message under 1000 characters.'
  return e
}

function compose(f: Fields): string {
  return [
    `Wedding enquiry from ${f.name.trim()}`,
    `Phone: ${f.phone.trim()}`,
    f.email.trim() && `Email: ${f.email.trim()}`,
    f.city.trim() && `Wedding city: ${f.city.trim()}`,
    f.date && `Wedding date: ${f.date}`,
    f.guests.trim() && `Approx. guests: ${f.guests.trim()}`,
    f.message.trim() && `\n${f.message.trim()}`,
  ]
    .filter(Boolean)
    .join('\n')
}

const inputCls =
  'mt-1.5 h-12 w-full rounded-xl border border-[#CDB89F] bg-white px-4 text-base text-[#2A1A0B] placeholder:text-[#8C7660] focus:border-[#8A3B12] focus:outline-none focus:ring-2 focus:ring-[#8A3B12]/25 aria-[invalid=true]:border-red-600'

export default function ContactForm() {
  const id = useId()
  const [f, setF] = useState<Fields>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({})
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const channel = SITE.whatsapp ? 'whatsapp' : SITE.email ? 'email' : null

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }))

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const found = validate(f)
    setErrors(found)
    if (Object.keys(found).length) {
      setStatus({ ok: false, text: 'Please fix the highlighted fields.' })
      const first = Object.keys(found)[0]
      document.getElementById(`${id}-${first}`)?.focus()
      return
    }
    if (!channel) {
      setStatus({ ok: false, text: 'Our contact details are not set up yet. Please try again later.' })
      return
    }
    const text = compose(f)
    const href = channel === 'whatsapp' ? whatsappHref(text) : mailtoHref(`Wedding enquiry — ${f.name.trim()}`, text)
    const win = window.open(href, '_blank', 'noopener,noreferrer')
    if (!win && channel === 'whatsapp') window.location.href = href
    if (channel === 'email') window.location.href = href
    setStatus({
      ok: true,
      text:
        channel === 'whatsapp'
          ? 'WhatsApp is opening with your enquiry. Press send there and we will reply on WhatsApp.'
          : 'Your email app is opening with your enquiry. Press send there and we will reply by email.',
    })
    setF(EMPTY)
  }

  const field = (k: keyof Fields, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`${id}-${k}`} className="text-sm font-semibold text-[#2A1A0B]">
        {label}
      </label>
      <input
        id={`${id}-${k}`}
        value={f[k]}
        onChange={set(k)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${id}-${k}-err` : undefined}
        className={inputCls}
        {...props}
      />
      {errors[k] && (
        <p id={`${id}-${k}-err`} className="mt-1 text-sm text-red-700">
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {field('name', 'Your name *', { autoComplete: 'name', required: true })}
      {field('phone', 'Mobile / WhatsApp number *', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', required: true, placeholder: '+91 98765 43210' })}
      {field('email', 'Email (optional)', { type: 'email', autoComplete: 'email' })}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {field('city', 'Wedding city', { autoComplete: 'off' })}
        {field('date', 'Wedding date', { type: 'date' })}
        {field('guests', 'Approx. guests', { type: 'number', inputMode: 'numeric', min: 1 })}
      </div>
      <div>
        <label htmlFor={`${id}-message`} className="text-sm font-semibold text-[#2A1A0B]">
          Anything else? (optional)
        </label>
        <textarea
          id={`${id}-message`}
          rows={4}
          maxLength={1000}
          value={f.message}
          onChange={set('message')}
          aria-invalid={Boolean(errors.message)}
          className={`${inputCls} h-auto py-3`}
        />
      </div>

      {status && (
        <div
          role={status.ok ? 'status' : 'alert'}
          className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
            status.ok ? 'border-emerald-600/30 bg-emerald-50 text-emerald-900' : 'border-red-600/30 bg-red-50 text-red-900'
          }`}
        >
          {status.ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : <AlertCircle size={18} className="mt-0.5 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      <button
        type="submit"
        className="min-h-[48px] w-full rounded-xl bg-[#2A1A0B] px-6 text-base font-semibold text-white hover:bg-[#3b2a18] sm:w-auto"
      >
        {channel === 'email' ? 'Send by email' : 'Send on WhatsApp'}
      </button>
      <p className="text-xs text-[#6B5640]">
        Nothing is stored on this website: your enquiry goes straight to us through{' '}
        {channel === 'email' ? 'your email app' : 'WhatsApp'}. See our{' '}
        <a href="/privacy" className="underline underline-offset-4">Privacy Policy</a>.
      </p>
    </form>
  )
}
