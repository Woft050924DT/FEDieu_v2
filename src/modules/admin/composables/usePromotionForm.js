import { computed, reactive, ref } from 'vue'
import { PROMOTION_STATUS_CONFIG } from '../../../constants/status.js'
import {
  fromVnDateTimeLocalInput,
  toVnDateTimeLocalInput,
} from '../../../helpers/dateTime.js'
import { fetchAllPages } from '../../../helpers/pagination.js'
import {
  MAX_DISCOUNT_PERCENT,
  PROMOTION_TYPES,
  buildPromotionProductPreview,
  getPromotionStatus,
} from '../../../helpers/promotionPricing.js'
import { adminProductApi } from '../api/adminProductApi.js'
import { useAdminCategories } from './useAdminCategories.js'
import { useAdminPromotions } from './useAdminPromotions.js'

export function usePromotionForm({ getPromotionId }) {
  const { flatCategories, fetchCategories } = useAdminCategories()
  const {
    loading,
    submitting,
    fetchPromotionDetail,
    createPromotion,
    updatePromotion,
    fetchAllPromotionsForConflictCheck,
  } = useAdminPromotions()

  const isEditMode = computed(() => Boolean(getPromotionId()))
  const loadError = ref('')
  const existingPromotion = ref(null)
  const allProducts = ref([])
  const allPromotions = ref([])
  const pickerOpen = ref(false)
  const formError = ref('')
  let requestSeq = 0

  const form = reactive({
    name: '',
    description: '',
    type: PROMOTION_TYPES.percent,
    value: 10,
    startAtLocal: '',
    endAtLocal: '',
    isActive: true,
    productIds: [],
  })

  const otherPromotions = computed(() =>
    allPromotions.value.filter((p) => p.id !== existingPromotion.value?.id),
  )

  const productMap = computed(() => new Map(allProducts.value.map((p) => [p.id, p])))

  const promotionDraftForCheck = computed(() => ({
    type: form.type,
    value: Number(form.value) || 0,
    startAt: fromVnDateTimeLocalInput(form.startAtLocal),
    endAt: fromVnDateTimeLocalInput(form.endAtLocal),
    isActive: form.isActive,
  }))

  const statusPreview = computed(() => {
    const key = getPromotionStatus({
      isActive: form.isActive,
      startAt: promotionDraftForCheck.value.startAt,
      endAt: promotionDraftForCheck.value.endAt,
    })
    return { key, ...PROMOTION_STATUS_CONFIG[key] }
  })

  const selectedProductPreviews = computed(() =>
    form.productIds.map((id) => {
      const product = productMap.value.get(id)
      if (!product) {
        return {
          product: { id, name: `Sản phẩm đã bị xóa (#${id.slice(-6)})`, images: [], variants: [] },
          originalLabel: '—',
          saleLabel: '—',
          valid: false,
          reason: 'Sản phẩm không còn tồn tại trong hệ thống, vui lòng gỡ khỏi danh sách',
        }
      }
      return buildPromotionProductPreview(
        product,
        promotionDraftForCheck.value,
        otherPromotions.value,
      )
    }),
  )

  const invalidSelectedCount = computed(
    () => selectedProductPreviews.value.filter((item) => !item.valid).length,
  )

  async function loadCatalogProducts() {
    const res = await fetchAllPages(adminProductApi.list, { limit: 100 })
    if (res.error || !Array.isArray(res.data)) {
      allProducts.value = []
      return res.error || 'Không thể tải danh sách sản phẩm từ máy chủ.'
    }
    allProducts.value = res.data
    return null
  }

  function applyDefaultSchedule() {
    const now = new Date()
    const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    form.startAtLocal = toVnDateTimeLocalInput(now)
    form.endAtLocal = toVnDateTimeLocalInput(end)
  }

  function applyQuickDuration(hours) {
    const startIso = fromVnDateTimeLocalInput(form.startAtLocal)
    const base =
      startIso && !Number.isNaN(new Date(startIso).getTime()) ? new Date(startIso) : new Date()
    form.startAtLocal = toVnDateTimeLocalInput(base)
    form.endAtLocal = toVnDateTimeLocalInput(new Date(base.getTime() + hours * 60 * 60 * 1000))
  }

  async function initForm() {
    const seq = ++requestSeq
    formError.value = ''
    loadError.value = ''
    existingPromotion.value = null
    pickerOpen.value = false

    const [, productsErr, conflictList] = await Promise.all([
      !flatCategories.value.length ? fetchCategories() : Promise.resolve(),
      loadCatalogProducts(),
      fetchAllPromotionsForConflictCheck(),
    ])
    if (seq !== requestSeq) return
    if (productsErr) {
      loadError.value = productsErr
      return
    }
    allPromotions.value = conflictList

    const promotionId = getPromotionId()
    if (promotionId) {
      const { data, error } = await fetchPromotionDetail(promotionId)
      if (seq !== requestSeq) return
      if (!data) {
        loadError.value = error || 'Không tìm thấy chương trình giảm giá này.'
        return
      }
      existingPromotion.value = data
      form.name = data.name || ''
      form.description = data.description || ''
      form.type = data.type || PROMOTION_TYPES.percent
      form.value = Number(data.value) || 0
      form.startAtLocal = toVnDateTimeLocalInput(data.startAt)
      form.endAtLocal = toVnDateTimeLocalInput(data.endAt)
      form.isActive = Boolean(data.isActive)
      form.productIds = Array.isArray(data.productIds) ? [...data.productIds] : []
    } else {
      form.name = ''
      form.description = ''
      form.type = PROMOTION_TYPES.percent
      form.value = 10
      form.isActive = true
      form.productIds = []
      applyDefaultSchedule()
    }
  }

  function handlePickerConfirm(nextIds) {
    form.productIds = nextIds
    pickerOpen.value = false
  }

  function removeSelectedProduct(productId) {
    form.productIds = form.productIds.filter((id) => id !== productId)
  }

  function removeInvalidProducts() {
    const validIds = new Set(
      selectedProductPreviews.value.filter((item) => item.valid).map((item) => item.product.id),
    )
    form.productIds = form.productIds.filter((id) => validIds.has(id))
  }

  async function submitForm() {
    if (submitting.value) return null
    formError.value = ''

    if (!form.name.trim()) {
      formError.value = 'Vui lòng nhập tên chương trình giảm giá.'
      return null
    }

    const startAt = fromVnDateTimeLocalInput(form.startAtLocal)
    const endAt = fromVnDateTimeLocalInput(form.endAtLocal)
    if (!startAt || !endAt || new Date(endAt).getTime() <= new Date(startAt).getTime()) {
      formError.value = 'Thời gian kết thúc phải sau thời gian bắt đầu.'
      return null
    }
    if (!isEditMode.value && new Date(endAt).getTime() <= Date.now()) {
      formError.value = 'Thời gian kết thúc phải nằm ở tương lai.'
      return null
    }

    const value = Number(form.value)
    if (!Number.isInteger(value)) {
      formError.value = 'Mức giảm giá phải là số nguyên hợp lệ.'
      return null
    }
    if (form.type === PROMOTION_TYPES.percent && (value < 1 || value > MAX_DISCOUNT_PERCENT)) {
      formError.value = `Mức giảm theo phần trăm phải từ 1% đến ${MAX_DISCOUNT_PERCENT}%.`
      return null
    }
    if (form.type === PROMOTION_TYPES.fixed && value <= 0) {
      formError.value = 'Số tiền giảm cố định phải lớn hơn 0đ.'
      return null
    }

    if (!form.productIds.length) {
      formError.value = 'Vui lòng chọn ít nhất 1 sản phẩm áp dụng.'
      return null
    }
    if (invalidSelectedCount.value > 0) {
      formError.value = `Có ${invalidSelectedCount.value} sản phẩm không hợp lệ trong danh sách. Hãy gỡ sản phẩm lỗi hoặc điều chỉnh lại mức giảm / thời gian.`
      return null
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      type: form.type,
      value,
      startAt,
      endAt,
      isActive: form.isActive,
      productIds: form.productIds,
    }

    const promotionId = getPromotionId()
    const result = promotionId
      ? await updatePromotion(promotionId, payload)
      : await createPromotion(payload)

    if (result.error) {
      formError.value = result.error
      return null
    }

    return {
      mode: promotionId ? 'edit' : 'create',
      data: result.data,
      message: result.message,
    }
  }

  return {
    form,
    flatCategories,
    loading,
    submitting,
    isEditMode,
    loadError,
    formError,
    existingPromotion,
    allProducts,
    otherPromotions,
    pickerOpen,
    promotionDraftForCheck,
    statusPreview,
    selectedProductPreviews,
    invalidSelectedCount,
    initForm,
    applyQuickDuration,
    handlePickerConfirm,
    removeSelectedProduct,
    removeInvalidProducts,
    submitForm,
  }
}
