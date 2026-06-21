'use client'

import { useState } from 'react'

const GEAR = [
  { category: 'daw',       items: ['ableton live 12', 'logic pro'] },
  { category: 'plugins',   items: ['serum', 'fab filter pro-q3', 'valhalla reverb', 'ozone 11'] },
  { category: 'hardware',  items: ['roland tr-8s', 'korg minilogue', 'focusrite scarlett 4i4'] },
  { category: 'influences', items: ['daft punk', 'deadmau5', 'porter robinson', 'aphex twin', 'burial'] },
]

const PIXEL_ART = [
  [0,0,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,0],
  [1,1,0,1,1,0,1,1],
  [1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1],
  [0,1,1,0,0,1,1,0],
  [1,0,0,1,1,0,0,1],
  [0,1,1,0,0,1,1,0],
]

export default function AboutPage() {
  const [activeGear, setActiveGear] = useState<string | null>(null)

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Header */}
      <div className="px-5 pt-8 pb-6 border-b" style={{ borderColor: 'var(--ac-30)' }}>
        <p className="text-xs mb-1" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// about</p>
        <h1 className="text-3xl font-medium tracking-widest" style={{ color: 'var(--ac)', letterSpacing: '0.2em' }}>
          $les
        </h1>
      </div>

      {/* Main content */}
      <div className="grid md:grid-cols-[1fr_280px]" style={{ borderBottom: '0.5px solid var(--ac-30)' }}>

        {/* Left — bio */}
        <div className="p-5 border-r" style={{ borderColor: 'var(--ac-30)' }}>
          <p className="text-xs mb-4" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// the story</p>

          <div className="flex flex-col gap-4" style={{ maxWidth: 560 }}>
            {[
              '$les is an electronic and house music producer based in new jersey — making music purely out of passion, not obligation.',
              'the sound lives somewhere between the euphoria of a packed dance floor and the nostalgia of a childhood spent in front of a screen. video game soundtracks, retro arcade cabinets, and late-night sessions are the DNA behind every track.',
              'influences range from the mechanical precision of daft punk to the emotional weight of porter robinson — always chasing that feeling of hitting play on something that just clicks.',
              'new music drops when it\'s ready. no schedule, no rush. just the craft.',
            ].map((para, i) => (
              <p
                key={i}
                className="text-sm leading-relaxed"
                style={{ color: i === 0 ? 'var(--ac)' : 'var(--ac-50)', lineHeight: 1.8, letterSpacing: '0.03em' }}
              >
                {para}
              </p>
            ))}
          </div>

          {/* Divider */}
          <div className="my-6 border-t" style={{ borderColor: 'var(--ac-20)' }} />

          {/* Gear grid */}
          <p className="text-xs mb-4" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// gear & setup</p>
          <div className="grid grid-cols-2 gap-3">
            {GEAR.map(g => (
              <div
                key={g.category}
                className="border rounded-lg p-3 cursor-pointer transition-colors"
                style={{
                  borderColor: activeGear === g.category ? 'var(--ac)' : 'var(--ac-20)',
                  background: activeGear === g.category ? 'var(--ac-10)' : '#0f0f0f',
                }}
                onClick={() => setActiveGear(activeGear === g.category ? null : g.category)}
              >
                <p className="text-xs mb-2 font-medium" style={{ color: 'var(--ac)', letterSpacing: '0.1em' }}>
                  {g.category} {activeGear === g.category ? '▲' : '▼'}
                </p>
                {activeGear === g.category && (
                  <div className="flex flex-col gap-1">
                    {g.items.map(item => (
                      <p key={item} style={{ fontSize: 11, color: 'var(--ac-50)', letterSpacing: '0.04em' }}>
                        — {item}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right — pixel avatar + stats */}
        <div className="p-5 flex flex-col gap-5" style={{ background: '#050505' }}>
          <p className="text-xs" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// producer card</p>

          {/* Pixel avatar */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="border rounded-lg p-3"
              style={{ background: '#111', borderColor: 'var(--ac-30)' }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 20px)', gap: 3 }}>
                {PIXEL_ART.flat().map((on, i) => (
                  <div
                    key={i}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 2,
                      background: on ? 'var(--ac)' : 'var(--ac-10)',
                    }}
                  />
                ))}
              </div>
            </div>
            <p className="text-sm font-medium tracking-widest" style={{ color: 'var(--ac)', letterSpacing: '0.15em' }}>$LES</p>
            <p style={{ fontSize: 10, color: 'var(--ac-40)', letterSpacing: '0.1em' }}>electronic · house · nj</p>
          </div>

          {/* Stats */}
          <div className="flex flex-col gap-2">
            {[
              { label: 'genre',    value: 'electronic & house' },
              { label: 'location', value: 'new jersey, usa'    },
              { label: 'status',   value: 'hobby producer'     },
              { label: 'active',   value: 'since 2023'         },
            ].map(stat => (
              <div
                key={stat.label}
                className="flex justify-between items-center border-b py-2"
                style={{ borderColor: 'var(--ac-15, var(--ac-20))' }}
              >
                <span style={{ fontSize: 10, color: 'var(--ac-40)', letterSpacing: '0.1em' }}>{stat.label}</span>
                <span style={{ fontSize: 10, color: 'var(--ac-70, var(--ac-50))', letterSpacing: '0.06em' }}>{stat.value}</span>
              </div>
            ))}
          </div>

          {/* Listen CTA */}
          <a href="/music">
            <button
              className="w-full text-xs py-2 border rounded transition-opacity hover:opacity-80"
              style={{
                background: 'var(--ac)',
                color: '#0a0a0a',
                borderColor: 'var(--ac)',
                cursor: 'pointer',
                fontFamily: 'monospace',
                letterSpacing: '0.08em',
              }}
            >
              ▶ hear the music
            </button>
          </a>
        </div>
      </div>
    </div>
  )
}
