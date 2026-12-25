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

export const adminOrderApi = {
  list: (params) => apiClient.get(`/admin/orders${buildQuery(params)}`),
  summary: () => apiClient.get('/admin/orders/summary'),
  revenue: (range = '7d') => apiClient.get(`/admin/orders/revenue${buildQuery({ range })}`),
  detail: (id) => apiClient.get(`/admin/orders/${id}`),
  create: (payload) => apiClient.post('/admin/orders', payload),
  updateStatus: (id, payload) => apiClient.patch(`/admin/orders/${id}/status`, payload),
  togglePayment: (id, paymentStatus) =>
    apiClient.patch(`/admin/orders/${id}/payment`, paymentStatus ? { paymentStatus } : {}),
  restoreStock: (id) => apiClient.patch(`/admin/orders/${id}/restore-stock`),
}
