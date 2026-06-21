'use client'

import { useState } from 'react'

const SOCIALS = [
  {
    label: 'instagram',
    handle: '@$les',
    icon: '◈',
    href: 'https://instagram.com',
    desc: 'updates, snippets & behind the scenes',
  },
  {
    label: 'soundcloud',
    handle: '$les',
    icon: '◉',
    href: 'https://soundcloud.com',
    desc: 'free streams & early drops',
  },
  {
    label: 'spotify',
    handle: '$les',
    icon: '▶',
    href: 'https://spotify.com',
    desc: 'all releases on streaming',
  },
]

type Status = 'idle' | 'loading' | 'sent' | 'error'

export default function ContactPage() {
  const [form, setForm]     = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError]   = useState('')

  function update(field: string, val: string) {
    setForm(f => ({ ...f, [field]: val }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) {
      setError('// name, email and message are required'); return
    }
    setError('')
    setStatus('loading')
    try {
      // Wire to backend: POST /contact or a service like Resend / EmailJS
      // await fetch('/api/contact', { method: 'POST', body: JSON.stringify(form) })
      await new Promise(r => setTimeout(r, 1200)) // dev simulation
      setStatus('sent')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch {
      setStatus('error')
      setError('// something went wrong. try again.')
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '9px 12px',
    border: '0.5px solid var(--ac-30)',
    borderRadius: 6,
    background: 'transparent',
    color: 'var(--ac)',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: '0.06em',
    outline: 'none',
    caretColor: 'var(--ac)',
  }

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Header */}
      <div className="px-5 pt-8 pb-6 border-b" style={{ borderColor: 'var(--ac-30)' }}>
        <p className="text-xs mb-1" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// contact</p>
        <h1 className="text-3xl font-medium tracking-widest" style={{ color: 'var(--ac)', letterSpacing: '0.2em' }}>
          get in touch
        </h1>
      </div>

      <div className="grid md:grid-cols-[1fr_260px]" style={{ borderBottom: '0.5px solid var(--ac-30)' }}>

        {/* Left — form */}
        <div className="p-5 border-r" style={{ borderColor: 'var(--ac-30)' }}>
          <p className="text-xs mb-5" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// send a message</p>

          {status === 'sent' ? (
            <div
              className="border rounded-lg p-6 flex flex-col items-center gap-3 text-center"
              style={{ borderColor: 'var(--ac-30)', background: '#0f0f0f', maxWidth: 480 }}
            >
              <span style={{ fontSize: 32, color: 'var(--ac)' }}>✓</span>
              <p className="text-sm font-medium" style={{ color: 'var(--ac)', letterSpacing: '0.08em' }}>message sent</p>
              <p style={{ fontSize: 11, color: 'var(--ac-50)', letterSpacing: '0.05em' }}>
                thanks for reaching out — i&apos;ll get back to you when i can.
              </p>
              <button
                onClick={() => setStatus('idle')}
                className="text-xs px-4 py-1.5 border rounded mt-2 transition-opacity hover:opacity-80"
                style={{ borderColor: 'var(--ac-30)', color: 'var(--ac-50)', background: 'transparent', cursor: 'pointer', fontFamily: 'monospace' }}
              >
                send another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" style={{ maxWidth: 480 }}>
              {/* Name + email row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 10, color: 'var(--ac-40)', letterSpacing: '0.1em' }}>name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => update('name', e.target.value)}
                    placeholder="your name"
                    style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = 'var(--ac)')}
                    onBlur={e => (e.target.style.borderColor = 'var(--ac-30)')}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label style={{ fontSize: 10, color: 'var(--ac-40)', letterSpacing: '0.1em' }}>email *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => update('email', e.target.value)}
                    placeholder="your@email.com"
                    style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = 'var(--ac)')}
                    onBlur={e => (e.target.style.borderColor = 'var(--ac-30)')}
                  />
                </div>
              </div>

              {/* Subject */}
              <div className="flex flex-col gap-1.5">
                <label style={{ fontSize: 10, color: 'var(--ac-40)', letterSpacing: '0.1em' }}>subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={e => update('subject', e.target.value)}
                  placeholder="collab, booking, general..."
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = 'var(--ac)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--ac-30)')}
                />
              </div>

              {/* Message */}
              <div className="flex flex-col gap-1.5">
                <label style={{ fontSize: 10, color: 'var(--ac-40)', letterSpacing: '0.1em' }}>message *</label>
                <textarea
                  value={form.message}
                  onChange={e => update('message', e.target.value)}
                  placeholder="what's on your mind..."
                  rows={6}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.7 }}
                  onFocus={e => (e.target.style.borderColor = 'var(--ac)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--ac-30)')}
                />
                <p style={{ fontSize: 9, color: 'var(--ac-30)', letterSpacing: '0.06em', textAlign: 'right' }}>
                  {form.message.length} chars
                </p>
              </div>

              {/* Error */}
              {error && (
                <p style={{ fontSize: 10, color: '#ff4444', letterSpacing: '0.06em' }}>{error}</p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'loading'}
                className="text-xs py-2.5 rounded border transition-opacity hover:opacity-80"
                style={{
                  background: 'var(--ac)',
                  color: '#0a0a0a',
                  borderColor: 'var(--ac)',
                  cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                  opacity: status === 'loading' ? 0.6 : 1,
                  fontFamily: 'monospace',
                  letterSpacing: '0.08em',
                  fontWeight: 500,
                }}
              >
                {status === 'loading' ? '// sending...' : '⊕ send message'}
              </button>
            </form>
          )}
        </div>

        {/* Right — socials */}
        <div className="p-5 flex flex-col gap-5" style={{ background: '#050505' }}>
          <p className="text-xs" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// find me online</p>

          <div className="flex flex-col gap-3">
            {SOCIALS.map(s => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="border rounded-lg p-3 flex gap-3 items-start transition-colors"
                style={{
                  borderColor: 'var(--ac-20)',
                  background: '#0f0f0f',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--ac-50)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--ac-20)')}
              >
                <span style={{ fontSize: 18, color: 'var(--ac-50)', flexShrink: 0, marginTop: 1 }}>{s.icon}</span>
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--ac)', letterSpacing: '0.06em' }}>
                    {s.label}
                  </p>
                  <p style={{ fontSize: 10, color: 'var(--ac-50)', marginTop: 1, letterSpacing: '0.04em' }}>{s.handle}</p>
                  <p style={{ fontSize: 10, color: 'var(--ac-30)', marginTop: 3, letterSpacing: '0.04em', lineHeight: 1.5 }}>{s.desc}</p>
                </div>
              </a>
            ))}
          </div>

          {/* Note */}
          <div
            className="border rounded-lg p-3 mt-auto"
            style={{ borderColor: 'var(--ac-20)', background: '#0f0f0f' }}
          >
            <p style={{ fontSize: 10, color: 'var(--ac-40)', lineHeight: 1.7, letterSpacing: '0.04em' }}>
              // for collabs, bookings or just to say hi — the form is the fastest way to reach me. i read everything.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
