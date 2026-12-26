<script setup>
import { formatCurrency } from '../../../../stores/catalogStore.js'
import {
  BATCH_STATUS_CONFIG,
  PRODUCER_TYPE_LABELS,
  formatVnDateOnly,
} from '../../constants/inventory.js'

defineProps({
  batches: { type: Array, required: true },
})

defineEmits(['view'])

function summarizeItems(items = []) {
  if (!items.length) return '—'
  const first = items[0]
  const label = `${first.productName}${first.variantName ? ` (${first.variantName})` : ''} × ${first.quantity}`
  return items.length > 1 ? `${label} và ${items.length - 1} mặt hàng khác` : label
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[860px] text-left text-sm">
      <thead class="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wider text-slate-500">
        <tr>
          <th class="px-5 py-3 font-normal">Mã lô &amp; Ngày</th>
          <th class="px-4 py-3 font-normal">Nguồn / Thợ</th>
          <th class="px-4 py-3 font-normal">Thành phẩm</th>
          <th class="px-4 py-3 text-center font-normal">Tổng SL</th>
          <th class="px-4 py-3 text-right font-normal">Tổng chi phí</th>
          <th class="px-4 py-3 text-center font-normal">Trạng thái</th>
          <th class="px-5 py-3 text-right font-normal">Thao tác</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <tr
          v-for="batch in batches"
          :key="batch._id || batch.id"
          class="transition hover:bg-slate-50/60"
        >
          <td class="px-5 py-3.5 font-normal">
            <button
              type="button"
              class="cursor-pointer font-normal text-blue-600 transition hover:text-blue-700 hover:underline"
              title="Xem chi tiết lô sản xuất"
              @click="$emit('view', batch)"
            >
              {{ batch.code }}
            </button>
            <p class="mt-0.5 text-xs text-slate-400">{{ formatVnDateOnly(batch.producedAt) }}</p>
          </td>

          <td class="px-4 py-3.5 font-normal">
            <p class="text-slate-800">{{ batch.producerName || '—' }}</p>
            <p class="mt-0.5 text-xs text-slate-400">
              {{ PRODUCER_TYPE_LABELS[batch.producerType] || batch.producerType }}
            </p>
          </td>

          <td class="max-w-[280px] px-4 py-3.5 font-normal">
            <p class="truncate text-slate-700" :title="summarizeItems(batch.items)">
              {{ summarizeItems(batch.items) }}
            </p>
            <p v-if="batch.note" class="mt-0.5 truncate text-xs text-slate-400">
              {{ batch.note }}
            </p>
          </td>

          <td class="px-4 py-3.5 text-center font-normal text-slate-800">
            {{ batch.totalQuantity }} cái
          </td>

          <td class="px-4 py-3.5 text-right font-normal text-slate-900">
            {{ formatCurrency(batch.totalCost || 0) }}
          </td>

          <td class="px-4 py-3.5 text-center font-normal">
            <span
              class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-normal"
              :class="BATCH_STATUS_CONFIG[batch.status]?.badgeClass"
            >
              {{ BATCH_STATUS_CONFIG[batch.status]?.label || batch.status }}
            </span>
          </td>

          <td class="px-5 py-3.5 text-right font-normal">
            <div class="inline-flex items-center gap-1.5">
              <button
                type="button"
                class="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                title="Xem chi tiết lô"
                aria-label="Xem chi tiết lô"
                @click="$emit('view', batch)"
              >
                <svg class="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"
                    stroke="currentColor"
                    stroke-width="1.7"
                  />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.7" />
                </svg>
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="!batches.length">
          <td colspan="7" class="px-5 py-12 text-center font-normal text-slate-400">
            Chưa có lô sản xuất nào phù hợp với bộ lọc hiện tại.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
