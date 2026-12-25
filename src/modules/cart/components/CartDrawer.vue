<script setup>
import { reactive, ref, watch } from 'vue'
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { isValidVnPhone, normalizeVnPhone } from '../../../helpers/phone.js'
import { useStoreCart } from '../../store/composables/useStoreCart.js'
import CartCheckoutStep from './CartCheckoutStep.vue'
import CartItemsStep from './CartItemsStep.vue'
import CartSuccessStep from './CartSuccessStep.vue'

const {
  cartItems,
  buyNowItem,
  isBuyNowMode,
  isCartOpen,
  submittingOrder,
  refreshingPrices,
  priceChangedNotice,
  cartQuoteError,
  subtotal,
  shippingFee,
  totalAmount,
  checkoutShippingFee,
  checkoutTotalAmount,
  clearBuyNow,
  clearPriceChangedNotice,
  clearCartQuoteError,
  refreshCartPrices,
  updateQuantity,
  removeItem,
  submitOrder: submitCartOrder,
} = useStoreCart()

const step = ref('cart') // 'cart' | 'checkout' | 'success'
const createdOrder = ref(null)
const formError = ref('')

const bankTransfer = SHOP_CONFIG.bankTransfer

const form = reactive({
  fullName: '',
  phone: '',
  address: '',
  note: '',
  paymentMethod: 'cod',
})

watch(isCartOpen, async (open) => {
  if (open) {
    formError.value = ''
    createdOrder.value = null
    step.value = isBuyNowMode.value ? 'checkout' : 'cart'
    const res = await refreshCartPrices()
    if (!res.ok && isBuyNowMode.value) {
      formError.value = res.error
    }
  } else {
    step.value = 'cart'
    createdOrder.value = null
    formError.value = ''
    clearBuyNow()
  }
})

async function goToCheckout() {
  const res = await refreshCartPrices()
  if (!res.ok) return
  step.value = 'checkout'
}

function closeDrawer() {
  isCartOpen.value = false
}

async function handleSubmitOrder() {
  if (submittingOrder.value) return
  formError.value = ''
  if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
    formError.value = 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng.'
    return
  }

  const normalizedPhone = normalizeVnPhone(form.phone)
  if (!isValidVnPhone(normalizedPhone)) {
    formError.value =
      'Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09).'
    return
  }

  const { data, error } = await submitCartOrder({
    ...form,
    phone: normalizedPhone,
    paymentMethod: bankTransfer.enabled ? form.paymentMethod : 'cod',
  })
  if (error) {
    formError.value = error
    return
  }

  createdOrder.value = data
  step.value = 'success'
}
</script>

<template>
  <div
    v-if="isCartOpen"
    class="fixed inset-0 z-50 flex justify-end"
    role="dialog"
    aria-modal="true"
    aria-label="Giỏ hàng"
  >
    <div
      class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
      @click="closeDrawer"
    ></div>

    <aside class="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
      <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <h2 class="text-lg font-extrabold text-slate-900">
          {{
            step === 'cart'
              ? 'Giỏ hàng của bạn'
              : step === 'checkout'
                ? isBuyNowMode
                  ? 'Mua ngay'
                  : 'Thông tin đặt hàng'
                : 'Đặt hàng thành công'
          }}
        </h2>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          aria-label="Đóng giỏ hàng"
          @click="closeDrawer"
        >
          ✕
        </button>
      </header>

      <CartItemsStep
        v-if="step === 'cart'"
        :items="cartItems"
        :subtotal="subtotal"
        :shipping-fee="shippingFee"
        :total-amount="totalAmount"
        :refreshing-prices="refreshingPrices"
        :price-changed-notice="priceChangedNotice"
        :quote-error="cartQuoteError"
        @update-quantity="updateQuantity"
        @remove-item="removeItem"
        @clear-notice="clearPriceChangedNotice"
        @clear-error="clearCartQuoteError"
        @proceed="goToCheckout"
      />

      <CartCheckoutStep
        v-else-if="step === 'checkout'"
        :form="form"
        :is-buy-now-mode="isBuyNowMode"
        :buy-now-item="buyNowItem"
        :shipping-fee="checkoutShippingFee"
        :total-amount="checkoutTotalAmount"
        :submitting="submittingOrder"
        :form-error="formError"
        :price-changed-notice="priceChangedNotice"
        @back="step = 'cart'"
        @clear-notice="clearPriceChangedNotice"
        @submit="handleSubmitOrder"
      />

      <CartSuccessStep
        v-else
        :order="createdOrder"
        :fallback-phone="form.phone"
        :fallback-payment-method="form.paymentMethod"
        @close="closeDrawer"
      />
    </aside>
  </div>
</template>
