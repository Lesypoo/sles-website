export type ProductType = 'digital' | 'merch'

export interface StoreProduct {
  id: string
  name: string
  description: string
  price: number
  product_type: ProductType
  cover_url?: string
  in_stock: boolean
  sizes?: string[]    // merch only
}

export const PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-001',
    name: 'level select EP',
    description: '5-track debut EP. electronic house with video game soul.',
    price: 7.99,
    product_type: 'digital',
    in_stock: true,
  },
  {
    id: 'prod-002',
    name: 'warp zone (single)',
    description: 'standalone single. dark electronic, fast tempo.',
    price: 1.99,
    product_type: 'digital',
    in_stock: true,
  },
  {
    id: 'prod-003',
    name: '$les arcade tee',
    description: 'oversized tee. pixel art logo on chest. 100% cotton.',
    price: 34.99,
    product_type: 'merch',
    in_stock: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  },
  {
    id: 'prod-004',
    name: 'insert coin hoodie',
    description: 'heavy pullover hoodie. green-on-black arcade print.',
    price: 59.99,
    product_type: 'merch',
    in_stock: true,
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'prod-005',
    name: 'coin rush (single)',
    description: 'house track. 5 minutes of pure dancefloor energy.',
    price: 1.99,
    product_type: 'digital',
    in_stock: true,
  },
  {
    id: 'prod-006',
    name: '$les sticker pack',
    description: '6 vinyl stickers. pixel art, arcade-themed.',
    price: 8.99,
    product_type: 'merch',
    in_stock: true,
  },
]
