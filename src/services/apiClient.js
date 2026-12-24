const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
).replace(/\/$/, '')

let accessToken = null

export function setAccessToken(token) {
  accessToken = token || null
}

async function request(path, options = {}) {
  const { body, headers, ...fetchOptions } = options

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      credentials: 'include',
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })

    const data = response.status === 204 ? null : await response.json().catch(() => null)

    if (!response.ok) {
      return {
        data: null,
        error: data?.message || `Yêu cầu thất bại (${response.status})`,
        code: data?.code || null,
        status: response.status,
      }
    }

    return { data, error: null, status: response.status }
  } catch {
    return {
      data: null,
      error: 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
      status: 0,
    }
  }
}

export const apiClient = {
  get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options = {}) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options = {}) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options = {}) => request(path, { ...options, method: 'DELETE' }),
}
