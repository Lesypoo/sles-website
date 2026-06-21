'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTheme } from '@/lib/theme'

const NAV_LINKS = [
  { href: '/',             label: 'home' },
  { href: '/music',        label: 'music' },
  { href: '/store',        label: 'store' },
  { href: '/early-access', label: 'early access' },
  { href: '/about',        label: 'about' },
  { href: '/contact',      label: 'contact' },
]

export default function Navbar() {
  const { palette, activeColor, setActiveColor } = useTheme()
  const pathname = usePathname()
  const enabledColors = palette.filter(c => c.enabled)

  return (
    <nav
      className="flex items-center justify-between px-4 py-3 border-b"
      style={{
        background: 'var(--bg)',
        borderColor: 'var(--ac-30)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      {/* Logo + palette switcher */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="text-lg font-medium tracking-widest"
          style={{ color: 'var(--ac)', letterSpacing: '0.15em' }}
        >
          $LES
        </Link>

        {/* Color palette dots */}
        <div className="flex items-center gap-1.5" aria-label="Theme color picker">
          {enabledColors.map(color => (
            <button
              key={color.id}
              onClick={() => setActiveColor(color.id)}
              title={color.label}
              aria-label={`Switch to ${color.label} theme`}
              className="transition-transform hover:scale-110"
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: color.hex,
                border: color.id === activeColor.id
                  ? '2px solid #fff'
                  : '1.5px solid transparent',
                cursor: 'pointer',
                outline: 'none',
              }}
            />
          ))}
        </div>
      </div>

      {/* Nav links */}
      <div className="hidden md:flex items-center gap-5">
        {NAV_LINKS.map(link => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs tracking-wider transition-colors"
              style={{
                color: isActive ? 'var(--ac)' : 'var(--ac-50)',
                letterSpacing: '0.08em',
              }}
            >
              {link.label}
            </Link>
          )
        })}
      </div>

      {/* Mobile menu icon (placeholder — wire up state later) */}
      <button
        className="md:hidden text-xs"
        style={{ color: 'var(--ac-50)' }}
        aria-label="Open menu"
      >
        &#9776;
      </button>
    </nav>
  )
}
