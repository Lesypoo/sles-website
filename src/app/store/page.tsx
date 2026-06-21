'use client'

import { useState, useMemo } from 'react'
import ProductCard from '@/components/ui/ProductCard'
import { PRODUCTS, StoreProduct } from '@/lib/products'

type Filter = 'all' | 'digital' | 'merch'

export default function StorePage() {
  const [filter, setFilter]       = useState<Filter>('all')
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [toast, setToast]         = useState<string | null>(null)

  const filtered = useMemo(() =>
    filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.product_type === filter),
    [filter]
  )

  async function handleBuy(product: StoreProduct, size?: string) {
    setLoadingId(product.id)
    try {
      // In production: call api.checkout() and redirect to Stripe
      // const { session_url } = await api.checkout(
      //   product.id, size ?? null,
      //   window.location.origin + '/store/success',
      //   window.location.origin + '/store',
      // )
      // window.location.href = session_url

      // Dev: simulate checkout delay
      await new Promise(r => setTimeout(r, 1200))
      showToast(`redirecting to checkout for "${product.name}"…`)
    } catch (err: any) {
      showToast(err.message ?? 'checkout failed')
    } finally {
      setLoadingId(null)
    }
  }

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 3500)
  }

  const filterBtns: { label: string; value: Filter }[] = [
    { label: 'all',     value: 'all'     },
    { label: 'digital', value: 'digital' },
    { label: 'merch',   value: 'merch'   },
  ]

  return (
    <div style={{ minHeight: '100vh' }}>

      {/* Header */}
      <div className="px-5 pt-8 pb-5 border-b" style={{ borderColor: 'var(--ac-30)' }}>
        <p className="text-xs mb-1" style={{ color: 'var(--ac-40)', letterSpacing: '0.18em' }}>// store</p>
        <h1 className="text-3xl font-medium tracking-widest mb-5" style={{ color: 'var(--ac)', letterSpacing: '0.2em' }}>
          shop
        </h1>

        {/* Filter tabs */}
        <div className="flex gap-2">
          {filterBtns.map(btn => (
            <button
              key={btn.value}
              onClick={() => setFilter(btn.value)}
              className="text-xs px-4 py-1.5 rounded border transition-colors"
              style={{
                background: filter === btn.value ? 'var(--ac)' : 'transparent',
                color: filter === btn.value ? '#0a0a0a' : 'var(--ac-50)',
                borderColor: filter === btn.value ? 'var(--ac)' : 'var(--ac-30)',
                cursor: 'pointer',
                fontFamily: 'monospace',
                letterSpacing: '0.08em',
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <p className="mt-2" style={{ fontSize: 10, color: 'var(--ac-30)', letterSpacing: '0.08em' }}>
          {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {/* Product grid */}
      <div className="p-5">
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
          {filtered.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onBuy={handleBuy}
              loading={loadingId === product.id}
            />
          ))}
        </div>
      </div>

      {/* Stripe notice */}
      <div className="px-5 pb-6">
        <div
          className="border rounded-lg px-4 py-3 flex items-start gap-3"
          style={{ borderColor: 'var(--ac-20)', background: '#0f0f0f' }}
        >
          <span style={{ color: 'var(--ac-40)', flexShrink: 0 }}>⊘</span>
          <p style={{ fontSize: 10, color: 'var(--ac-40)', lineHeight: 1.6 }}>
            payments powered by stripe · digital downloads delivered instantly after purchase ·
            merch ships within 5–7 business days · all sales final
          </p>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-lg border text-xs"
          style={{
            background: '#0a0a0a',
            borderColor: 'var(--ac-50)',
            color: 'var(--ac)',
            fontFamily: 'monospace',
            letterSpacing: '0.07em',
            zIndex: 100,
            whiteSpace: 'nowrap',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  )
}
