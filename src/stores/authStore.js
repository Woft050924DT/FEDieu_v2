import { computed, ref } from 'vue'
import { authApi } from '../modules/auth/api/authApi.js'
import { setAccessToken } from '../services/apiClient.js'

const ADMIN_ROLES = ['admin', 'staff']

const currentUser = ref(null)
const isInitialized = ref(false)

export const isAuthenticated = computed(() => Boolean(currentUser.value))
export const isAdminUser = computed(() => ADMIN_ROLES.includes(currentUser.value?.role))
export const isExactAdmin = computed(() => currentUser.value?.role === 'admin')

export function setAuthSession(session) {
  setAccessToken(session?.accessToken || null)
  currentUser.value = session?.user || null
  isInitialized.value = true
}

export function clearAuthSession() {
  setAccessToken(null)
  currentUser.value = null
}

export async function restoreAuthSession() {
  if (isInitialized.value) return currentUser.value

  const { data } = await authApi.refresh()
  if (data?.accessToken && data?.user) {
    setAuthSession(data)
  } else {
    clearAuthSession()
    isInitialized.value = true
  }
  return currentUser.value
}

export async function logoutSession() {
  await authApi.logout()
  clearAuthSession()
}

export function useAuthStore() {
  return {
    currentUser,
    isAuthenticated,
    isAdminUser,
    isExactAdmin,
    setAuthSession,
    clearAuthSession,
    restoreAuthSession,
    logoutSession,
  }
}
