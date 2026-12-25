import { computed, ref } from 'vue'
import { authApi } from '../modules/auth/api/authApi.js'
import { setAccessToken, setTokenRefresher } from '../services/apiClient.js'

const ADMIN_ROLES = ['admin', 'staff']

const currentUser = ref(null)
const isInitialized = ref(false)
let refreshPromise = null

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

// Chống gọi đồng thời nhiều request /auth/refresh (tránh xoay trùng refresh token)
export async function refreshAuthSession() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const { data } = await authApi.refresh()
    if (data?.accessToken && data?.user) {
      setAuthSession(data)
      return true
    }
    clearAuthSession()
    isInitialized.value = true
    return false
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

setTokenRefresher(refreshAuthSession)

export async function restoreAuthSession() {
  if (isInitialized.value) return currentUser.value
  await refreshAuthSession()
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
    refreshAuthSession,
    restoreAuthSession,
    logoutSession,
  }
}
