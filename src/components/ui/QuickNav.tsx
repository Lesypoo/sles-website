import Link from 'next/link'

const CARDS = [
  { href: '/music',        icon: '◈', label: 'music',        sub: 'all releases'    },
  { href: '/store',        icon: '⊕', label: 'store',        sub: 'buy albums'      },
  { href: '/early-access', icon: '⊘', label: 'early access', sub: 'fan sneak peeks' },
  { href: '/about',        icon: '◉', label: 'about',        sub: 'the story'       },
]

export default function QuickNav() {
  return (
    <div>
      <p className="text-xs mb-3" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// explore</p>
      <div className="grid grid-cols-2 gap-2">
        {CARDS.map(card => (
          <Link key={card.href} href={card.href}>
            <div
              className="border rounded-lg p-3 cursor-pointer transition-colors"
              style={{ background: '#111', borderColor: 'var(--ac-30)' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--ac)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--ac-30)')}
            >
              <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--ac)' }}>
                <span className="mr-1.5">{card.icon}</span>{card.label}
              </p>
              <p style={{ fontSize: 10, color: 'var(--ac-50)' }}>{card.sub}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
