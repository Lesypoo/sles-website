import Hero from '@/components/ui/Hero'
import TrackPlayer from '@/components/ui/TrackPlayer'
import ArcadeGame from '@/components/game/ArcadeGame'
import QuickNav from '@/components/ui/QuickNav'

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <Hero />

      {/* Main body — two column on md+ */}
      <div
        className="grid md:grid-cols-[1fr_300px]"
        style={{ borderBottom: '0.5px solid var(--ac-30)' }}
      >
        {/* Left column */}
        <div style={{ borderRight: '0.5px solid var(--ac-30)' }}>
          {/* Featured track */}
          <section
            className="p-4"
            style={{ borderBottom: '0.5px solid var(--ac-30)' }}
          >
            <p className="text-xs mb-3" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>
              // now playing
            </p>
            <TrackPlayer
              title="level select (feat. dawn)"
              artist="$les"
              genre="electronic house"
              duration="3:42"
              // audioUrl="/audio/level-select.mp3"  ← add your S3/public URL here
            />
          </section>

          {/* Quick nav */}
          <section className="p-4">
            <QuickNav />
          </section>
        </div>

        {/* Right column — arcade */}
        <div className="p-3" style={{ background: '#050505' }}>
          <ArcadeGame />
        </div>
      </div>
    </div>
  )
}
