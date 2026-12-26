<script setup>
import { formatCurrency } from '../../../../stores/catalogStore.js'

defineProps({
  customers: { type: Array, required: true },
})

defineEmits(['view-orders'])

const tableColumns = [
  { key: 'name', label: 'Khách hàng', className: 'px-5 py-3 font-normal' },
  { key: 'phone', label: 'Số điện thoại', className: 'px-4 py-3 font-normal' },
  { key: 'address', label: 'Địa chỉ gần nhất', className: 'px-4 py-3 font-normal' },
  { key: 'orders', label: 'Số đơn', className: 'px-4 py-3 text-center font-normal' },
  { key: 'spent', label: 'Tổng chi tiêu', className: 'px-4 py-3 text-right font-normal' },
  { key: 'lastOrder', label: 'Đặt gần nhất', className: 'px-4 py-3 text-right font-normal' },
  { key: 'actions', label: 'Thao tác', className: 'px-5 py-3 text-right font-normal' },
]
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[820px] text-left text-sm">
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
          v-for="customer in customers"
          :key="customer.phone"
          class="transition hover:bg-slate-50/60"
        >
          <td class="whitespace-nowrap px-5 py-3.5">
            <p class="font-normal text-slate-900">{{ customer.customerName }}</p>
            <p class="mt-0.5 text-xs text-slate-400">
              Hoàn thành: {{ customer.completedOrders }}
              <span v-if="customer.cancelledOrders > 0" class="text-rose-500">
                · Hủy: {{ customer.cancelledOrders }}
              </span>
            </p>
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-slate-700">
            {{ customer.phone }}
          </td>

          <td class="max-w-[260px] px-4 py-3.5 text-slate-600">
            <p class="truncate" :title="customer.address">{{ customer.address }}</p>
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-center">
            <button
              type="button"
              class="cursor-pointer font-normal text-blue-600 transition hover:text-blue-700 hover:underline"
              title="Bấm để xem lịch sử đơn hàng"
              @click="$emit('view-orders', customer)"
            >
              {{ customer.totalOrders }} đơn
            </button>
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-right font-normal text-slate-900">
            {{ formatCurrency(customer.totalSpent) }}
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-right text-xs text-slate-500">
            {{ customer.lastOrderAt }}
          </td>

          <td class="px-5 py-3.5 text-right">
            <div class="inline-flex items-center gap-1.5">
              <button
                type="button"
                class="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                title="Xem lịch sử đơn hàng"
                aria-label="Xem lịch sử đơn hàng"
                @click="$emit('view-orders', customer)"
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
            </div>
          </td>
        </tr>

        <tr v-if="!customers.length">
          <td :colspan="tableColumns.length" class="px-5 py-12 text-center text-slate-400">
            Không có khách hàng nào phù hợp.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
