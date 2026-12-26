import { ref } from 'vue'
import { adminProductionApi } from '../api/adminProductionApi.js'

export function useAdminProduction() {
  const batches = ref([])
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref('')
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  })

  async function fetchBatches(params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminProductionApi.list(params)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    batches.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) pagination.value = res.data.pagination
    return { data: batches.value, pagination: pagination.value, error: null }
  }

  async function fetchBatchDetail(id) {
    const res = await adminProductionApi.detail(id)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data || null, error: null }
  }

  async function createBatch(payload) {
    submitting.value = true
    const res = await adminProductionApi.create(payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function cancelBatch(id, reason) {
    submitting.value = true
    const res = await adminProductionApi.cancel(id, reason)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  return {
    batches,
    pagination,
    loading,
    submitting,
    error,
    fetchBatches,
    fetchBatchDetail,
    createBatch,
    cancelBatch,
  }
}
