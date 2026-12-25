const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
).replace(/\/$/, '')

let accessToken = null
let tokenRefresher = null
let unauthorizedHandler = null

export function setAccessToken(token) {
  accessToken = token || null
}

export function setTokenRefresher(handler) {
  tokenRefresher = typeof handler === 'function' ? handler : null
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null
}

async function request(path, options = {}) {
  const { body, headers, _retried = false, ...fetchOptions } = options
  const sentWithToken = Boolean(accessToken)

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

    // Tự động làm mới access token 1 lần khi hết hạn (15 phút) cho các API đã đăng nhập
    if (
      response.status === 401 &&
      !_retried &&
      sentWithToken &&
      !path.startsWith('/auth/') &&
      tokenRefresher
    ) {
      const refreshed = await tokenRefresher()
      if (refreshed) {
        return request(path, { ...options, _retried: true })
      }
      unauthorizedHandler?.()
    }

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
