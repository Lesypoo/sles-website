const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('sles_token')
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail ?? 'Request failed')
  }
  return res.json()
}

export const api = {
  // Auth
  register:    (email: string, password: string) =>
    apiFetch<{ access_token: string }>('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login:       (email: string, password: string) =>
    apiFetch<{ access_token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  googleAuth:  (token: string) =>
    apiFetch<{ access_token: string }>('/auth/google', { method: 'POST', body: JSON.stringify({ token }) }),
  me:          () => apiFetch<any>('/auth/me'),

  // Tracks
  getTracks:   (genre?: string) => apiFetch<any[]>(`/tracks${genre ? `?genre=${genre}` : ''}`),
  getTrack:    (id: string)     => apiFetch<any>(`/tracks/${id}`),

  // Store
  getProducts: (type?: string)  => apiFetch<any[]>(`/store/products${type ? `?product_type=${type}` : ''}`),
  getProduct:  (id: string)     => apiFetch<any>(`/store/products/${id}`),
  checkout:    (product_id: string, size: string | null, success_url: string, cancel_url: string) =>
    apiFetch<{ session_url: string }>('/store/checkout', {
      method: 'POST',
      body: JSON.stringify({ product_id, size, success_url, cancel_url }),
    }),
  myOrders:    () => apiFetch<any[]>('/store/orders'),
  downloadLink:(order_id: string) => apiFetch<{ download_url: string }>(`/store/orders/${order_id}/download`),

  // Early access
  earlyTracks: () => apiFetch<any[]>('/early-access/tracks'),
}
