import type { Metadata } from 'next'
import '../styles/globals.css'
import { ThemeProvider } from '@/lib/theme'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: '$les — Electronic & House Producer',
  description: 'Insert coin. Press play. Feel everything.',
  openGraph: {
    title: '$les',
    description: 'Electronic & House music. Video game soul meets dance floor energy.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
