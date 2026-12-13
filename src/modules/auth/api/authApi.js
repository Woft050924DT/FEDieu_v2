import { apiClient } from '../../../services/apiClient.js'

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (account) => apiClient.post('/auth/register', account),
  refresh: () => apiClient.post('/auth/refresh'),
  logout: () =>
    apiClient.post('/auth/logout', undefined, {
      headers: {},
    }),
}
