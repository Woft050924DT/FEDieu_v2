import { apiClient } from '../../../services/apiClient.js'

const MOCK_SESSION_KEY = 'dieu_dev_mock_user'

// Tài khoản mẫu chỉ dùng ở môi trường dev để test nhanh khi chưa chạy BeDieu
const MOCK_ACCOUNTS = import.meta.env.DEV
  ? [
      {
        id: 'mock-admin-1',
        username: 'admin',
        password: 'admin123',
        name: 'Quản trị Trung Vân',
        role: 'admin',
      },
      {
        id: 'mock-staff-1',
        username: 'staff',
        password: 'staff123',
        name: 'Nhân viên bán hàng',
        role: 'staff',
      },
      {
        id: 'mock-user-1',
        username: 'user',
        password: 'user123',
        name: 'Khách hàng mẫu',
        role: 'customer',
      },
    ]
  : []

function getMockUser() {
  if (!import.meta.env.DEV) return null
  try {
    return JSON.parse(sessionStorage.getItem(MOCK_SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

export const authApi = {
  async login(credentials) {
    if (import.meta.env.DEV) {
      const normalized = (credentials?.username || '').trim().toLowerCase()
      const matched = MOCK_ACCOUNTS.find(
        (acc) => acc.username === normalized && acc.password === credentials?.password
      )
      if (matched) {
        const user = {
          id: matched.id,
          username: matched.username,
          name: matched.name,
          role: matched.role,
        }
        sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user))
        return {
          data: {
            message: 'Đăng nhập thành công (Dev Mock)',
            accessToken: `mock-token-${user.role}`,
            user,
          },
          error: null,
          status: 200,
        }
      }
    }

    return apiClient.post('/auth/login', credentials)
  },

  register: (account) => apiClient.post('/auth/register', account),

  async refresh() {
    const mockUser = getMockUser()
    if (mockUser) {
      return {
        data: {
          accessToken: `mock-token-${mockUser.role}`,
          user: mockUser,
        },
        error: null,
        status: 200,
      }
    }

    return apiClient.post('/auth/refresh')
  },

  async logout() {
    if (getMockUser()) {
      sessionStorage.removeItem(MOCK_SESSION_KEY)
      return { data: { message: 'Đã đăng xuất' }, error: null, status: 200 }
    }

    return apiClient.post('/auth/logout', undefined, {
      headers: {},
    })
  },
}
