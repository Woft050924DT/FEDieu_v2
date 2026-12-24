import { apiClient } from '../../../services/apiClient.js'

function buildQuery(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      query.set(key, String(value).trim())
    }
  })
  const qs = query.toString()
  return qs ? `?${qs}` : ''
}

export const storeApi = {
  listCategories: () => apiClient.get('/categories'),
  listProducts: (params) => apiClient.get(`/products${buildQuery(params)}`),
  getProductDetail: (slug) => apiClient.get(`/products/${encodeURIComponent(slug)}`),
  quoteProducts: (items) => apiClient.post('/products/quote', { items }),
  createOrder: (payload, idempotencyKey) =>
    apiClient.post('/orders', payload, {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    }),
  lookupOrder: (code, phone) => apiClient.get(`/orders/lookup${buildQuery({ code, phone })}`),
  listMyOrders: () => apiClient.get('/orders/my'),
}
