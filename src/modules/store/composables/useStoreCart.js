import { computed, ref, watch } from 'vue'
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { storeApi } from '../api/storeApi.js'

const CART_STORAGE_KEY = 'dieu_cart_items_v2'
const FREE_SHIPPING_THRESHOLD = SHOP_CONFIG.shipping.freeThreshold
const DEFAULT_SHIPPING_FEE = SHOP_CONFIG.shipping.defaultFee
export const MAX_ORDER_ITEM_QUANTITY = 100
export const MAX_ORDER_ITEMS = 50

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function persistCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage hoặc vượt dung lượng
  }
}

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

function resolveQuantityCap(maxStock) {
  const safeStock = Math.max(0, Number(maxStock) || 0)
  return Math.min(safeStock, MAX_ORDER_ITEM_QUANTITY)
}

const cartItems = ref(loadCart())
const buyNowItem = ref(null)
const isCartOpen = ref(false)
const submittingOrder = ref(false)
const refreshingPrices = ref(false)
const priceChangedNotice = ref('')
const cartQuoteError = ref('')
const checkoutIdempotencyKey = ref('')
const checkoutFormFingerprint = ref('')

function resetCheckoutKey() {
  checkoutIdempotencyKey.value = ''
  checkoutFormFingerprint.value = ''
}

watch(
  cartItems,
  (items) => {
    persistCart(items)
    resetCheckoutKey()
  },
  { deep: true },
)

watch(isCartOpen, (open) => {
  if (!open) {
    buyNowItem.value = null
    priceChangedNotice.value = ''
    cartQuoteError.value = ''
    resetCheckoutKey()
  }
})

function buildCartItem({
  product,
  variantId = null,
  variant = '',
  unitPrice,
  originalPrice,
  variantImage = '',
  maxStock = 0,
  quantity = 1,
}) {
  const resolvedPrice = typeof unitPrice === 'number' ? unitPrice : product.price
  const safeStock = Math.max(0, Number(maxStock) || 0)
  if (resolvedPrice <= 0 || safeStock <= 0) return null
  const resolvedOriginal =
    typeof originalPrice === 'number' && originalPrice > 0 ? originalPrice : resolvedPrice
  const cap = resolveQuantityCap(safeStock)

  return {
    key: `${product.id}::${variantId || variant}`,
    productId: product.id,
    productSlug: product.slug,
    productName: product.name,
    variantId,
    variant,
    unitPrice: resolvedPrice,
    originalPrice: resolvedOriginal,
    variantImage: variantImage || product.images?.[0]?.src || '',
    maxStock: safeStock,
    quantity: Math.min(cap, Math.max(1, Number(quantity) || 1)),
  }
}

function calcShippingFee(amount) {
  return amount === 0 || amount >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE
}

export function useStoreCart() {
  const cartCount = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const subtotal = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  )

  const shippingFee = computed(() => calcShippingFee(subtotal.value))

  const totalAmount = computed(() => subtotal.value + shippingFee.value)

  const isBuyNowMode = computed(() => Boolean(buyNowItem.value))
  const checkoutItems = computed(() =>
    buyNowItem.value ? [buyNowItem.value] : cartItems.value,
  )
  const checkoutSubtotal = computed(() =>
    checkoutItems.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  )
  const checkoutShippingFee = computed(() => calcShippingFee(checkoutSubtotal.value))
  const checkoutTotalAmount = computed(
    () => checkoutSubtotal.value + checkoutShippingFee.value,
  )

  function addToCart(payload) {
    const built = buildCartItem(payload)
    if (!built) return

    const existing = cartItems.value.find((item) => item.key === built.key)
    if (existing) {
      const cap = resolveQuantityCap(built.maxStock)
      existing.quantity = Math.min(cap, existing.quantity + built.quantity)
      existing.unitPrice = built.unitPrice
      existing.originalPrice = built.originalPrice
      existing.maxStock = built.maxStock
    } else {
      if (cartItems.value.length >= MAX_ORDER_ITEMS) {
        cartQuoteError.value = `Giỏ hàng tối đa ${MAX_ORDER_ITEMS} dòng sản phẩm.`
        return
      }
      cartItems.value.push(built)
    }
  }

  function buyNow(payload) {
    const built = buildCartItem(payload)
    if (!built) return

    resetCheckoutKey()
    cartQuoteError.value = ''
    buyNowItem.value = built
    isCartOpen.value = true
  }

  function clearBuyNow() {
    buyNowItem.value = null
  }

  function updateQuantity(key, nextQuantity) {
    if (nextQuantity <= 0) {
      removeItem(key)
      return
    }
    const item = cartItems.value.find((entry) => entry.key === key)
    if (!item) return
    const cap = resolveQuantityCap(item.maxStock)
    if (cap <= 0) return
    item.quantity = Math.min(cap, Math.max(1, nextQuantity))
  }

  function removeItem(key) {
    cartItems.value = cartItems.value.filter((item) => item.key !== key)
    cartQuoteError.value = ''
  }

  function clearCart() {
    cartItems.value = []
    cartQuoteError.value = ''
  }

  function clearPriceChangedNotice() {
    priceChangedNotice.value = ''
  }

  function clearCartQuoteError() {
    cartQuoteError.value = ''
  }

  // Làm mới giá và tồn kho từ BE để phát hiện kịp thời khi CT giảm giá hoặc tồn kho thay đổi
  async function refreshCartPrices() {
    const targets = buyNowItem.value ? [buyNowItem.value] : cartItems.value
    cartQuoteError.value = ''
    if (!targets.length) return { ok: true, changed: false, error: null }

    refreshingPrices.value = true
    let priceChanged = false
    let qtyAdjusted = false

    const res = await storeApi.quoteProducts(
      targets.map((item) => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: Math.min(MAX_ORDER_ITEM_QUANTITY, Math.max(1, Number(item.quantity) || 1)),
      })),
    )

    refreshingPrices.value = false

    if (res.error) {
      cartQuoteError.value = res.error
      return { ok: false, changed: false, error: res.error }
    }

    if (!Array.isArray(res.data?.data?.items)) {
      cartQuoteError.value = 'Không thể cập nhật giá giỏ hàng. Vui lòng thử lại.'
      return { ok: false, changed: false, error: cartQuoteError.value }
    }

    const quoteMap = new Map(
      res.data.data.items.map((q) => [`${q.productId}::${q.variantId || ''}`, q]),
    )
    const outOfStockNames = []

    for (const item of targets) {
      const quoted = quoteMap.get(`${item.productId}::${item.variantId || ''}`)
      if (!quoted) continue

      const nextPrice = Number(quoted.price) || item.unitPrice
      const nextOriginal = Number(quoted.originalPrice ?? nextPrice) || nextPrice
      if (nextPrice !== item.unitPrice) priceChanged = true
      item.unitPrice = nextPrice
      item.originalPrice = nextOriginal

      if (typeof quoted.stock === 'number') {
        item.maxStock = Math.max(0, quoted.stock)
        if (item.maxStock === 0) {
          outOfStockNames.push(
            item.variant ? `${item.productName} (${item.variant})` : item.productName,
          )
        } else {
          const cap = resolveQuantityCap(item.maxStock)
          if (item.quantity > cap) {
            item.quantity = cap
            qtyAdjusted = true
          }
        }
      }
    }

    if (outOfStockNames.length) {
      cartQuoteError.value = `Sản phẩm đã hết hàng: ${outOfStockNames.join(', ')}. Vui lòng xóa khỏi giỏ trước khi đặt.`
      return { ok: false, changed: priceChanged || qtyAdjusted, error: cartQuoteError.value }
    }

    if (priceChanged && qtyAdjusted) {
      priceChangedNotice.value =
        'Giá và số lượng tồn kho một số sản phẩm vừa được cập nhật theo thông tin mới nhất.'
    } else if (priceChanged) {
      priceChangedNotice.value =
        'Giá một số sản phẩm đã thay đổi và vừa được cập nhật theo giá mới nhất.'
    } else if (qtyAdjusted) {
      priceChangedNotice.value =
        'Số lượng một số sản phẩm đã được điều chỉnh theo tồn kho thực tế hiện còn.'
    }

    return { ok: true, changed: priceChanged || qtyAdjusted, error: null }
  }

  async function submitOrder(form) {
    if (!checkoutItems.value.length) {
      return { data: null, error: 'Chưa có sản phẩm nào để đặt hàng.' }
    }

    const fingerprint = `${form.phone.trim()}|${form.address.trim()}|${form.paymentMethod}`
    if (!checkoutIdempotencyKey.value || checkoutFormFingerprint.value !== fingerprint) {
      checkoutIdempotencyKey.value = createIdempotencyKey()
      checkoutFormFingerprint.value = fingerprint
    }
    const idempotencyKey = checkoutIdempotencyKey.value

    submittingOrder.value = true
    const wasBuyNow = isBuyNowMode.value
    const payload = {
      customerName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      note: form.note.trim(),
      paymentMethod: form.paymentMethod,
      expectedSubtotal: checkoutSubtotal.value,
      items: checkoutItems.value.map((item) => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
      })),
    }

    const res = await storeApi.createOrder(payload, idempotencyKey)
    submittingOrder.value = false
    if (res.error) {
      // Giữ nguyên key khi mất mạng (0) hoặc lỗi server (5xx) để retry không tạo đơn trùng;
      // reset key khi BE từ chối bằng 4xx (đơn chưa từng được tạo)
      if (res.status >= 400 && res.status < 500) {
        resetCheckoutKey()
      }
      if (res.status === 409 && res.code === 'PRICE_CHANGED') {
        await refreshCartPrices()
      }
      return { data: null, error: res.error, status: res.status }
    }

    resetCheckoutKey()
    if (wasBuyNow) {
      clearBuyNow()
    } else {
      clearCart()
    }

    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  return {
    cartItems,
    buyNowItem,
    isBuyNowMode,
    isCartOpen,
    submittingOrder,
    refreshingPrices,
    priceChangedNotice,
    cartQuoteError,
    cartCount,
    subtotal,
    shippingFee,
    totalAmount,
    checkoutSubtotal,
    checkoutShippingFee,
    checkoutTotalAmount,
    addToCart,
    buyNow,
    clearBuyNow,
    updateQuantity,
    removeItem,
    clearCart,
    clearPriceChangedNotice,
    clearCartQuoteError,
    refreshCartPrices,
    submitOrder,
  }
}
