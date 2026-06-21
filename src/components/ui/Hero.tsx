'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

const PIXEL_PATTERN = [1,1,0,1,0,1,1,0,0,1,1,0,1,0,0,1,1,0,1,1,0,0,1,0,1,1,0,1,0,1,0,1,1,0,1,0,0,1,1,0,1,0,1,1,0,1,0,0,1,1,0,1,0,1]

export default function Hero() {
  const scanRef = useRef<HTMLDivElement>(null)

  return (
    <section
      className="relative overflow-hidden px-4 pt-10 pb-8 border-b"
      style={{ borderColor: 'var(--ac-30)' }}
    >
      {/* Scanline */}
      <div
        ref={scanRef}
        className="absolute left-0 right-0 h-px pointer-events-none"
        style={{
          background: 'var(--ac-30)',
          animation: 'scan 3s linear infinite',
          top: 0,
        }}
      />

      {/* Pixel row */}
      <div className="flex gap-1 flex-wrap mb-5">
        {PIXEL_PATTERN.map((v, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-sm"
            style={{ background: v ? 'var(--ac)' : 'var(--ac-20)' }}
          />
        ))}
      </div>

      {/* Title */}
      <h1
        className="text-5xl font-medium leading-none mb-2 tracking-widest"
        style={{ color: 'var(--ac)', letterSpacing: '0.2em' }}
      >
        $LES
      </h1>

      {/* Tagline */}
      <p
        className="text-xs mb-6"
        style={{ color: 'var(--ac-50)', letterSpacing: '0.14em' }}
      >
        // insert coin. press play. feel everything.
      </p>

      {/* CTA buttons */}
      <div className="flex gap-2 flex-wrap">
        <Link href="/music">
          <button
            className="text-xs px-4 py-2 border rounded transition-opacity hover:opacity-80"
            style={{
              background: 'var(--ac)',
              color: '#0a0a0a',
              borderColor: 'var(--ac)',
              letterSpacing: '0.07em',
              cursor: 'pointer',
            }}
          >
            ▶ listen now
          </button>
        </Link>
        <Link href="/store">
          <button
            className="text-xs px-4 py-2 border rounded transition-opacity hover:opacity-80"
            style={{
              background: 'transparent',
              color: 'var(--ac)',
              borderColor: 'var(--ac)',
              letterSpacing: '0.07em',
              cursor: 'pointer',
            }}
          >
            ⊕ store
          </button>
        </Link>
        <Link href="/early-access">
          <button
            className="text-xs px-4 py-2 border rounded transition-opacity hover:opacity-80"
            style={{
              background: 'transparent',
              color: 'var(--ac)',
              borderColor: 'var(--ac)',
              letterSpacing: '0.07em',
              cursor: 'pointer',
            }}
          >
            ⊘ early access
          </button>
        </Link>
      </div>
    </section>
  )
}
