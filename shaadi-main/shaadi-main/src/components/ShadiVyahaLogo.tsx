import Image from 'next/image'

interface ShadiVyahaLogoProps {
  /** Optional fill color for backwards compatibility or SVG fallback */
  fill?: string
  /** Pixel height / size of the logo. Defaults to 36. */
  size?: number
  className?: string
  /** Variant of the logo: 'color' (dark/colored), 'light' (white), or 'mark' (symbol only) */
  variant?: 'color' | 'light' | 'mark'
  /** Alt text for accessibility */
  alt?: string
}

/** Official ShadiVyaha Royal Carriage & Wedding Planning emblem */
export default function ShadiVyahaLogo({
  size = 36,
  className = '',
  variant = 'color',
  alt = 'ShadiVyaha',
}: ShadiVyahaLogoProps) {
  const src = variant === 'light' ? '/images/logo-light.png' : '/images/logo-color.png'

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ height: size, width: Math.round(size * 1.5) }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={`${Math.round(size * 1.5)}px`}
        className="object-contain object-left"
        priority
      />
    </div>
  )
}
