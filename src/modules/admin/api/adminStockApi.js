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

export const adminStockApi = {
  list: (params) => apiClient.get(`/admin/stock-movements${buildQuery(params)}`),
  productHistory: (productId, params) =>
    apiClient.get(`/admin/products/${productId}/stock-history${buildQuery(params)}`),
}
