import { ref } from 'vue'
import { fetchAllPages } from '../../../helpers/pagination.js'
import { adminPromotionApi } from '../api/adminPromotionApi.js'
import {
  createPreviewPromotion,
  deletePreviewPromotion,
  ensurePreviewPromotions,
  getPreviewPromotionDetail,
  listPreviewPromotions,
  togglePreviewPromotion,
  updatePreviewPromotion,
} from '../services/promotionPreviewStore.js'

const FORCE_PREVIEW = import.meta.env.VITE_PROMOTION_PREVIEW === 'true'
// Chỉ bật chế độ xem trước khi endpoint collection /admin/promotions trả 404 (BE chưa triển khai)
// Không bật khi mất mạng (status === 0) hoặc lỗi 404 của 1 bản ghi cụ thể khi BE đã có API.
const isPreviewMode = ref(FORCE_PREVIEW)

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

    if (!FORCE_PREVIEW) {
      const res = await adminPromotionApi.list(params)
      if (!res.error) {
        isPreviewMode.value = false
        promotions.value = Array.isArray(res.data?.data) ? res.data.data : []
        pagination.value = res.data?.pagination || {
          page: 1,
          limit: promotions.value.length || 10,
          total: promotions.value.length,
          totalPages: 1,
          hasPrev: false,
          hasNext: false,
        }
        loading.value = false
        return { data: promotions.value, pagination: pagination.value, error: null }
      }

      if (res.status !== 404) {
        loading.value = false
        error.value = res.error
        return { data: null, error: res.error }
      }

      isPreviewMode.value = true
    }

    const previewRes = await listPreviewPromotions(params)
    promotions.value = previewRes.data
    pagination.value = previewRes.pagination
    loading.value = false
    return previewRes
  }

  async function fetchPromotionDetail(id) {
    loading.value = true
    error.value = ''

    if (isPreviewMode.value) {
      const previewRes = await getPreviewPromotionDetail(id)
      loading.value = false
      return previewRes
    }

    const res = await adminPromotionApi.detail(id)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    return { data: res.data?.data || null, error: null }
  }

  async function createPromotion(payload, catalogProducts = []) {
    submitting.value = true
    if (isPreviewMode.value) {
      const previewRes = await createPreviewPromotion(payload, catalogProducts)
      submitting.value = false
      return previewRes
    }

    const res = await adminPromotionApi.create(payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function updatePromotion(id, payload, catalogProducts = []) {
    submitting.value = true
    if (isPreviewMode.value) {
      const previewRes = await updatePreviewPromotion(id, payload, catalogProducts)
      submitting.value = false
      return previewRes
    }

    const res = await adminPromotionApi.update(id, payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function togglePromotion(id) {
    if (isPreviewMode.value) {
      return togglePreviewPromotion(id)
    }

    const res = await adminPromotionApi.toggle(id)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function deletePromotion(id) {
    if (isPreviewMode.value) {
      return deletePreviewPromotion(id)
    }

    const res = await adminPromotionApi.remove(id)
    if (res.error) return { error: res.error }
    return { message: res.data?.message, error: null }
  }

  // Tải đầy đủ danh sách chương trình (phân trang theo maxLimit = 100 của BE) để kiểm tra trùng lịch
  async function fetchAllPromotionsForConflictCheck() {
    if (isPreviewMode.value) {
      return ensurePreviewPromotions()
    }
    const { data, status } = await fetchAllPages(adminPromotionApi.list, { limit: 100 })
    if (Array.isArray(data)) return data
    if (status === 404) {
      isPreviewMode.value = true
      return ensurePreviewPromotions()
    }
    return []
  }

  return {
    promotions,
    pagination,
    loading,
    submitting,
    error,
    isPreviewMode,
    fetchPromotions,
    fetchPromotionDetail,
    createPromotion,
    updatePromotion,
    togglePromotion,
    deletePromotion,
    fetchAllPromotionsForConflictCheck,
  }
}
