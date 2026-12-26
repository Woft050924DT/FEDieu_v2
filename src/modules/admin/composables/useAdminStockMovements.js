import { ref } from 'vue'
import { adminStockApi } from '../api/adminStockApi.js'

export function useAdminStockMovements() {
  const movements = ref([])
  const loading = ref(false)
  const error = ref('')
  const pagination = ref({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  })

  async function fetchMovements(params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminStockApi.list(params)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    movements.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) pagination.value = res.data.pagination
    return { data: movements.value, pagination: pagination.value, error: null }
  }

  async function fetchProductHistory(productId, params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminStockApi.productHistory(productId, params)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    movements.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) pagination.value = res.data.pagination
    return { data: movements.value, pagination: pagination.value, error: null }
  }

  return {
    movements,
    pagination,
    loading,
    error,
    fetchMovements,
    fetchProductHistory,
  }
}
