import { computed, ref, watch } from 'vue'
import { storeApi } from '../api/storeApi.js'

const CART_STORAGE_KEY = 'dieu_cart_items_v2'
const FREE_SHIPPING_THRESHOLD = 500000
const DEFAULT_SHIPPING_FEE = 30000

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

const cartItems = ref(loadCart())
const isCartOpen = ref(false)
const submittingOrder = ref(false)

watch(
  cartItems,
  (items) => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  },
  { deep: true },
)

export function useStoreCart() {
  const cartCount = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const subtotal = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  )

  const shippingFee = computed(() =>
    subtotal.value === 0 || subtotal.value >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE,
  )

  const totalAmount = computed(() => subtotal.value + shippingFee.value)

  function addToCart({
    product,
    variantId = null,
    variant = '',
    unitPrice,
    variantImage = '',
    maxStock = 99,
    quantity = 1,
  }) {
    const resolvedPrice = typeof unitPrice === 'number' ? unitPrice : product.price
    if (resolvedPrice <= 0) return

    const key = `${product.id}::${variantId || variant}`
    const existing = cartItems.value.find((item) => item.key === key)
    if (existing) {
      existing.quantity = Math.min(maxStock, existing.quantity + quantity)
      existing.unitPrice = resolvedPrice
      existing.maxStock = maxStock
    } else {
      cartItems.value.push({
        key,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        variantId,
        variant,
        unitPrice: resolvedPrice,
        variantImage: variantImage || product.images?.[0]?.src || '',
        maxStock,
        quantity: Math.min(maxStock, Math.max(1, quantity)),
      })
    }
  }

  function buyNow(payload) {
    addToCart(payload)
    isCartOpen.value = true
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
    submittingOrder.value = true
    const payload = {
      customerName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      note: form.note.trim(),
      paymentMethod: form.paymentMethod,
      items: cartItems.value.map((item) => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
      })),
    }

    const res = await storeApi.createOrder(payload)
    submittingOrder.value = false
    if (res.error) return { data: null, error: res.error }

    clearCart()
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  return {
    cartItems,
    isCartOpen,
    submittingOrder,
    cartCount,
    subtotal,
    shippingFee,
    totalAmount,
    addToCart,
    buyNow,
    updateQuantity,
    removeItem,
    clearCart,
    submitOrder,
  }
}
