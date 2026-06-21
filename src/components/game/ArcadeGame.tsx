'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useTheme } from '@/lib/theme'

const W = 560
const H = 150
const GROUND_Y = H - 30
const DURATION_MS = 60_000

interface Obstacle { x: number; y: number; w: number; h: number }
interface Player   { x: number; y: number; w: number; h: number; vy: number; onGround: boolean }

type GameState = 'idle' | 'running' | 'dead' | 'won'

export default function ArcadeGame() {
  const canvasRef   = useRef<HTMLCanvasElement>(null)
  const stateRef    = useRef<GameState>('idle')
  const playerRef   = useRef<Player>({ x: 50, y: GROUND_Y, w: 16, h: 20, vy: 0, onGround: true })
  const obstaclesRef = useRef<Obstacle[]>([])
  const elapsedRef  = useRef(0)
  const lastTimeRef = useRef(0)
  const obsTickRef  = useRef(0)
  const animRef     = useRef<number>(0)
  const scoreRef    = useRef(0)

  const [gameState, setGameState] = useState<GameState>('idle')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const { activeColor } = useTheme()

  function resetRefs() {
    playerRef.current   = { x: 50, y: GROUND_Y, w: 16, h: 20, vy: 0, onGround: true }
    obstaclesRef.current = []
    elapsedRef.current  = 0
    lastTimeRef.current = 0
    obsTickRef.current  = 0
    scoreRef.current    = 0
  }

  const jump = useCallback(() => {
    if (stateRef.current !== 'running') return
    const p = playerRef.current
    if (p.onGround) { p.vy = -9; p.onGround = false }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [jump])

  function startGame() {
    resetRefs()
    stateRef.current = 'running'
    setGameState('running')
    setScore(0)
    setTimeLeft(60)
    cancelAnimationFrame(animRef.current)
    animRef.current = requestAnimationFrame(loop)
  }

  function loop(ts: number) {
    if (stateRef.current !== 'running') return
    if (!lastTimeRef.current) lastTimeRef.current = ts
    const dt = ts - lastTimeRef.current
    lastTimeRef.current = ts
    elapsedRef.current += dt

    const progress = Math.min(elapsedRef.current / DURATION_MS, 1)
    const speed = 3 + progress * 4

    // Physics
    const p = playerRef.current
    p.vy += 0.55
    p.y  += p.vy
    if (p.y >= GROUND_Y) { p.y = GROUND_Y; p.vy = 0; p.onGround = true }

    // Spawn obstacles
    obsTickRef.current += dt
    const interval = Math.max(900, 1800 - progress * 700)
    if (obsTickRef.current > interval) {
      obsTickRef.current = 0
      const h = 14 + Math.random() * 18
      const w = 10 + Math.random() * 8
      obstaclesRef.current.push({ x: W + 10, y: GROUND_Y + p.h - h, w, h })
    }
    obstaclesRef.current.forEach(o => { o.x -= speed })
    obstaclesRef.current = obstaclesRef.current.filter(o => o.x + o.w > 0)

    // Collision
    let hit = false
    for (const o of obstaclesRef.current) {
      if (p.x + p.w - 4 > o.x + 2 && p.x + 4 < o.x + o.w - 2 &&
          p.y + p.h - 2 > o.y + 2 && p.y + 2 < o.y + o.h - 2) {
        hit = true; break
      }
    }

    scoreRef.current = Math.round(elapsedRef.current / 100)
    const tl = Math.max(0, 60 - Math.round(elapsedRef.current / 1000))
    setScore(scoreRef.current)
    setTimeLeft(tl)

    draw(progress)

    if (hit) {
      stateRef.current = 'dead'
      setGameState('dead')
      return
    }
    if (elapsedRef.current >= DURATION_MS) {
      stateRef.current = 'won'
      setGameState('won')
      return
    }

    animRef.current = requestAnimationFrame(loop)
  }

  function draw(progress: number) {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const hex = activeColor.hex
    const p = playerRef.current

    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, W, H)

    // Grid
    ctx.strokeStyle = hex + '18'
    ctx.lineWidth = 0.5
    for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
    for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

    // Ground
    ctx.fillStyle = hex + '60'
    ctx.fillRect(0, GROUND_Y + p.h, W, 1)
    ctx.fillStyle = hex + '15'
    ctx.fillRect(0, GROUND_Y + p.h + 1, W, H - GROUND_Y - p.h - 1)

    // Obstacles
    obstaclesRef.current.forEach(o => {
      ctx.fillStyle = hex
      ctx.fillRect(Math.round(o.x), Math.round(o.y), o.w, o.h)
      ctx.fillStyle = '#0a0a0a'
      for (let px = o.x + 2; px < o.x + o.w - 2; px += 4) {
        ctx.fillRect(Math.round(px), Math.round(o.y) + 2, 2, 2)
      }
    })

    // Player
    ctx.fillStyle = hex
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h)
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(Math.round(p.x) + p.w - 5, Math.round(p.y) + 4, 3, 3)
    if (p.onGround) {
      const lp = Math.sin(elapsedRef.current * 0.015) > 0
      ctx.fillStyle = hex
      ctx.fillRect(Math.round(p.x) + 2,      Math.round(p.y) + p.h, 4, lp ? 5 : 3)
      ctx.fillRect(Math.round(p.x) + p.w - 6, Math.round(p.y) + p.h, 4, lp ? 3 : 5)
    }

    // Timer HUD
    const tl = Math.max(0, 60 - Math.round(elapsedRef.current / 1000))
    ctx.fillStyle = hex + '90'
    ctx.font = '10px monospace'
    ctx.fillText(':' + String(tl).padStart(2, '0'), W - 32, 16)
  }

  // Redraw canvas when color changes mid-game
  useEffect(() => {
    if (gameState === 'running') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, W, H)
  }, [activeColor, gameState])

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// arcade</p>

      {/* Canvas */}
      <div
        className="relative border rounded-lg overflow-hidden"
        style={{ background: '#000', borderColor: 'var(--ac-30)' }}
      >
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          style={{ display: 'block', width: '100%', height: 'auto', cursor: 'pointer' }}
          onClick={gameState === 'running' ? jump : startGame}
        />

        {/* Overlay */}
        {gameState !== 'running' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2" style={{ background: '#000' }}>
            <p className="text-sm font-medium tracking-widest" style={{ color: 'var(--ac)', letterSpacing: '0.1em' }}>
              {gameState === 'idle' ? '$LES RUNNER'
               : gameState === 'won' ? 'YOU WIN!'
               : 'GAME OVER'}
            </p>
            <p className="text-xs" style={{ color: 'var(--ac-50)', fontSize: 10 }}>
              {gameState === 'idle' ? 'survive 60 seconds'
               : `score: ${score}`}
            </p>
            <button
              onClick={startGame}
              className="text-xs px-4 py-1.5 border rounded transition-opacity hover:opacity-80"
              style={{ color: 'var(--ac)', borderColor: 'var(--ac)', background: 'transparent', cursor: 'pointer', letterSpacing: '0.07em' }}
            >
              {gameState === 'idle' ? '▶ play' : '↺ play again'}
            </button>
          </div>
        )}
      </div>

      {/* HUD */}
      <div className="flex justify-between text-xs" style={{ color: 'var(--ac-50)', fontSize: 10, letterSpacing: '0.07em' }}>
        <span>score: {score}</span>
        <span>time: {timeLeft}s</span>
      </div>

      {/* GBA Controller */}
      <GBAController onJump={jump} onStart={startGame} gameState={gameState} />
    </div>
  )
}

function GBAController({ onJump, onStart, gameState }: {
  onJump: () => void
  onStart: () => void
  gameState: GameState
}) {
  function handleAction(fn: () => void) {
    return {
      onMouseDown: fn,
      onTouchStart: (e: React.TouchEvent) => { e.preventDefault(); fn() },
    }
  }

  const btnStyle = (color?: string): React.CSSProperties => ({
    width: 24,
    height: 24,
    borderRadius: '50%',
    border: `0.5px solid ${color ?? 'var(--ac-40)'}`,
    background: '#1a1a1a',
    color: color ?? 'var(--ac-50)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: 10,
    fontFamily: 'monospace',
    userSelect: 'none',
  })

  const miniBtn: React.CSSProperties = {
    width: 20,
    height: 7,
    borderRadius: 4,
    border: '0.5px solid var(--ac-20)',
    background: '#1a1a1a',
    cursor: 'pointer',
  }

  return (
    <div
      className="rounded-xl p-3 border"
      style={{ background: '#111', borderColor: 'var(--ac-30)' }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs" style={{ color: 'var(--ac-30)', letterSpacing: '0.14em', fontSize: 9 }}>// controls</span>
        <span className="text-xs" style={{ color: 'var(--ac-30)', fontSize: 9 }}>GBA-01</span>
      </div>

      <div className="flex items-center justify-between px-1">
        {/* D-pad */}
        <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, transform: 'translateY(-50%)', width: '100%', height: '33%', background: '#1e1e1e', borderRadius: 3, border: '0.5px solid var(--ac-20)' }} />
          <div style={{ position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)', height: '100%', width: '33%', background: '#1e1e1e', borderRadius: 3, border: '0.5px solid var(--ac-20)' }} />
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '33%', height: '33%', background: '#1a1a1a', borderRadius: 2, zIndex: 2 }} />
          {/* Up — jump */}
          <button
            {...handleAction(onJump)}
            aria-label="Jump"
            style={{ position: 'absolute', top: 2, left: '50%', transform: 'translateX(-50%)', width: '33%', height: '33%', background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ac-40)', fontSize: 10 }}
          >▲</button>
          <button aria-label="Down"  style={{ position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)', width: '33%', height: '33%', background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ac-30)', fontSize: 10 }}>▼</button>
          <button aria-label="Left"  style={{ position: 'absolute', left: 2, top: '50%', transform: 'translateY(-50%)', width: '33%', height: '33%', background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ac-30)', fontSize: 10 }}>◀</button>
          <button aria-label="Right" style={{ position: 'absolute', right: 2, top: '50%', transform: 'translateY(-50%)', width: '33%', height: '33%', background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ac-30)', fontSize: 10 }}>▶</button>
        </div>

        {/* Select / Start */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex gap-2">
            <button style={miniBtn} aria-label="Select" />
            <button
              {...handleAction(gameState !== 'running' ? onStart : () => {})}
              style={{ ...miniBtn, opacity: gameState !== 'running' ? 1 : 0.4 }}
              aria-label="Start"
            />
          </div>
          <div className="flex gap-3" style={{ fontSize: 8, color: 'var(--ac-30)' }}>
            <span>select</span><span>start</span>
          </div>
        </div>

        {/* A / B buttons */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex gap-2 items-center">
            <button {...handleAction(onJump)} style={btnStyle()} aria-label="B">B</button>
            <button {...handleAction(onJump)} style={btnStyle('var(--ac)')} aria-label="A">A</button>
          </div>
          <div className="flex gap-4" style={{ fontSize: 8, color: 'var(--ac-30)', paddingLeft: 4 }}>
            <span>B</span><span>A</span>
          </div>
        </div>
      </div>
    </div>
  )
}
