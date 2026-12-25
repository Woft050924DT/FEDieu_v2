<script setup>
import { formatCurrency } from '../../../../stores/catalogStore.js'
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_METHOD_LABELS,
  getOrderPaymentDisplay,
} from '../../composables/useAdminOrders.js'

defineProps({
  orders: { type: Array, required: true },
  busyOrderId: { type: String, default: null },
})

defineEmits(['view', 'advance-status', 'toggle-payment'])

const tableColumns = [
  { key: 'code', label: 'Mã đơn', className: 'px-5 py-3 font-medium' },
  { key: 'customer', label: 'Khách hàng', className: 'px-4 py-3 font-medium' },
  { key: 'items', label: 'Sản phẩm', className: 'px-4 py-3 font-medium' },
  { key: 'payment', label: 'Thanh toán', className: 'px-4 py-3 font-medium' },
  { key: 'total', label: 'Tổng tiền', className: 'px-4 py-3 text-right font-medium' },
  { key: 'status', label: 'Trạng thái', className: 'px-4 py-3 text-center font-medium' },
  { key: 'actions', label: 'Thao tác', className: 'px-5 py-3 text-right font-medium' },
]
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[860px] text-left text-sm">
      <thead class="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wider text-slate-500">
        <tr>
          <th
            v-for="column in tableColumns"
            :key="column.key"
            :class="column.className"
          >
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <tr
          v-for="order in orders"
          :key="order.id"
          class="transition hover:bg-slate-50/60"
        >
          <td class="whitespace-nowrap px-5 py-3.5">
            <button
              type="button"
              class="cursor-pointer font-medium text-blue-600 transition hover:text-blue-700 hover:underline"
              title="Bấm để xem chi tiết đơn hàng"
              @click="$emit('view', order)"
            >
              #{{ order.code }}
            </button>
            <p class="mt-0.5 text-xs text-slate-400">{{ order.createdAt }}</p>
          </td>

          <td class="px-4 py-3.5">
            <p class="font-medium text-slate-900">{{ order.customerName }}</p>
            <p class="mt-0.5 text-xs text-slate-500">{{ order.phone }}</p>
          </td>

          <td class="max-w-[240px] px-4 py-3.5 text-slate-600">
            <p class="truncate" :title="order.itemSummary">{{ order.itemSummary }}</p>
            <p class="mt-0.5 text-xs text-slate-400">{{ order.items.length }} dòng sản phẩm</p>
          </td>

          <td class="whitespace-nowrap px-4 py-3.5">
            <p class="text-slate-800">{{ PAYMENT_METHOD_LABELS[order.paymentMethod] }}</p>
            <button
              type="button"
              :disabled="
                order.status === 'cancelled' ||
                order.status === 'completed' ||
                busyOrderId === order.id
              "
              class="mt-0.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60"
              :class="
                order.status === 'cancelled' || order.status === 'completed'
                  ? getOrderPaymentDisplay(order).textClass
                  : order.paymentStatus === 'paid'
                    ? 'text-emerald-600 hover:underline'
                    : 'text-blue-600 hover:text-blue-700 hover:underline'
              "
              :title="
                order.status === 'cancelled'
                  ? 'Đơn đã hủy'
                  : order.status === 'completed'
                    ? 'Đơn đã hoàn thành'
                    : 'Bấm để cập nhật trạng thái thanh toán'
              "
              @click="$emit('toggle-payment', order)"
            >
              {{ getOrderPaymentDisplay(order).label }}
            </button>
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-right font-medium text-slate-900">
            {{ formatCurrency(order.total) }}
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-center">
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
              :class="ORDER_STATUS_CONFIG[order.status]?.badgeClass"
            >
              <span
                class="size-1.5 rounded-full"
                :class="ORDER_STATUS_CONFIG[order.status]?.dotClass"
              ></span>
              {{ ORDER_STATUS_CONFIG[order.status]?.label }}
            </span>
          </td>

          <td class="px-5 py-3.5 text-right">
            <div class="inline-flex items-center gap-1.5">
              <button
                type="button"
                class="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                title="Xem chi tiết đơn hàng"
                aria-label="Xem chi tiết đơn hàng"
                @click="$emit('view', order)"
              >
                <svg class="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12Z"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle cx="12" cy="12" r="2.75" stroke="currentColor" stroke-width="1.7" />
                </svg>
              </button>

              <button
                v-if="ORDER_STATUS_CONFIG[order.status]?.nextStatus"
                type="button"
                :disabled="busyOrderId === order.id"
                class="grid size-8 place-items-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                :title="ORDER_STATUS_CONFIG[order.status]?.nextLabel"
                :aria-label="ORDER_STATUS_CONFIG[order.status]?.nextLabel"
                @click="$emit('advance-status', order)"
              >
                <svg class="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m5 13 4 4L19 7"
                    stroke="currentColor"
                    stroke-width="1.9"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="!orders.length">
          <td :colspan="tableColumns.length" class="px-5 py-12 text-center text-slate-400">
            Không có đơn hàng nào phù hợp với bộ lọc hiện tại.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
