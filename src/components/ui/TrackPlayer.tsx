'use client'

import { useEffect, useRef, useState } from 'react'

interface TrackPlayerProps {
  title: string
  artist: string
  genre: string
  duration: string
  audioUrl?: string
}

export default function TrackPlayer({ title, artist, genre, duration, audioUrl }: TrackPlayerProps) {
  const waveformRef = useRef<HTMLDivElement>(null)
  const wsRef = useRef<any>(null)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)

  // Wavesurfer lazy-loads only on client
  useEffect(() => {
    if (!waveformRef.current || !audioUrl) return

    let ws: any

    import('wavesurfer.js').then(({ default: WaveSurfer }) => {
      ws = WaveSurfer.create({
        container: waveformRef.current!,
        waveColor: 'rgba(var(--ac-rgb, 57,255,20), 0.25)',
        progressColor: 'var(--ac)',
        cursorColor: 'var(--ac)',
        barWidth: 3,
        barGap: 2,
        barRadius: 2,
        height: 40,
        normalize: true,
        backend: 'WebAudio',
      })

      ws.load(audioUrl)
      ws.on('ready', () => setReady(true))
      ws.on('finish', () => setPlaying(false))
      wsRef.current = ws
    })

    return () => ws?.destroy()
  }, [audioUrl])

  function togglePlay() {
    if (!wsRef.current || !ready) return
    wsRef.current.playPause()
    setPlaying(p => !p)
  }

  // Decorative waveform bars when no audio URL provided
  const DEMO_HEIGHTS = [12,18,24,30,20,36,28,22,16,32,24,18,30,36,20,14,28,36,24,18,12,24,30,18,36,28,22,16,20,30,24,36,18,12,28,20,16,30,24,36,28,14,22,30,18,24,36,20,16,28]
  const PLAYED = Math.floor(DEMO_HEIGHTS.length * 0.28)

  return (
    <div
      className="border rounded-lg p-3"
      style={{ background: '#111', borderColor: 'var(--ac-30)' }}
    >
      {/* Top row */}
      <div className="flex items-center gap-3 mb-3">
        {/* Album art placeholder */}
        <div
          className="flex-shrink-0 flex items-center justify-center rounded"
          style={{ width: 44, height: 44, background: '#1a1a1a', border: '0.5px solid var(--ac-30)' }}
        >
          <span style={{ color: 'var(--ac-40)', fontSize: 18 }}>♪</span>
        </div>

        {/* Track info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: 'var(--ac)' }}>
            {title}
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ac-50)' }}>
            {artist} · {genre} · {duration}
          </p>
        </div>

        {/* Play button */}
        <button
          onClick={togglePlay}
          className="flex-shrink-0 flex items-center justify-center rounded-full border transition-opacity hover:opacity-80"
          style={{
            width: 32,
            height: 32,
            borderColor: 'var(--ac)',
            color: 'var(--ac)',
            background: 'transparent',
            cursor: 'pointer',
          }}
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? '⏸' : '▶'}
        </button>
      </div>

      {/* Waveform — real if audioUrl, decorative otherwise */}
      {audioUrl ? (
        <div ref={waveformRef} style={{ minHeight: 40 }} />
      ) : (
        <div className="flex items-center gap-0.5" style={{ height: 40 }}>
          {DEMO_HEIGHTS.map((h, i) => (
            <div
              key={i}
              className="rounded-sm flex-shrink-0"
              style={{
                width: 3,
                height: h,
                background: i < PLAYED ? 'var(--ac)' : 'var(--ac-20)',
              }}
            />
          ))}
        </div>
      )}

      {/* Time row */}
      <div className="flex justify-between mt-1.5">
        <span className="text-xs" style={{ color: 'var(--ac-40)', fontSize: 10 }}>1:04</span>
        <span className="text-xs" style={{ color: 'var(--ac-40)', fontSize: 10 }}>{duration}</span>
      </div>
    </div>
  )
}
