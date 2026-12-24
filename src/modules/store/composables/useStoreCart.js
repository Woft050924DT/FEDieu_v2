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

const cartItems = ref(loadCart())
const buyNowItem = ref(null)
const isCartOpen = ref(false)
const submittingOrder = ref(false)

watch(
  cartItems,
  (items) => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  },
  { deep: true },
)

watch(isCartOpen, (open) => {
  if (!open) buyNowItem.value = null
})

function buildCartItem({
  product,
  variantId = null,
  variant = '',
  unitPrice,
  variantImage = '',
  maxStock = 99,
  quantity = 1,
}) {
  const resolvedPrice = typeof unitPrice === 'number' ? unitPrice : product.price
  if (resolvedPrice <= 0) return null

  return {
    key: `${product.id}::${variantId || variant}`,
    productId: product.id,
    productSlug: product.slug,
    productName: product.name,
    variantId,
    variant,
    unitPrice: resolvedPrice,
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
      existing.maxStock = built.maxStock
    } else {
      cartItems.value.push(built)
    }
  }

  function buyNow(payload) {
    const built = buildCartItem(payload)
    if (!built) return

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

  async function submitOrder(form) {
    if (!checkoutItems.value.length) {
      return { data: null, error: 'Chưa có sản phẩm nào để đặt hàng.' }
    }

    submittingOrder.value = true
    const wasBuyNow = isBuyNowMode.value
    const payload = {
      customerName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      note: form.note.trim(),
      paymentMethod: form.paymentMethod,
      items: checkoutItems.value.map((item) => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
      })),
    }

    const res = await storeApi.createOrder(payload)
    submittingOrder.value = false
    if (res.error) return { data: null, error: res.error }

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
    submitOrder,
  }
}
