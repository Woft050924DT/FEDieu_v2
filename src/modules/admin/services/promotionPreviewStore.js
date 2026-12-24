import { fetchAllPages } from '../../../helpers/pagination.js'
import {
  PROMOTION_TYPES,
  getMinPositivePrice,
  getPromotionStatus,
  validateProductForPromotion,
} from '../../../helpers/promotionPricing.js'
import { useCatalogStore } from '../../../stores/catalogStore.js'
import { adminProductApi } from '../api/adminProductApi.js'

// Kho xem trước cục bộ CHỈ dùng cho giao diện Admin Promotions khi BE chưa triển khai /admin/promotions.
// Không áp dụng lên Storefront, Giỏ hàng hay Dashboard thật để tránh lệch giá thanh toán.
const PREVIEW_PROMOTIONS_STORAGE_KEY = 'dieu_promotions_preview_v1'

export function readPreviewPromotions() {
  try {
    const raw = localStorage.getItem(PREVIEW_PROMOTIONS_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writePreviewPromotions(list) {
  try {
    localStorage.setItem(PREVIEW_PROMOTIONS_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Bỏ qua nếu vượt dung lượng trình duyệt
  }
}

async function fetchCatalogProductsForPreview() {
  const { data } = await fetchAllPages(adminProductApi.list, { limit: 100 })
  if (Array.isArray(data) && data.length) return data
  const { products } = useCatalogStore()
  return products.value
}

function buildSeedPreviewPromotions(products = []) {
  const validProducts = products.filter((p) => getMinPositivePrice(p) > 0)
  const firstIds = validProducts.slice(0, 2).map((p) => p.id)
  const secondIds = validProducts.slice(2, 4).map((p) => p.id)

  const now = Date.now()
  const day = 24 * 60 * 60 * 1000

  return [
    {
      id: 'promo-preview-1',
      name: 'Ưu đãi cuối năm Trung Vân',
      description: 'Giảm 15% trực tiếp cho các mẫu điếu tre tuyển chọn.',
      type: PROMOTION_TYPES.percent,
      value: 15,
      startAt: new Date(now - 2 * day).toISOString(),
      endAt: new Date(now + 10 * day).toISOString(),
      isActive: true,
      productIds: firstIds,
      stats: { orderCount: 12, soldQuantity: 18, discountTotal: 1450000, revenueTotal: 8230000 },
      createdAt: new Date(now - 3 * day).toISOString(),
      updatedAt: new Date(now - 2 * day).toISOString(),
    },
    {
      id: 'promo-preview-2',
      name: 'Flash Sale đầu năm mới',
      description: 'Giảm thẳng 50.000đ cho các sản phẩm bán chạy.',
      type: PROMOTION_TYPES.fixed,
      value: 50000,
      startAt: new Date(now + 2 * day).toISOString(),
      endAt: new Date(now + 5 * day).toISOString(),
      isActive: true,
      productIds: secondIds.length ? secondIds : firstIds.slice(0, 1),
      stats: { orderCount: 0, soldQuantity: 0, discountTotal: 0, revenueTotal: 0 },
      createdAt: new Date(now - day).toISOString(),
      updatedAt: new Date(now - day).toISOString(),
    },
  ]
}

export async function ensurePreviewPromotions() {
  let list = readPreviewPromotions()
  if (!list) {
    const products = await fetchCatalogProductsForPreview()
    list = buildSeedPreviewPromotions(products)
    writePreviewPromotions(list)
  }
  return list
}

function validatePreviewPayload(payload, allPromotions, catalogProducts, currentId) {
  if (!String(payload.name || '').trim()) {
    return 'Vui lòng nhập tên chương trình giảm giá.'
  }
  const startMs = new Date(payload.startAt).getTime()
  const endMs = new Date(payload.endAt).getTime()
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return 'Thời gian kết thúc phải sau thời gian bắt đầu.'
  }
  if (!currentId && endMs <= Date.now()) {
    return 'Thời gian kết thúc phải nằm trong tương lai.'
  }
  if (!Array.isArray(payload.productIds) || payload.productIds.length === 0) {
    return 'Vui lòng chọn ít nhất 1 sản phẩm áp dụng.'
  }

  const others = allPromotions.filter((p) => p.id !== currentId)
  const productMap = new Map(catalogProducts.map((p) => [p.id, p]))
  for (const pid of payload.productIds) {
    const prod = productMap.get(pid)
    if (!prod) continue
    const check = validateProductForPromotion(prod, payload, others)
    if (!check.valid) return `Sản phẩm "${prod.name}": ${check.reason}`
  }
  return ''
}

export async function listPreviewPromotions(params = {}) {
  const all = await ensurePreviewPromotions()
  const now = new Date()
  const search = String(params.search || '').trim().toLowerCase()
  const statusFilter = params.status || 'all'
  const typeFilter = params.type || 'all'

  const filtered = all.filter((item) => {
    if (search && !item.name.toLowerCase().includes(search)) return false
    if (typeFilter !== 'all' && item.type !== typeFilter) return false
    if (statusFilter !== 'all' && getPromotionStatus(item, now) !== statusFilter) return false
    return true
  })

  const page = Math.max(1, Number(params.page) || 1)
  const limit = Math.max(1, Number(params.limit) || 10)
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * limit

  return {
    data: filtered.slice(start, start + limit),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
      hasPrev: safePage > 1,
      hasNext: safePage < totalPages,
    },
    error: null,
  }
}

export async function getPreviewPromotionDetail(id) {
  const all = await ensurePreviewPromotions()
  const found = all.find((item) => item.id === id) || null
  if (!found) return { data: null, error: 'Không tìm thấy chương trình giảm giá.' }
  return { data: found, error: null }
}

export async function createPreviewPromotion(payload, catalogProducts = []) {
  const all = await ensurePreviewPromotions()
  const err = validatePreviewPayload(payload, all, catalogProducts, null)
  if (err) return { data: null, error: err }

  const nowIso = new Date().toISOString()
  const created = {
    id: `promo-preview-${Date.now()}`,
    name: payload.name.trim(),
    description: String(payload.description || '').trim(),
    type: payload.type,
    value: Number(payload.value),
    startAt: payload.startAt,
    endAt: payload.endAt,
    isActive: payload.isActive !== false,
    productIds: [...new Set(payload.productIds || [])],
    stats: { orderCount: 0, soldQuantity: 0, discountTotal: 0, revenueTotal: 0 },
    createdAt: nowIso,
    updatedAt: nowIso,
  }
  writePreviewPromotions([created, ...all])
  return { data: created, message: 'Đã tạo chương trình giảm giá (chế độ xem trước).', error: null }
}

export async function updatePreviewPromotion(id, payload, catalogProducts = []) {
  const all = await ensurePreviewPromotions()
  const idx = all.findIndex((item) => item.id === id)
  if (idx === -1) return { data: null, error: 'Không tìm thấy chương trình giảm giá.' }

  const err = validatePreviewPayload(payload, all, catalogProducts, id)
  if (err) return { data: null, error: err }

  const updated = {
    ...all[idx],
    name: payload.name.trim(),
    description: String(payload.description || '').trim(),
    type: payload.type,
    value: Number(payload.value),
    startAt: payload.startAt,
    endAt: payload.endAt,
    isActive: Boolean(payload.isActive),
    productIds: [...new Set(payload.productIds || [])],
    updatedAt: new Date().toISOString(),
  }
  const next = [...all]
  next[idx] = updated
  writePreviewPromotions(next)
  return {
    data: updated,
    message: 'Đã cập nhật chương trình giảm giá (chế độ xem trước).',
    error: null,
  }
}

export async function togglePreviewPromotion(id) {
  const all = await ensurePreviewPromotions()
  const idx = all.findIndex((item) => item.id === id)
  if (idx === -1) return { data: null, error: 'Không tìm thấy chương trình giảm giá.' }

  const target = all[idx]
  if (getPromotionStatus(target) === 'ended') {
    return { data: null, error: 'Chương trình đã kết thúc, không thể bật hoặc tắt.' }
  }

  const nextActive = !target.isActive
  if (nextActive) {
    const others = all.filter((p) => p.id !== id)
    const catalogProducts = await fetchCatalogProductsForPreview()
    const productMap = new Map(catalogProducts.map((p) => [p.id, p]))
    for (const pid of target.productIds || []) {
      const prod = productMap.get(pid)
      if (!prod) continue
      const check = validateProductForPromotion(prod, { ...target, isActive: true }, others)
      if (!check.valid) {
        return { data: null, error: `Không thể bật lại: "${prod.name}" — ${check.reason}.` }
      }
    }
  }

  const updated = { ...target, isActive: nextActive, updatedAt: new Date().toISOString() }
  const next = [...all]
  next[idx] = updated
  writePreviewPromotions(next)
  return {
    data: updated,
    message: nextActive
      ? `Đã bật chương trình "${updated.name}".`
      : `Đã tắt chương trình "${updated.name}".`,
    error: null,
  }
}

export async function deletePreviewPromotion(id) {
  const all = await ensurePreviewPromotions()
  const target = all.find((item) => item.id === id)
  if (!target) return { error: 'Không tìm thấy chương trình giảm giá.' }
  if ((target.stats?.orderCount || 0) > 0) {
    return {
      error: `Không thể xóa "${target.name}" vì đã phát sinh đơn hàng. Vui lòng tắt chương trình thay vì xóa.`,
    }
  }
  writePreviewPromotions(all.filter((item) => item.id !== id))
  return { message: `Đã xóa chương trình "${target.name}".`, error: null }
}
