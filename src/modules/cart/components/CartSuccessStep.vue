<script setup>
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { formatPrice } from '../../products/data/products.js'

defineProps({
  order: { type: Object, default: null },
  fallbackPhone: { type: String, default: '' },
  fallbackPaymentMethod: { type: String, default: 'cod' },
})

defineEmits(['close'])

const bankTransfer = SHOP_CONFIG.bankTransfer
</script>

<template>
  <div class="grid flex-1 place-items-center p-8 text-center">
    <div class="max-w-xs">
      <span class="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-600">
        ✓
      </span>
      <h3 class="mt-4 text-xl font-extrabold text-slate-900">
        Cảm ơn bạn đã đặt hàng!
      </h3>
      <p class="mt-2 text-sm text-slate-600">
        Mã đơn của bạn là
        <span class="font-bold text-slate-900">#{{ order?.code }}</span>.
        Chúng tôi sẽ gọi xác nhận qua số
        <span class="font-semibold">{{ order?.phone || fallbackPhone }}</span>
        trong thời gian sớm nhất.
      </p>

      <p v-if="order?.total" class="mt-2 text-sm font-semibold text-slate-700">
        Tổng thanh toán:
        <span class="text-orange-600">{{ formatPrice(order.total) }}</span>
      </p>

      <div
        v-if="bankTransfer.enabled && (order?.paymentMethod || fallbackPaymentMethod) === 'bank'"
        class="mt-4 rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-left text-xs leading-5 text-slate-700"
      >
        <p class="font-bold text-orange-800">Thông tin chuyển khoản</p>
        <p class="mt-1.5">
          <span class="text-slate-500">Ngân hàng:</span> {{ bankTransfer.bankName }}
        </p>
        <p>
          <span class="text-slate-500">Số tài khoản:</span>
          <span class="font-semibold text-slate-900">{{ bankTransfer.accountNumber }}</span>
        </p>
        <p>
          <span class="text-slate-500">Chủ tài khoản:</span> {{ bankTransfer.accountHolder }}
        </p>
        <p v-if="order?.total">
          <span class="text-slate-500">Số tiền:</span>
          <span class="font-bold text-orange-700">{{ formatPrice(order.total) }}</span>
        </p>
        <p>
          <span class="text-slate-500">Nội dung CK:</span>
          <span class="font-bold text-slate-900">
            {{ order?.code }} {{ order?.phone || fallbackPhone }}
          </span>
        </p>
      </div>

      <div class="mt-6 flex flex-col gap-2.5">
        <RouterLink
          v-if="order?.code"
          :to="{
            name: 'order-lookup',
            query: { code: order.code, phone: order.phone },
          }"
          class="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          @click="$emit('close')"
        >
          Theo dõi đơn hàng
        </RouterLink>
        <button
          type="button"
          class="w-full rounded-xl bg-orange-600 py-3 font-bold text-white hover:bg-orange-700"
          @click="$emit('close')"
        >
          Tiếp tục mua sắm
        </button>
      </div>
    </div>
  </div>
</template>
