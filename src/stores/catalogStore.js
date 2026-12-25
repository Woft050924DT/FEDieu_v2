// Hằng số và hàm tiện ích thuần cho danh mục & sản phẩm (dùng chung toàn app)

export const LOW_STOCK_THRESHOLD = 5
export const MAX_PRODUCT_IMAGES = 5
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALL_CATEGORY_ID = '__all__'

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatCurrency(price) {
  return `${new Intl.NumberFormat('vi-VN').format(Number(price) || 0)}đ`
}

export function formatUnitPrice(price) {
  const num = Math.max(0, Number(price) || 0)
  return num === 0 ? 'Liên hệ' : formatCurrency(num)
}

export function generateCategoryCode(name, maxLength = 52) {
  const slug = slugify(name)
  if (!slug) return 'DM'
  const bodyMax = Math.max(1, maxLength - 3)
  const trimmed = slug.slice(0, bodyMax).replace(/-+$/g, '')
  return trimmed ? `DM-${trimmed.toUpperCase()}` : 'DM'
}

export function getProductTotalStock(product) {
  if (product?.variants?.length) {
    return product.variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock) || 0), 0)
  }
  return Math.max(0, Number(product?.stock) || 0)
}

export function isProductOutOfStock(product) {
  return getProductTotalStock(product) <= 0
}

export function getProductPriceSummary(product) {
  if (product?.variants?.length) {
    const prices = product.variants.map((v) => Math.max(0, Number(v.price) || 0))
    const positivePrices = prices.filter((p) => p > 0)
    if (!positivePrices.length) {
      return { isContact: true, min: 0, max: 0, label: 'Liên hệ' }
    }
    const min = Math.min(...positivePrices)
    const max = Math.max(...positivePrices)
    return {
      isContact: false,
      min,
      max,
      label: min === max ? formatCurrency(min) : `${formatCurrency(min)} – ${formatCurrency(max)}`,
    }
  }

  const price = Math.max(0, Number(product?.price) || 0)
  if (price === 0) {
    return { isContact: true, min: 0, max: 0, label: 'Liên hệ' }
  }
  return { isContact: false, min: price, max: price, label: formatCurrency(price) }
}

