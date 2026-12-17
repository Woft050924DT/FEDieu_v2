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

export const adminCustomerApi = {
  list: (params) => apiClient.get(`/admin/customers${buildQuery(params)}`),
  orders: (phone) => apiClient.get(`/admin/customers/${encodeURIComponent(phone)}/orders`),
}
