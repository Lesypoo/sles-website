'use client'

import { useState } from 'react'
import { StoreProduct } from '@/lib/products'

interface ProductCardProps {
  product: StoreProduct
  onBuy: (product: StoreProduct, size?: string) => void
  loading?: boolean
}

export default function ProductCard({ product, onBuy, loading }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const isDigital = product.product_type === 'digital'
  const needsSize = !isDigital && !!product.sizes?.length

  function handleBuy() {
    if (needsSize && !selectedSize) return
    onBuy(product, selectedSize ?? undefined)
  }

  return (
    <div
      className="border rounded-lg overflow-hidden flex flex-col"
      style={{ background: '#0f0f0f', borderColor: 'var(--ac-20)' }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--ac-50)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--ac-20)')}
    >
      {/* Cover / placeholder */}
      <div
        className="flex flex-col items-center justify-center gap-2"
        style={{ height: 130, background: '#1a1a1a', borderBottom: '0.5px solid var(--ac-20)' }}
      >
        {product.cover_url
          ? <img src={product.cover_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : (
            <>
              <span style={{ fontSize: 32, color: 'var(--ac-30)' }}>
                {isDigital ? '♪' : '◈'}
              </span>
              <div
                className="px-2 py-0.5 rounded text-xs"
                style={{ background: '#0a0a0a', color: 'var(--ac-40)', border: '0.5px solid var(--ac-20)', fontSize: 9, letterSpacing: '0.1em' }}
              >
                {isDigital ? 'digital' : 'merch'}
              </div>
            </>
          )
        }
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-2 flex-1">
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--ac)', letterSpacing: '0.04em' }}>
            {product.name}
          </p>
          <p className="mt-1" style={{ fontSize: 10, color: 'var(--ac-50)', lineHeight: 1.5 }}>
            {product.description}
          </p>
        </div>

        {/* Size selector — merch only */}
        {needsSize && (
          <div>
            <p style={{ fontSize: 9, color: 'var(--ac-40)', letterSpacing: '0.1em', marginBottom: 5 }}>
              select size
            </p>
            <div className="flex gap-1.5 flex-wrap">
              {product.sizes!.map(size => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className="rounded text-xs transition-colors"
                  style={{
                    padding: '3px 8px',
                    border: '0.5px solid',
                    borderColor: selectedSize === size ? 'var(--ac)' : 'var(--ac-30)',
                    background: selectedSize === size ? 'var(--ac)' : 'transparent',
                    color: selectedSize === size ? '#0a0a0a' : 'var(--ac-50)',
                    cursor: 'pointer',
                    fontFamily: 'monospace',
                    fontSize: 10,
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Price + buy */}
        <div className="flex items-center justify-between mt-auto pt-1">
          <span className="text-sm font-medium" style={{ color: 'var(--ac)', letterSpacing: '0.06em' }}>
            ${product.price.toFixed(2)}
          </span>
          <button
            onClick={handleBuy}
            disabled={loading || (needsSize && !selectedSize)}
            className="text-xs px-3 py-1.5 rounded border transition-opacity"
            style={{
              background: 'var(--ac)',
              color: '#0a0a0a',
              borderColor: 'var(--ac)',
              cursor: loading || (needsSize && !selectedSize) ? 'not-allowed' : 'pointer',
              opacity: loading || (needsSize && !selectedSize) ? 0.5 : 1,
              fontFamily: 'monospace',
              letterSpacing: '0.06em',
            }}
          >
            {loading ? '...' : isDigital ? '⊕ buy & download' : '⊕ buy'}
          </button>
        </div>

        {/* Free stream note — digital only */}
        {isDigital && (
          <p style={{ fontSize: 9, color: 'var(--ac-30)', letterSpacing: '0.06em' }}>
            ▶ free to stream on music page
          </p>
        )}
      </div>
    </div>
  )
}
