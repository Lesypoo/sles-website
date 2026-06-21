'use client'

import { useState } from 'react'
import { useTheme } from '@/lib/theme'

const SOCIAL_LINKS = [
  { label: 'soundcloud', href: 'https://soundcloud.com' },
  { label: 'spotify',    href: 'https://spotify.com' },
  { label: 'instagram',  href: 'https://instagram.com' },
]

export default function Footer() {
  const { palette, toggleColor } = useTheme()
  const [adminOpen, setAdminOpen] = useState(false)

  return (
    <footer
      className="border-t px-4 py-3"
      style={{ borderColor: 'var(--ac-30)', background: 'var(--bg)' }}
    >
      <div className="flex items-start justify-between flex-wrap gap-3">
        <p className="text-xs" style={{ color: 'var(--ac-30)', letterSpacing: '0.07em' }}>
          © 2026 $les · all rights reserved
        </p>

        {/* Admin panel */}
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={() => setAdminOpen(o => !o)}
            className="text-xs px-2 py-1 border rounded"
            style={{
              color: 'var(--ac-30)',
              borderColor: 'var(--ac-20)',
              background: 'transparent',
              cursor: 'pointer',
              letterSpacing: '0.07em',
            }}
          >
            admin panel
          </button>

          {adminOpen && (
            <div
              className="p-3 border rounded-lg"
              style={{
                background: '#0f0f0f',
                borderColor: 'var(--ac-30)',
                minWidth: 220,
              }}
            >
              <p className="text-xs mb-2" style={{ color: 'var(--ac-50)', letterSpacing: '0.12em' }}>
                // color availability
              </p>
              <div className="flex gap-3 flex-wrap">
                {palette.map(color => (
                  <div key={color.id} className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => toggleColor(color.id)}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: color.hex,
                        border: color.enabled ? '2px solid #fff' : '1.5px solid #333',
                        cursor: 'pointer',
                        opacity: color.enabled ? 1 : 0.3,
                      }}
                      title={`Toggle ${color.label}`}
                      aria-label={`${color.enabled ? 'Disable' : 'Enable'} ${color.label}`}
                    />
                    <span className="text-xs" style={{ color: color.enabled ? color.hex : '#444', fontSize: 9 }}>
                      {color.enabled ? 'on' : 'off'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Social links */}
        <div className="flex gap-4">
          {SOCIAL_LINKS.map(link => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs transition-colors hover:opacity-100"
              style={{ color: 'var(--ac-50)', letterSpacing: '0.07em' }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
