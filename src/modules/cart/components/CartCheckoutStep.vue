<script setup>
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { formatPrice } from '../../products/data/products.js'

defineProps({
  form: { type: Object, required: true },
  isBuyNowMode: { type: Boolean, default: false },
  buyNowItem: { type: Object, default: null },
  shippingFee: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  submitting: { type: Boolean, default: false },
  formError: { type: String, default: '' },
  priceChangedNotice: { type: String, default: '' },
})

defineEmits(['back', 'clear-notice', 'submit'])

const bankTransfer = SHOP_CONFIG.bankTransfer
</script>

<template>
  <form class="flex flex-1 flex-col overflow-hidden" @submit.prevent="$emit('submit')">
    <div class="flex-1 space-y-4 overflow-y-auto p-6">
      <button
        v-if="!isBuyNowMode"
        type="button"
        class="text-sm font-semibold text-slate-500 hover:text-orange-600"
        @click="$emit('back')"
      >
        ← Quay lại giỏ hàng
      </button>

      <div
        v-if="priceChangedNotice"
        class="flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800"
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

      <div
        v-if="isBuyNowMode && buyNowItem"
        class="flex gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 p-3"
      >
        <div class="size-16 shrink-0 overflow-hidden rounded-xl bg-white">
          <img
            v-if="buyNowItem.variantImage"
            :src="buyNowItem.variantImage"
            :alt="buyNowItem.productName"
            class="size-full object-cover"
          />
          <span v-else class="grid size-full place-items-center text-xs font-bold text-orange-400">
            SP
          </span>
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-bold text-slate-900">
            {{ buyNowItem.productName }}
          </p>
          <p v-if="buyNowItem.variant" class="text-xs text-slate-500">
            Phân loại: {{ buyNowItem.variant }}
          </p>
          <p class="mt-1 text-xs font-semibold text-orange-600">
            <span
              v-if="(buyNowItem.originalPrice || 0) > buyNowItem.unitPrice"
              class="mr-1.5 font-normal text-slate-400 line-through"
            >
              {{ formatPrice(buyNowItem.originalPrice) }}
            </span>
            {{ formatPrice(buyNowItem.unitPrice) }} × {{ buyNowItem.quantity }}
          </p>
        </div>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-semibold text-slate-700">Họ và tên *</label>
        <input
          v-model="form.fullName"
          type="text"
          maxlength="120"
          required
          placeholder="Nguyễn Văn A"
          class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-semibold text-slate-700">Số điện thoại *</label>
        <input
          v-model="form.phone"
          type="tel"
          maxlength="20"
          required
          placeholder="0397491105"
          class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-semibold text-slate-700">Địa chỉ nhận hàng *</label>
        <textarea
          v-model="form.address"
          rows="2"
          maxlength="300"
          required
          placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
          class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        ></textarea>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-semibold text-slate-700">
          Phương thức thanh toán
        </label>
        <div
          class="grid gap-2.5 text-sm"
          :class="bankTransfer.enabled ? 'grid-cols-2' : 'grid-cols-1'"
        >
          <button
            type="button"
            class="rounded-xl border px-3 py-2.5 font-semibold"
            :class="
              form.paymentMethod === 'cod'
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-slate-200 text-slate-600'
            "
            @click="form.paymentMethod = 'cod'"
          >
            Thanh toán COD
          </button>
          <button
            v-if="bankTransfer.enabled"
            type="button"
            class="rounded-xl border px-3 py-2.5 font-semibold"
            :class="
              form.paymentMethod === 'bank'
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-slate-200 text-slate-600'
            "
            @click="form.paymentMethod = 'bank'"
          >
            Chuyển khoản
          </button>
        </div>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-semibold text-slate-700">Ghi chú</label>
        <input
          v-model="form.note"
          type="text"
          maxlength="500"
          placeholder="Ví dụ: Giao giờ hành chính"
          class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
        />
      </div>

      <p v-if="formError" class="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
        {{ formError }}
      </p>
    </div>

    <footer class="border-t border-slate-100 p-6">
      <div class="mb-3 space-y-1 text-sm">
        <div class="flex justify-between text-slate-500">
          <span>Phí ship</span>
          <span>{{ shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee) }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="font-semibold text-slate-600">Tổng thanh toán</span>
          <span class="text-lg font-black text-orange-600">{{ formatPrice(totalAmount) }}</span>
        </div>
      </div>
      <button
        type="submit"
        :disabled="submitting"
        class="w-full rounded-xl bg-orange-600 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {{ submitting ? 'Đang gửi đơn hàng...' : 'Xác nhận đặt hàng' }}
      </button>
    </footer>
  </form>
</template>
