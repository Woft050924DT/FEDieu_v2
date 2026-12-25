<script setup>
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { formatPrice } from '../../products/data/products.js'
import { MAX_ORDER_ITEM_QUANTITY } from '../../store/composables/useStoreCart.js'

defineProps({
  items: { type: Array, required: true },
  subtotal: { type: Number, required: true },
  shippingFee: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  refreshingPrices: { type: Boolean, default: false },
  priceChangedNotice: { type: String, default: '' },
  quoteError: { type: String, default: '' },
})

defineEmits(['update-quantity', 'remove-item', 'clear-notice', 'clear-error', 'proceed'])

function itemQtyCap(item) {
  return Math.min(Math.max(0, Number(item.maxStock) || 0), MAX_ORDER_ITEM_QUANTITY)
}
</script>

<template>
  <div class="flex flex-1 flex-col overflow-hidden">
    <div
      v-if="quoteError"
      class="mx-6 mt-4 flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
      role="alert"
    >
      <p>{{ quoteError }}</p>
      <button
        type="button"
        class="shrink-0 opacity-70 hover:opacity-100"
        aria-label="Đóng lỗi"
        @click="$emit('clear-error')"
      >
        ✕
      </button>
    </div>

    <div
      v-if="priceChangedNotice"
      class="mx-6 mt-4 flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800"
      role="status"
    >
      <p>{{ priceChangedNotice }}</p>
      <button
        type="button"
        class="shrink-0 opacity-70 hover:opacity-100"
        aria-label="Đóng thông báo"
        @click="$emit('clear-notice')"
      >
        ✕
      </button>
    </div>

    <div v-if="items.length" class="flex-1 space-y-4 overflow-y-auto p-6">
      <article
        v-for="item in items"
        :key="item.key"
        class="flex gap-4 rounded-2xl border border-slate-100 p-3"
      >
        <div class="size-20 shrink-0 overflow-hidden rounded-xl bg-orange-50">
          <img
            v-if="item.variantImage"
            :src="item.variantImage"
            :alt="item.productName"
            class="size-full object-cover"
          />
          <span v-else class="grid size-full place-items-center text-sm font-bold text-orange-400">
            SP
          </span>
        </div>
        <div class="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <h3 class="truncate font-bold text-slate-900">
              {{ item.productName }}
            </h3>
            <p v-if="item.variant" class="mt-0.5 text-xs font-medium text-slate-500">
              Phân loại: {{ item.variant }}
            </p>
            <div class="mt-1 flex flex-wrap items-baseline gap-1.5">
              <span class="text-sm font-bold text-orange-600">
                {{ formatPrice(item.unitPrice) }}
              </span>
              <span
                v-if="(item.originalPrice || 0) > item.unitPrice"
                class="text-xs text-slate-400 line-through"
              >
                {{ formatPrice(item.originalPrice) }}
              </span>
            </div>
            <p v-if="itemQtyCap(item) <= 0" class="mt-1 text-xs font-semibold text-rose-600">
              Sản phẩm hiện đã hết hàng
            </p>
          </div>

          <div class="mt-2 flex items-center justify-between">
            <div class="inline-flex items-center rounded-lg border border-slate-200">
              <button
                type="button"
                class="px-2.5 py-1 text-sm hover:text-orange-600"
                aria-label="Giảm"
                @click="$emit('update-quantity', item.key, item.quantity - 1)"
              >
                −
              </button>
              <span class="min-w-7 text-center text-sm font-semibold">
                {{ item.quantity }}
              </span>
              <button
                type="button"
                :disabled="item.quantity >= itemQtyCap(item)"
                class="px-2.5 py-1 text-sm hover:text-orange-600 disabled:opacity-40"
                aria-label="Tăng"
                @click="$emit('update-quantity', item.key, item.quantity + 1)"
              >
                +
              </button>
            </div>
            <button
              type="button"
              class="text-xs font-semibold text-slate-400 hover:text-red-600"
              @click="$emit('remove-item', item.key)"
            >
              Xóa
            </button>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="grid flex-1 place-items-center p-8 text-center">
      <div>
        <p class="text-base font-semibold text-slate-700">Giỏ hàng đang trống</p>
        <p class="mt-1 text-sm text-slate-400">
          Hãy chọn một mẫu điếu ưng ý để thêm vào giỏ nhé.
        </p>
      </div>
    </div>

    <footer v-if="items.length" class="border-t border-slate-100 p-6">
      <div class="space-y-1.5 text-sm">
        <div class="flex justify-between text-slate-600">
          <span>Tạm tính</span>
          <span>{{ formatPrice(subtotal) }}</span>
        </div>
        <div class="flex justify-between text-slate-600">
          <span>Phí vận chuyển</span>
          <span>{{ shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee) }}</span>
        </div>
        <div class="flex items-center justify-between border-t border-slate-100 pt-2 text-base">
          <span class="font-semibold text-slate-700">Tổng cộng</span>
          <span class="text-xl font-black text-orange-600">{{ formatPrice(totalAmount) }}</span>
        </div>
      </div>
      <p v-if="shippingFee > 0" class="mt-2 text-xs text-slate-400">
        Miễn phí vận chuyển cho đơn từ {{ formatPrice(SHOP_CONFIG.shipping.freeThreshold) }}.
      </p>
      <button
        type="button"
        :disabled="refreshingPrices"
        class="mt-4 w-full rounded-xl bg-orange-600 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700 disabled:opacity-60"
        @click="$emit('proceed')"
      >
        {{ refreshingPrices ? 'Đang cập nhật giá...' : 'Tiến hành đặt hàng' }}
      </button>
    </footer>
  </div>
</template>
