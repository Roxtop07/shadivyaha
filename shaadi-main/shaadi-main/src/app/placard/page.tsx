'use client'

/**
 * Printable welcome placard the driver holds at arrivals:
 * the couple / family name, large, with the wedding name underneath.
 * Opened from the travel desk: /placard?name=Malhotra%20Family&wedding=...
 */

import { useEffect, useState } from 'react'

export default function PlacardPage() {
  const [name, setName] = useState('')
  const [wedding, setWedding] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setName(params.get('name') || '')
    setWedding(params.get('wedding') || '')
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white p-8 text-center text-[#281327] print:p-0">
      <style>{'@page { size: A4 landscape; margin: 12mm; }'}</style>
      <p className="text-xl font-semibold uppercase tracking-[0.3em] text-[#C45A6F]">Welcome</p>
      <label htmlFor="placard-name" className="sr-only">Name on placard</label>
      <input
        id="placard-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Family name"
        className="mt-6 w-full max-w-5xl border-none bg-transparent text-center text-[clamp(3rem,9vw,8rem)] font-bold leading-tight outline-none print:placeholder:text-transparent"
      />
      {wedding && <p className="mt-8 text-2xl text-[#5E3D5C]">{wedding}</p>}
      <p className="mt-2 text-lg text-[#7D7992]">ShadiVyaha</p>
      <button
        type="button"
        onClick={() => window.print()}
        className="mt-12 min-h-[48px] rounded-xl bg-[#281327] px-8 font-semibold text-white print:hidden"
      >
        Print placard
      </button>
      <p className="mt-3 text-sm text-[#7D7992] print:hidden">You can correct the name above before printing.</p>
    </main>
  )
}
