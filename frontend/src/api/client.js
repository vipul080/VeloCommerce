// Empty in development (the Vite proxy forwards /api); set VITE_API_BASE_URL
// for a production build served from a different origin than the backend.
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''
const TOKEN_KEY = 'velo.token'

export class ApiError extends Error {
  status

  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** Returns true when the JWT's exp claim is in the past (or unreadable). */
export function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()
  } catch {
    return true
  }
}

let onUnauthorized = () => {}

/** Registered by AuthProvider so an expired or rejected token logs the user out. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

async function request(path, init = {}) {
  const headers = new Headers(init.headers)
  const token = tokenStore.get()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body) headers.set('Content-Type', 'application/json')

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?')
  }

  if (!response.ok) {
    let message = response.statusText || `Request failed (${response.status})`
    try {
      const body = await response.json()
      if (body?.message) message = body.message
    } catch {
      // body was empty or not JSON
    }
    // Spring Security answers 403 when the token is missing or invalid.
    if (token && (response.status === 401 || (response.status === 403 && isTokenExpired(token)))) {
      onUnauthorized()
      message = 'Your session has expired. Please log in again.'
    } else if (response.status === 403) {
      message = "You don't have permission to do that."
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return undefined
  const text = await response.text()
  return text ? JSON.parse(text) : undefined
}

const json = (body) => JSON.stringify(body)

export const api = {
  login: (body) => request('/api/users/login', { method: 'POST', body: json(body) }),
  demoLogin: () => request('/api/users/demo-login', { method: 'POST' }),
  register: (body) => request('/api/users/register', { method: 'POST', body: json(body) }),
  me: () => request('/api/users/me'),

  products: ({ page = 0, size = 12, sort, category } = {}) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) })
    if (sort) params.set('sort', sort)
    if (category) params.set('category', category)
    return request(`/api/products?${params}`)
  },
  product: (id) => request(`/api/products/${id}`),
  createProduct: (body) => request('/api/products', { method: 'POST', body: json(body) }),
  updateProduct: (id, body) => request(`/api/products/${id}`, { method: 'PUT', body: json(body) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),

  cart: () => request('/api/cart'),
  addToCart: (productId, quantity) =>
    request('/api/cart/items', { method: 'POST', body: json({ productId, quantity }) }),
  updateCartItem: (productId, quantity) =>
    request(`/api/cart/items/${productId}?quantity=${quantity}`, { method: 'PUT' }),
  removeFromCart: (productId) => request(`/api/cart/items/${productId}`, { method: 'DELETE' }),

  placeOrder: () => request('/api/orders', { method: 'POST' }),
  myOrders: () => request('/api/orders'),
  cancelOrder: (orderId) => request(`/api/orders/${orderId}`, { method: 'DELETE' }),
  allOrders: () => request('/api/orders/admin'),
  updateOrderStatus: (orderId, status) =>
    request(`/api/orders/${orderId}/status`, { method: 'PUT', body: json({ status }) }),
}

export function errorMessage(error) {
  return error instanceof Error ? error.message : 'Something went wrong'
}
