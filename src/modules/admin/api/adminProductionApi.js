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

export const adminProductionApi = {
  list: (params) => apiClient.get(`/admin/production-batches${buildQuery(params)}`),
  detail: (id) => apiClient.get(`/admin/production-batches/${id}`),
  create: (payload) => apiClient.post('/admin/production-batches', payload),
  cancel: (id, reason) => apiClient.patch(`/admin/production-batches/${id}/cancel`, { reason }),
}
