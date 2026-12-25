import { formatCurrency } from '../stores/catalogStore.js'

export const PROMOTION_TYPES = {
  percent: 'percent',
  fixed: 'fixed',
}

export const PROMOTION_TYPE_LABELS = {
  percent: 'Giảm theo %',
  fixed: 'Giảm số tiền cố định',
}

export const MAX_DISCOUNT_PERCENT = 50
export const PRICE_ROUNDING = 1000

// Tính giá sau giảm làm tròn LÊN tới hàng nghìn, luôn kẹp trần 50% cho cả % và fixed, không bao giờ về 0đ
export function calcSalePrice(basePrice, promotion) {
  const price = Math.max(0, Number(basePrice) || 0)
  if (price <= 0 || !promotion) return price

  const value = Math.max(0, Number(promotion.value) || 0)
  if (value <= 0) return price

  let raw = price
  if (promotion.type === PROMOTION_TYPES.percent) {
    const clampedPercent = Math.min(MAX_DISCOUNT_PERCENT, value)
    raw = (price * (100 - clampedPercent)) / 100
  } else if (promotion.type === PROMOTION_TYPES.fixed) {
    const maxDiscount = Math.floor((price * MAX_DISCOUNT_PERCENT) / 100)
    raw = price - Math.min(value, maxDiscount)
  } else {
    return price
  }

  const rounded = Math.ceil(raw / PRICE_ROUNDING) * PRICE_ROUNDING
  return rounded <= 0 || rounded >= price ? price : rounded
}

export function getMinPositivePrice(product) {
  if (!product) return 0
  if (product.variants?.length) {
    const prices = product.variants
      .map((v) => Math.max(0, Number(v.originalPrice ?? v.price) || 0))
      .filter((p) => p > 0)
    return prices.length ? Math.min(...prices) : 0
  }
  return Math.max(0, Number(product.originalPrice ?? product.price) || 0)
}

export function getMaxPositivePrice(product) {
  if (!product) return 0
  if (product.variants?.length) {
    const prices = product.variants
      .map((v) => Math.max(0, Number(v.originalPrice ?? v.price) || 0))
      .filter((p) => p > 0)
    return prices.length ? Math.max(...prices) : 0
  }
  return Math.max(0, Number(product.originalPrice ?? product.price) || 0)
}

export function getPromotionStatus(promotion, now = new Date()) {
  if (!promotion || !promotion.isActive) return 'disabled'
  const nowMs = now.getTime()
  const startMs = new Date(promotion.startAt).getTime()
  const endMs = new Date(promotion.endAt).getTime()
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 'disabled'
  if (nowMs < startMs) return 'upcoming'
  if (nowMs >= endMs) return 'ended'
  return 'active'
}

export function isPromotionRunning(promotion, now = new Date()) {
  return getPromotionStatus(promotion, now) === 'active'
}

export function formatPromotionValue(promotion) {
  if (!promotion) return ''
  if (promotion.type === PROMOTION_TYPES.percent) {
    return `Giảm ${promotion.value}%`
  }
  return `Giảm ${formatCurrency(Number(promotion.value) || 0)}`
}

// Kiểm tra 1 sản phẩm có hợp lệ với cấu hình chương trình và có trùng lịch chương trình khác không
export function validateProductForPromotion(
  product,
  { type, value, startAt, endAt, isActive = true },
  otherPromotions = [],
) {
  const minPrice = getMinPositivePrice(product)
  if (minPrice <= 0) {
    return { valid: false, reason: 'Sản phẩm giá Liên hệ, không thể áp dụng giảm giá' }
  }

  const numValue = Number(value) || 0
  if (type === PROMOTION_TYPES.percent) {
    if (numValue < 1 || numValue > MAX_DISCOUNT_PERCENT) {
      return { valid: false, reason: `Mức giảm theo % phải từ 1% đến ${MAX_DISCOUNT_PERCENT}%` }
    }
  } else if (type === PROMOTION_TYPES.fixed) {
    const maxAllowed = Math.floor((minPrice * MAX_DISCOUNT_PERCENT) / 100)
    if (numValue <= 0) {
      return { valid: false, reason: 'Số tiền giảm phải lớn hơn 0đ' }
    }
    if (numValue > maxAllowed) {
      return {
        valid: false,
        reason: `Vượt quá ${MAX_DISCOUNT_PERCENT}% giá thấp nhất (${formatCurrency(minPrice)}, tối đa ${formatCurrency(maxAllowed)})`,
      }
    }
  }

  // Chặn trường hợp sau khi làm tròn lên hàng nghìn thì giá không thay đổi (giảm thực tế 0đ)
  const sampleSale = calcSalePrice(minPrice, { type, value: numValue })
  if (sampleSale >= minPrice) {
    return {
      valid: false,
      reason: 'Mức giảm quá nhỏ, sau khi làm tròn hàng nghìn giá không đổi',
    }
  }

  if (isActive && startAt && endAt) {
    const startMs = new Date(startAt).getTime()
    const endMs = new Date(endAt).getTime()
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && startMs < endMs) {
      const conflict = otherPromotions.find((promo) => {
        if (!promo.isActive) return false
        const ids = Array.isArray(promo.productIds) ? promo.productIds : []
        if (!ids.includes(product.id)) return false
        const pStart = new Date(promo.startAt).getTime()
        const pEnd = new Date(promo.endAt).getTime()
        return pStart < endMs && pEnd > startMs
      })
      if (conflict) {
        return {
          valid: false,
          reason: `Trùng thời gian với chương trình "${conflict.name}"`,
          conflictPromotion: conflict,
        }
      }
    }
  }

  return { valid: true, reason: '' }
}

function formatPriceRange(min, max) {
  return min === max ? formatCurrency(min) : `${formatCurrency(min)} – ${formatCurrency(max)}`
}

// Tính tóm tắt khoảng giá gốc và khoảng giá sau giảm của 1 sản phẩm (dùng cho thẻ SP và bảng admin)
export function getProductDisplayPriceSummary(product) {
  const empty = {
    isContact: true,
    hasSale: false,
    label: 'Liên hệ',
    originalLabel: '',
    saleLabel: '',
    minSale: 0,
    maxSale: 0,
    minOriginal: 0,
    maxOriginal: 0,
  }
  if (!product) return empty

  const entries = product.variants?.length
    ? product.variants
        .map((v) => {
          const original = Math.max(0, Number(v.originalPrice ?? v.price) || 0)
          const sale =
            typeof v.salePrice === 'number' && v.salePrice > 0 && v.salePrice < original
              ? v.salePrice
              : original
          return { original, sale }
        })
        .filter((e) => e.original > 0)
    : (() => {
        const original = Math.max(0, Number(product.originalPrice ?? product.price) || 0)
        if (original <= 0) return []
        const sale =
          typeof product.salePrice === 'number' &&
          product.salePrice > 0 &&
          product.salePrice < original
            ? product.salePrice
            : original
        return [{ original, sale }]
      })()

  if (!entries.length) return empty

  const minOriginal = Math.min(...entries.map((e) => e.original))
  const maxOriginal = Math.max(...entries.map((e) => e.original))
  const minSale = Math.min(...entries.map((e) => e.sale))
  const maxSale = Math.max(...entries.map((e) => e.sale))
  const hasSale = entries.some((e) => e.sale < e.original)

  const originalLabel = formatPriceRange(minOriginal, maxOriginal)
  const saleLabel = formatPriceRange(minSale, maxSale)

  return {
    isContact: false,
    hasSale,
    label: hasSale ? saleLabel : originalLabel,
    originalLabel,
    saleLabel,
    minSale,
    maxSale,
    minOriginal,
    maxOriginal,
  }
}

// Dựng dòng xem trước giá gốc → giá sau giảm và kết quả kiểm tra cho form tạo/sửa khuyến mãi
export function buildPromotionProductPreview(product, promotionDraft, otherPromotions = []) {
  const check = validateProductForPromotion(product, promotionDraft, otherPromotions)
  const promoCalc = { type: promotionDraft.type, value: Number(promotionDraft.value) || 0 }

  const originals = product.variants?.length
    ? product.variants
        .map((v) => Math.max(0, Number(v.originalPrice ?? v.price) || 0))
        .filter((p) => p > 0)
    : (() => {
        const p = Math.max(0, Number(product.originalPrice ?? product.price) || 0)
        return p > 0 ? [p] : []
      })()

  if (!originals.length) {
    return {
      product,
      originalLabel: 'Liên hệ',
      saleLabel: 'Liên hệ',
      valid: check.valid,
      reason: check.reason,
    }
  }

  const sales = originals.map((p) => calcSalePrice(p, promoCalc))
  return {
    product,
    originalLabel: formatPriceRange(Math.min(...originals), Math.max(...originals)),
    saleLabel: formatPriceRange(Math.min(...sales), Math.max(...sales)),
    valid: check.valid,
    reason: check.reason,
  }
}
