'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export interface ThemeColor {
  id: string
  label: string
  hex: string
  rgb: string
  enabled: boolean
}

export const PALETTE: ThemeColor[] = [
  { id: 'green',  label: 'green',  hex: '#39ff14', rgb: '57,255,20',    enabled: true  },
  { id: 'red',    label: 'red',    hex: '#ff2222', rgb: '255,34,34',    enabled: true  },
  { id: 'blue',   label: 'blue',   hex: '#00aaff', rgb: '0,170,255',    enabled: true  },
  { id: 'cyan',   label: 'cyan',   hex: '#00fff0', rgb: '0,255,240',    enabled: false },
  { id: 'amber',  label: 'amber',  hex: '#ffaa00', rgb: '255,170,0',    enabled: false },
  { id: 'pink',   label: 'pink',   hex: '#ff44cc', rgb: '255,68,204',   enabled: false },
  { id: 'white',  label: 'white',  hex: '#f0f0f0', rgb: '240,240,240',  enabled: false },
  { id: 'purple', label: 'purple', hex: '#bb44ff', rgb: '187,68,255',   enabled: false },
]

interface ThemeContextValue {
  palette: ThemeColor[]
  activeColor: ThemeColor
  setActiveColor: (id: string) => void
  toggleColor: (id: string) => void  // admin only
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [palette, setPalette] = useState<ThemeColor[]>(PALETTE)
  const [activeId, setActiveId] = useState('green')

  const activeColor = palette.find(c => c.id === activeId) ?? palette[0]

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--ac', activeColor.hex)
    root.style.setProperty('--ac-rgb', activeColor.rgb)
    root.style.setProperty('--ac-50', `rgba(${activeColor.rgb},0.5)`)
    root.style.setProperty('--ac-40', `rgba(${activeColor.rgb},0.4)`)
    root.style.setProperty('--ac-30', `rgba(${activeColor.rgb},0.3)`)
    root.style.setProperty('--ac-20', `rgba(${activeColor.rgb},0.2)`)
    root.style.setProperty('--ac-10', `rgba(${activeColor.rgb},0.1)`)
  }, [activeColor])

  function setActiveColor(id: string) {
    const color = palette.find(c => c.id === id)
    if (color?.enabled) setActiveId(id)
  }

  function toggleColor(id: string) {
    setPalette(prev => prev.map(c => c.id === id ? { ...c, enabled: !c.enabled } : c))
  }

  return (
    <ThemeContext.Provider value={{ palette, activeColor, setActiveColor, toggleColor }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
