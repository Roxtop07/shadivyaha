'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * ActionButton — the single shared button component for the primary
 * "Create your account" / "Log in" actions across the whole product
 * (landing CTA section, /signin, /signup).
 *
 * One component, three theme variants so each surface keeps its palette:
 *  - light : white on dark backgrounds (auth pages submit button)
 *  - dark  : brand espresso on cream surfaces (landing CTA primary)
 *  - tan   : warm sand on cream surfaces (landing CTA secondary)
 *
 * Rendered as <Link> when `href` is given (navigation actions) and as a
 * native <button> otherwise (form submit / onClick actions).
 */

type Variant = 'light' | 'dark' | 'tan'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2'

const VARIANTS: Record<Variant, { classes: string; ring: string }> = {
  light: {
    classes: 'bg-white font-semibold text-black hover:bg-white/90',
    ring: 'focus-visible:ring-white/40 focus-visible:ring-offset-black',
  },
  dark: {
    classes: 'bg-[#321C04] text-[#F6E4CF] hover:bg-[#1F1003]',
    ring: 'focus-visible:ring-[#321C04]/40 focus-visible:ring-offset-[#F6E4CF]',
  },
  tan: {
    classes: 'bg-[#D9C4AA] text-[#321C04] hover:bg-[#CEBA9E]',
    ring: 'focus-visible:ring-[#D9C4AA]/60 focus-visible:ring-offset-[#F6E4CF]',
  },
}

export interface ActionButtonProps {
  children: ReactNode
  variant?: Variant
  /** Navigation target — renders the button as a link. */
  href?: string
  /** Full-width form style (auth pages). */
  fullWidth?: boolean
  /** Height: md = landing CTA size, lg = auth form size (h-14). */
  size?: 'md' | 'lg'
  type?: 'button' | 'submit'
  disabled?: boolean
  busy?: boolean
  onClick?: () => void
  'aria-label'?: string
}

export default function ActionButton({
  children,
  variant = 'light',
  href,
  fullWidth = false,
  size = 'md',
  type = 'button',
  disabled = false,
  busy = false,
  onClick,
  ...rest
}: ActionButtonProps) {
  const v = VARIANTS[variant]
  const classes = `${BASE} ${v.classes} ${v.ring} ${
    fullWidth ? 'w-full' : 'px-6'
  } ${size === 'lg' ? 'h-14' : 'py-3'} ${
    disabled || busy ? 'pointer-events-none opacity-40' : ''
  }`

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || busy}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  )
}
