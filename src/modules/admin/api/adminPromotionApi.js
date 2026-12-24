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

export const adminPromotionApi = {
  list: (params) => apiClient.get(`/admin/promotions${buildQuery(params)}`),
  detail: (id) => apiClient.get(`/admin/promotions/${id}`),
  create: (payload) => apiClient.post('/admin/promotions', payload),
  update: (id, payload) => apiClient.put(`/admin/promotions/${id}`, payload),
  toggle: (id) => apiClient.patch(`/admin/promotions/${id}/toggle`),
  remove: (id) => apiClient.delete(`/admin/promotions/${id}`),
  preview: (payload) => apiClient.post('/admin/promotions/preview', payload),
}
