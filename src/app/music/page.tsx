'use client'

import { useState, useMemo } from 'react'
import TrackCard from '@/components/ui/TrackCard'
import { TRACKS } from '@/lib/tracks'

export default function MusicPage() {
  const [query, setQuery]         = useState('')
  const [playingId, setPlayingId] = useState<string>('')

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return TRACKS
    return TRACKS.filter(t =>
      t.title.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q)
    )
  }, [query])

  function handlePlay(id: string) {
    setPlayingId(prev => prev === id ? '' : id)
  }

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Page header */}
      <div
        className="px-5 pt-8 pb-5 border-b"
        style={{ borderColor: 'var(--ac-30)' }}
      >
        <p className="text-xs mb-1" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>
          // music
        </p>
        <h1
          className="text-3xl font-medium tracking-widest mb-5"
          style={{ color: 'var(--ac)', letterSpacing: '0.2em' }}
        >
          releases
        </h1>

        {/* Search bar */}
        <div className="relative max-w-sm">
          <span
            className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
            style={{ color: 'var(--ac-40)' }}
          >
            ⌕
          </span>
          <input
            type="text"
            placeholder="search tracks..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full pl-8 pr-4 py-2 rounded border bg-transparent text-xs outline-none transition-colors"
            style={{
              borderColor: query ? 'var(--ac-50)' : 'var(--ac-30)',
              color: 'var(--ac)',
              letterSpacing: '0.07em',
              fontFamily: 'monospace',
              caretColor: 'var(--ac)',
            }}
            onFocus={e => (e.target.style.borderColor = 'var(--ac)')}
            onBlur={e => (e.target.style.borderColor = query ? 'var(--ac-50)' : 'var(--ac-30)')}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs"
              style={{ color: 'var(--ac-40)', cursor: 'pointer', background: 'none', border: 'none' }}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <p className="mt-2 text-xs" style={{ color: 'var(--ac-30)', fontSize: 10, letterSpacing: '0.08em' }}>
          {filtered.length} {filtered.length === 1 ? 'track' : 'tracks'}
          {query && ` matching "${query}"`}
        </p>
      </div>

      {/* Track grid */}
      <div className="p-5">
        {filtered.length > 0 ? (
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}
          >
            {filtered.map(track => (
              <TrackCard
                key={track.id}
                track={track}
                isPlaying={playingId === track.id}
                onPlay={handlePlay}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <span style={{ fontSize: 32, color: 'var(--ac-20)' }}>♪</span>
            <p className="text-xs" style={{ color: 'var(--ac-40)', letterSpacing: '0.1em' }}>
              no tracks found for &ldquo;{query}&rdquo;
            </p>
            <button
              onClick={() => setQuery('')}
              className="text-xs px-3 py-1 border rounded transition-opacity hover:opacity-80"
              style={{ color: 'var(--ac)', borderColor: 'var(--ac-30)', background: 'transparent', cursor: 'pointer', fontFamily: 'monospace' }}
            >
              clear search
            </button>
          </div>
        )}
      </div>

      {/* Now playing sticky bar */}
      {playingId && (() => {
        const t = TRACKS.find(t => t.id === playingId)
        if (!t) return null
        return (
          <div
            className="sticky bottom-0 border-t flex items-center justify-between px-5 py-3"
            style={{ background: '#0a0a0a', borderColor: 'var(--ac-30)', zIndex: 40 }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex items-center justify-center rounded"
                style={{ width: 32, height: 32, background: '#1a1a1a', border: '0.5px solid var(--ac-30)' }}
              >
                <span style={{ color: 'var(--ac-40)', fontSize: 14 }}>♪</span>
              </div>
              <div>
                <p className="text-xs font-medium" style={{ color: 'var(--ac)' }}>{t.title}</p>
                <p style={{ fontSize: 10, color: 'var(--ac-50)' }}>{t.genre} · {t.duration}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-end gap-0.5" style={{ height: 20 }}>
                {[8,14,10,18,12,16,8,14].map((h, i) => (
                  <div
                    key={i}
                    style={{
                      width: 3, height: h, borderRadius: 2,
                      background: 'var(--ac)',
                      animation: `pixelPulse ${0.4 + i * 0.08}s ease-in-out infinite`,
                    }}
                  />
                ))}
              </div>
              <button
                onClick={() => setPlayingId('')}
                className="flex items-center justify-center rounded-full border text-xs transition-opacity hover:opacity-80"
                style={{ width: 30, height: 30, borderColor: 'var(--ac)', color: 'var(--ac)', background: 'transparent', cursor: 'pointer' }}
                aria-label="Stop"
              >
                ⏹
              </button>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
