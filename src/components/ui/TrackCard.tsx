'use client'

import { useEffect, useRef, useState } from 'react'

export interface Track {
  id: string
  title: string
  genre: 'electronic' | 'house'
  duration: string
  releaseDate: string
  audioUrl?: string
  coverUrl?: string
  waveHeights?: number[]
}

interface TrackCardProps {
  track: Track
  isPlaying: boolean
  onPlay: (id: string) => void
}

// deterministic fake waveform seeded per track id
function makeWave(seed: string): number[] {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return Array.from({ length: 48 }, (_, i) => {
    h = (h * 1664525 + 1013904223) >>> 0
    const base = 8 + (h % 28)
    const bump = Math.round(Math.sin((i / 48) * Math.PI) * 10)
    return Math.max(6, Math.min(36, base + bump))
  })
}

export default function TrackCard({ track, isPlaying, onPlay }: TrackCardProps) {
  const waveformRef = useRef<HTMLDivElement>(null)
  const wsRef       = useRef<any>(null)
  const [wsReady, setWsReady] = useState(false)
  const [progress, setProgress] = useState(0)
  const wave = track.waveHeights ?? makeWave(track.id)
  const playedCount = Math.floor(wave.length * progress)

  // Init Wavesurfer when audioUrl present
  useEffect(() => {
    if (!waveformRef.current || !track.audioUrl) return
    let ws: any
    import('wavesurfer.js').then(({ default: WaveSurfer }) => {
      ws = WaveSurfer.create({
        container: waveformRef.current!,
        waveColor: 'rgba(57,255,20,0.2)',
        progressColor: 'var(--ac)',
        cursorColor: 'transparent',
        barWidth: 3, barGap: 2, barRadius: 2,
        height: 36, normalize: true,
      })
      ws.load(track.audioUrl!)
      ws.on('ready', () => setWsReady(true))
      ws.on('audioprocess', () => setProgress(ws.getCurrentTime() / ws.getDuration()))
      ws.on('finish', () => { setProgress(0); onPlay('') })
      wsRef.current = ws
    })
    return () => { ws?.destroy(); wsRef.current = null }
  }, [track.audioUrl])

  // Sync play/pause from parent
  useEffect(() => {
    if (!wsRef.current || !wsReady) return
    isPlaying ? wsRef.current.play() : wsRef.current.pause()
  }, [isPlaying, wsReady])

  return (
    <div
      className="border rounded-lg overflow-hidden flex flex-col transition-colors"
      style={{
        background: '#0f0f0f',
        borderColor: isPlaying ? 'var(--ac)' : 'var(--ac-20)',
        cursor: 'default',
      }}
      onMouseEnter={e => { if (!isPlaying) e.currentTarget.style.borderColor = 'var(--ac-50)' }}
      onMouseLeave={e => { if (!isPlaying) e.currentTarget.style.borderColor = 'var(--ac-20)' }}
    >
      {/* Album art */}
      <div
        className="relative flex items-center justify-center"
        style={{ height: 140, background: '#1a1a1a', borderBottom: '0.5px solid var(--ac-20)' }}
      >
        {track.coverUrl
          ? <img src={track.coverUrl} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : (
            <div className="flex flex-col items-center gap-2">
              {/* Pixel art music note placeholder */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,6px)', gap: 2 }}>
                {makeWave(track.id + 'art').slice(0, 16).map((v, i) => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: 1, background: v > 20 ? 'var(--ac)' : 'var(--ac-20)' }} />
                ))}
              </div>
              <span style={{ fontSize: 28, color: 'var(--ac-30)' }}>♪</span>
            </div>
          )
        }

        {/* Playing indicator */}
        {isPlaying && (
          <div
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded"
            style={{ background: 'var(--ac)', color: '#0a0a0a', fontSize: 9, letterSpacing: '0.08em', fontFamily: 'monospace' }}
          >
            <span style={{ animation: 'blink 1s step-end infinite' }}>●</span> playing
          </div>
        )}

        {/* Genre badge */}
        <div
          className="absolute bottom-2 left-2 px-2 py-0.5 rounded"
          style={{ background: '#0a0a0a', color: 'var(--ac-50)', fontSize: 9, letterSpacing: '0.1em', border: '0.5px solid var(--ac-20)', fontFamily: 'monospace' }}
        >
          {track.genre}
        </div>
      </div>

      {/* Info + waveform */}
      <div className="p-3 flex flex-col gap-2 flex-1">
        {/* Title row */}
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium leading-tight" style={{ color: 'var(--ac)', letterSpacing: '0.04em' }}>
            {track.title}
          </p>
          <span style={{ fontSize: 10, color: 'var(--ac-40)', flexShrink: 0, marginTop: 2 }}>{track.duration}</span>
        </div>

        {/* Waveform */}
        {track.audioUrl ? (
          <div ref={waveformRef} style={{ minHeight: 36 }} />
        ) : (
          <div className="flex items-center gap-0.5" style={{ height: 36 }}>
            {wave.map((h, i) => (
              <div
                key={i}
                className="rounded-sm flex-shrink-0"
                style={{ width: 3, height: h, background: i < playedCount ? 'var(--ac)' : 'var(--ac-20)', transition: 'background 0.1s' }}
              />
            ))}
          </div>
        )}

        {/* Play button + date */}
        <div className="flex items-center justify-between mt-auto pt-1">
          <span style={{ fontSize: 9, color: 'var(--ac-30)', letterSpacing: '0.06em' }}>
            {track.releaseDate}
          </span>
          <button
            onClick={() => onPlay(isPlaying ? '' : track.id)}
            className="flex items-center gap-1.5 px-3 py-1 rounded border text-xs transition-opacity hover:opacity-80"
            style={{
              background: isPlaying ? 'var(--ac)' : 'transparent',
              color: isPlaying ? '#0a0a0a' : 'var(--ac)',
              borderColor: 'var(--ac)',
              cursor: 'pointer',
              letterSpacing: '0.06em',
              fontFamily: 'monospace',
              fontSize: 11,
            }}
          >
            {isPlaying ? '⏸ pause' : '▶ play'}
          </button>
        </div>
      </div>
    </div>
  )
}
