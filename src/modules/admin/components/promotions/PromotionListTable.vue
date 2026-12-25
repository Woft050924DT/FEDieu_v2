<script setup>
import { computed } from 'vue'
import { PROMOTION_STATUS_CONFIG } from '../../../../constants/status.js'
import { formatDateTimeVN } from '../../../../helpers/dateTime.js'
import {
  formatPromotionValue,
  getPromotionStatus,
} from '../../../../helpers/promotionPricing.js'
import { formatCurrency } from '../../../../stores/catalogStore.js'

const props = defineProps({
  promotions: { type: Array, required: true },
  busyId: { type: String, default: null },
})

defineEmits(['edit', 'toggle', 'delete'])

const tableColumns = [
  { key: 'name', label: 'Chương trình', className: 'px-5 py-3 font-medium' },
  { key: 'discount', label: 'Mức giảm', className: 'px-4 py-3 font-medium' },
  { key: 'time', label: 'Thời gian áp dụng', className: 'px-4 py-3 font-medium' },
  { key: 'products', label: 'Sản phẩm', className: 'px-4 py-3 text-center font-medium' },
  { key: 'report', label: 'Hiệu quả', className: 'px-4 py-3 text-right font-medium' },
  { key: 'status', label: 'Trạng thái', className: 'px-4 py-3 text-center font-medium' },
  { key: 'actions', label: 'Thao tác', className: 'px-5 py-3 text-right font-medium' },
]

const promotionRows = computed(() =>
  props.promotions.map((promo) => {
    const statusKey = getPromotionStatus(promo)
    const isExpired = new Date(promo.endAt).getTime() <= Date.now()
    return {
      promo,
      statusMeta: { key: statusKey, ...PROMOTION_STATUS_CONFIG[statusKey] },
      canToggle: statusKey !== 'ended' && !isExpired,
      valueLabel: formatPromotionValue(promo),
      startLabel: formatDateTimeVN(promo.startAt),
      endLabel: formatDateTimeVN(promo.endAt),
    }
  }),
)
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[960px] text-left text-sm">
      <thead class="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wider text-slate-500">
        <tr>
          <th v-for="col in tableColumns" :key="col.key" :class="col.className">
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <tr
          v-for="row in promotionRows"
          :key="row.promo.id"
          class="transition hover:bg-slate-50/60"
        >
          <td class="px-5 py-3.5">
            <div class="min-w-0 max-w-xs">
              <button
                type="button"
                class="block max-w-full truncate text-left font-medium text-slate-900 hover:text-orange-600"
                @click="$emit('edit', row.promo)"
              >
                {{ row.promo.name }}
              </button>
              <p v-if="row.promo.description" class="mt-0.5 truncate text-xs text-slate-400">
                {{ row.promo.description }}
              </p>
            </div>
          </td>

          <td class="px-4 py-3.5">
            <span class="inline-flex items-center rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
              {{ row.valueLabel }}
            </span>
          </td>

          <td class="px-4 py-3.5 text-xs text-slate-600">
            <p><span class="text-slate-400">Từ:</span> {{ row.startLabel }}</p>
            <p class="mt-0.5"><span class="text-slate-400">Đến:</span> {{ row.endLabel }}</p>
          </td>

          <td class="px-4 py-3.5 text-center">
            <span class="font-medium text-slate-800">{{ row.promo.productIds?.length || 0 }} SP</span>
          </td>

          <td class="px-4 py-3.5 text-right text-xs">
            <p class="font-medium text-slate-900">{{ row.promo.stats?.orderCount || 0 }} đơn</p>
            <p class="mt-0.5 text-slate-400">
              Giảm {{ formatCurrency(row.promo.stats?.discountTotal || 0) }}
            </p>
          </td>

          <td class="px-4 py-3.5 text-center">
            <div class="inline-flex flex-col items-center gap-1.5">
              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
                :class="row.statusMeta.badgeClass"
              >
                <span class="size-1.5 rounded-full" :class="row.statusMeta.dotClass"></span>
                {{ row.statusMeta.label }}
              </span>
              <button
                v-if="row.canToggle"
                type="button"
                :disabled="busyId === row.promo.id"
                class="text-[11px] font-medium text-slate-500 underline-offset-2 transition hover:text-slate-900 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                @click="$emit('toggle', row.promo)"
              >
                {{ row.promo.isActive ? 'Tắt chương trình' : 'Bật lại' }}
              </button>
            </div>
          </td>

          <td class="px-5 py-3.5 text-right">
            <div class="inline-flex items-center gap-1.5">
              <button
                type="button"
                class="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                title="Xem & chỉnh sửa"
                aria-label="Xem và chỉnh sửa chương trình"
                @click="$emit('edit', row.promo)"
              >
                <svg class="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M16.862 4.487a2.1 2.1 0 1 1 2.97 2.97L8.25 19.04 4 20l.96-4.25L16.862 4.487Z"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                class="grid size-8 place-items-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
                title="Xóa chương trình"
                aria-label="Xóa chương trình"
                @click="$emit('delete', row.promo)"
              >
                <svg class="size-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M4 7h16m-10 4v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="!promotionRows.length">
          <td colspan="7" class="px-5 py-12 text-center text-slate-400">
            Chưa có chương trình giảm giá nào phù hợp với bộ lọc hiện tại.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
