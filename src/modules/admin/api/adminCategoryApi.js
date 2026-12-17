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

export const adminCategoryApi = {
  list: (params) => apiClient.get(`/admin/categories${buildQuery(params)}`),
  create: (payload) => apiClient.post('/admin/categories', payload),
  update: (id, payload) => apiClient.put(`/admin/categories/${id}`, payload),
  toggleStatus: (id, isActive) =>
    apiClient.patch(`/admin/categories/${id}/status`, isActive === undefined ? {} : { isActive }),
  remove: (id) => apiClient.delete(`/admin/categories/${id}`),
}
