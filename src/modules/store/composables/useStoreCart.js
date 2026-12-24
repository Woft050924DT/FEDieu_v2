import { computed, ref, watch } from 'vue'
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { storeApi } from '../api/storeApi.js'

const CART_STORAGE_KEY = 'dieu_cart_items_v2'
const FREE_SHIPPING_THRESHOLD = SHOP_CONFIG.shipping.freeThreshold
const DEFAULT_SHIPPING_FEE = SHOP_CONFIG.shipping.defaultFee

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

const cartItems = ref(loadCart())
const buyNowItem = ref(null)
const isCartOpen = ref(false)
const submittingOrder = ref(false)
const refreshingPrices = ref(false)
const priceChangedNotice = ref('')
const checkoutIdempotencyKey = ref('')

function resetCheckoutKey() {
  checkoutIdempotencyKey.value = ''
}

watch(
  cartItems,
  (items) => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    resetCheckoutKey()
  },
  { deep: true },
)

watch(isCartOpen, (open) => {
  if (!open) {
    buyNowItem.value = null
    priceChangedNotice.value = ''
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
  maxStock = 99,
  quantity = 1,
}) {
  const resolvedPrice = typeof unitPrice === 'number' ? unitPrice : product.price
  if (resolvedPrice <= 0) return null
  const resolvedOriginal =
    typeof originalPrice === 'number' && originalPrice > 0 ? originalPrice : resolvedPrice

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
    maxStock,
    quantity: Math.min(maxStock, Math.max(1, quantity)),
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
      existing.quantity = Math.min(built.maxStock, existing.quantity + built.quantity)
      existing.unitPrice = built.unitPrice
      existing.originalPrice = built.originalPrice
      existing.maxStock = built.maxStock
    } else {
      cartItems.value.push(built)
    }
  }

  function buyNow(payload) {
    const built = buildCartItem(payload)
    if (!built) return

    resetCheckoutKey()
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
    if (item) {
      item.quantity = Math.min(item.maxStock || 99, nextQuantity)
    }
  }

  function removeItem(key) {
    cartItems.value = cartItems.value.filter((item) => item.key !== key)
  }

  function clearCart() {
    cartItems.value = []
  }

  function clearPriceChangedNotice() {
    priceChangedNotice.value = ''
  }

  // Làm mới giá hiện tại cho giỏ hàng / mua ngay để phát hiện khi chương trình giảm giá bắt đầu hoặc kết thúc
  async function refreshCartPrices() {
    const targets = buyNowItem.value ? [buyNowItem.value] : cartItems.value
    if (!targets.length) return { changed: false }

    refreshingPrices.value = true
    let anyChanged = false

    const res = await storeApi.quoteProducts(
      targets.map((item) => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
      })),
    )

    if (!res.error && Array.isArray(res.data?.data?.items)) {
      const quoteMap = new Map(
        res.data.data.items.map((q) => [`${q.productId}::${q.variantId || ''}`, q]),
      )
      for (const item of targets) {
        const quoted = quoteMap.get(`${item.productId}::${item.variantId || ''}`)
        if (!quoted) continue
        const nextPrice = Number(quoted.price) || item.unitPrice
        const nextOriginal = Number(quoted.originalPrice ?? nextPrice) || nextPrice
        if (nextPrice !== item.unitPrice) anyChanged = true
        item.unitPrice = nextPrice
        item.originalPrice = nextOriginal
      }
    } else if (res.status === 404) {
      // Khi BE chưa có POST /products/quote, đối chiếu lại trực tiếp theo giá thật từ BE
      const slugCache = new Map()
      for (const item of targets) {
        if (!item.productSlug) continue
        let product = slugCache.get(item.productSlug)
        if (product === undefined) {
          const detailRes = await storeApi.getProductDetail(item.productSlug)
          product = detailRes.data?.data?.product || null
          slugCache.set(item.productSlug, product)
        }
        if (!product) continue

        let orig = 0
        let sale = 0
        if (product.variants?.length) {
          const variant = product.variants.find(
            (v) => (item.variantId && v.id === item.variantId) || v.name === item.variant,
          )
          if (!variant) continue
          orig = Math.max(0, Number(variant.originalPrice ?? variant.price) || 0)
          sale =
            typeof variant.salePrice === 'number' && variant.salePrice > 0 && variant.salePrice < orig
              ? variant.salePrice
              : orig
        } else {
          orig = Math.max(0, Number(product.originalPrice ?? product.price) || 0)
          sale =
            typeof product.salePrice === 'number' && product.salePrice > 0 && product.salePrice < orig
              ? product.salePrice
              : orig
        }

        if (sale > 0) {
          if (sale !== item.unitPrice) anyChanged = true
          item.unitPrice = sale
          item.originalPrice = orig
        }
      }
    }

    refreshingPrices.value = false
    if (anyChanged) {
      priceChangedNotice.value =
        'Giá một số sản phẩm đã thay đổi và vừa được cập nhật theo giá mới nhất.'
    }
    return { changed: anyChanged }
  }

  async function submitOrder(form) {
    if (!checkoutItems.value.length) {
      return { data: null, error: 'Chưa có sản phẩm nào để đặt hàng.' }
    }

    if (!checkoutIdempotencyKey.value) {
      checkoutIdempotencyKey.value = createIdempotencyKey()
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
    refreshCartPrices,
    submitOrder,
  }
}
