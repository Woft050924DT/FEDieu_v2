<script setup>
import { formatCurrency } from '../../../../stores/catalogStore.js'
import { ORDER_STATUS_CONFIG } from '../../composables/useAdminOrders.js'

defineProps({
  open: { type: Boolean, default: false },
  customer: { type: Object, default: null },
  orders: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

defineEmits(['close'])
</script>

<template>
  <div
    v-if="open && customer"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="`Lịch sử đơn hàng của ${customer.customerName}`"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>

    <div class="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div>
          <h3 class="text-lg font-semibold text-slate-900">{{ customer.customerName }}</h3>
          <p class="text-xs text-slate-500">{{ customer.phone }} · {{ customer.address }}</p>
        </div>
        <button
          type="button"
          class="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Đóng"
          @click="$emit('close')"
        >
          ✕
        </button>
      </header>

      <div class="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        <div class="grid grid-cols-3 gap-3">
          <div class="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-center">
            <p class="text-xs text-slate-500">Tổng số đơn</p>
            <p class="mt-1 text-lg font-semibold text-slate-900">{{ customer.totalOrders }}</p>
          </div>
          <div class="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-center">
            <p class="text-xs text-slate-500">Hoàn thành</p>
            <p class="mt-1 text-lg font-semibold text-emerald-600">{{ customer.completedOrders }}</p>
          </div>
          <div class="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-center">
            <p class="text-xs text-slate-500">Tổng chi tiêu</p>
            <p class="mt-1 text-lg font-semibold text-orange-600">
              {{ formatCurrency(customer.totalSpent) }}
            </p>
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-slate-200">
          <div v-if="loading" class="px-4 py-8 text-center text-sm text-slate-400">
            Đang tải lịch sử đơn hàng...
          </div>
          <div v-else-if="error" class="px-4 py-8 text-center text-sm text-rose-600">
            {{ error }}
          </div>
          <table v-else class="w-full text-left text-sm">
            <thead class="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500">
              <tr>
                <th class="px-4 py-2.5 font-medium">Mã đơn</th>
                <th class="px-4 py-2.5 font-medium">Sản phẩm</th>
                <th class="px-4 py-2.5 text-right font-medium">Tổng tiền</th>
                <th class="px-4 py-2.5 text-right font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="order in orders" :key="order.id" class="hover:bg-slate-50/60">
                <td class="whitespace-nowrap px-4 py-3">
                  <RouterLink
                    :to="{ name: 'admin-orders', query: { code: order.code } }"
                    class="font-medium text-blue-600 hover:text-blue-700 hover:underline"
                    @click="$emit('close')"
                  >
                    #{{ order.code }}
                  </RouterLink>
                  <p class="text-[11px] text-slate-400">{{ order.createdAt }}</p>
                </td>
                <td class="max-w-[200px] truncate px-4 py-3 text-xs text-slate-600" :title="order.itemSummary">
                  {{ order.itemSummary }}
                </td>
                <td class="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-900">
                  {{ formatCurrency(order.total) }}
                </td>
                <td class="whitespace-nowrap px-4 py-3 text-right">
                  <span
                    class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                    :class="ORDER_STATUS_CONFIG[order.status]?.badgeClass"
                  >
                    {{ ORDER_STATUS_CONFIG[order.status]?.label }}
                  </span>
                </td>
              </tr>
              <tr v-if="!orders.length">
                <td colspan="4" class="px-4 py-8 text-center text-xs text-slate-400">
                  Khách hàng chưa có đơn hàng nào.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <footer class="flex justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
        <button
          type="button"
          class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('close')"
        >
          Đóng
        </button>
      </footer>
    </div>
  </div>
</template>
