import { ref } from 'vue'
import { fetchAllPages } from '../../../helpers/pagination.js'
import { adminPromotionApi } from '../api/adminPromotionApi.js'

export function useAdminPromotions() {
  const promotions = ref([])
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

  async function fetchPromotions(params = {}) {
    loading.value = true
    error.value = ''

    const res = await adminPromotionApi.list(params)
    loading.value = false

    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }

    promotions.value = Array.isArray(res.data?.data) ? res.data.data : []
    pagination.value = res.data?.pagination || {
      page: 1,
      limit: promotions.value.length || 10,
      total: promotions.value.length,
      totalPages: 1,
      hasPrev: false,
      hasNext: false,
    }
    return { data: promotions.value, pagination: pagination.value, error: null }
  }

  async function fetchPromotionDetail(id) {
    loading.value = true
    error.value = ''

    const res = await adminPromotionApi.detail(id)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    return { data: res.data?.data || null, error: null }
  }

  async function createPromotion(payload) {
    submitting.value = true
    const res = await adminPromotionApi.create(payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function updatePromotion(id, payload) {
    submitting.value = true
    const res = await adminPromotionApi.update(id, payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function togglePromotion(id) {
    const res = await adminPromotionApi.toggle(id)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function deletePromotion(id) {
    const res = await adminPromotionApi.remove(id)
    if (res.error) return { error: res.error }
    return { message: res.data?.message, error: null }
  }

  // Tải đầy đủ danh sách chương trình (phân trang theo maxLimit = 100 của BE) để kiểm tra trùng lịch
  async function fetchAllPromotionsForConflictCheck() {
    const { data } = await fetchAllPages(adminPromotionApi.list, { limit: 100 })
    return Array.isArray(data) ? data : []
  }

  return {
    promotions,
    pagination,
    loading,
    submitting,
    error,
    fetchPromotions,
    fetchPromotionDetail,
    createPromotion,
    updatePromotion,
    togglePromotion,
    deletePromotion,
    fetchAllPromotionsForConflictCheck,
  }
}
