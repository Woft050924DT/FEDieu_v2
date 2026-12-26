<script setup>
import { formatPrice } from '../../../products/data/products.js'
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_METHOD_LABELS,
  getOrderPaymentDisplay,
} from '../../composables/useAdminOrders.js'

defineProps({
  orders: { type: Array, required: true },
})
</script>

<template>
  <section class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
    <header class="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
      <div>
        <h3 class="text-base font-semibold text-slate-900">Đơn hàng mới nhất</h3>
        <p class="text-xs text-slate-500">
          Ưu tiên xử lý các đơn đang ở trạng thái Chờ xác nhận
        </p>
      </div>
      <RouterLink
        to="/admin/orders"
        class="text-sm font-normal text-orange-600 hover:text-orange-700"
      >
        Xem tất cả →
      </RouterLink>
    </header>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[640px] text-left text-sm">
        <thead class="border-b border-slate-100 bg-slate-50/70 text-xs font-normal uppercase tracking-wider text-slate-500">
          <tr>
            <th class="px-5 py-3 font-normal">Mã đơn</th>
            <th class="px-5 py-3 font-normal">Khách hàng</th>
            <th class="px-5 py-3 font-normal">Sản phẩm</th>
            <th class="px-5 py-3 font-normal">Thanh toán</th>
            <th class="px-5 py-3 text-right font-normal">Tổng tiền</th>
            <th class="px-5 py-3 text-right font-normal">Trạng thái</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="order in orders"
            :key="order.code"
            class="transition hover:bg-slate-50/60"
          >
            <td class="px-5 py-3.5 font-normal text-slate-900">
              <RouterLink
                :to="{ name: 'admin-orders', query: { code: order.code } }"
                class="text-blue-600 transition hover:text-blue-700 hover:underline"
              >
                #{{ order.code }}
              </RouterLink>
              <p class="mt-0.5 text-xs font-normal text-slate-400">
                {{ order.createdAt }}
              </p>
            </td>
            <td class="px-5 py-3.5">
              <p class="font-normal text-slate-800">{{ order.customerName }}</p>
              <p class="text-xs text-slate-500">{{ order.phone }}</p>
            </td>
            <td class="max-w-[220px] truncate px-5 py-3.5 text-slate-600" :title="order.itemSummary">
              {{ order.itemSummary }}
            </td>
            <td class="px-5 py-3.5">
              <p class="text-slate-800">{{ PAYMENT_METHOD_LABELS[order.paymentMethod] }}</p>
              <span
                class="mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-normal"
                :class="getOrderPaymentDisplay(order).badgeClass"
              >
                {{ getOrderPaymentDisplay(order).label }}
              </span>
            </td>
            <td class="px-5 py-3.5 text-right font-normal text-slate-900">
              {{ formatPrice(order.total) }}
            </td>
            <td class="px-5 py-3.5 text-right">
              <span
                class="inline-flex rounded-full border px-2.5 py-1 text-xs font-normal"
                :class="ORDER_STATUS_CONFIG[order.status]?.badgeClass"
              >
                {{ ORDER_STATUS_CONFIG[order.status]?.label }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
