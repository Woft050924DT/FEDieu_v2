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

export const adminProductApi = {
  list: (params) => apiClient.get(`/admin/products${buildQuery(params)}`),
  detail: (id) => apiClient.get(`/admin/products/${id}`),
  create: (payload) => apiClient.post('/admin/products', payload),
  update: (id, payload) => apiClient.put(`/admin/products/${id}`, payload),
  updateStock: (id, payload) => apiClient.patch(`/admin/products/${id}/stock`, payload),
  toggleStatus: (id, status) =>
    apiClient.patch(`/admin/products/${id}/status`, status ? { status } : {}),
  remove: (id) => apiClient.delete(`/admin/products/${id}`),
}
