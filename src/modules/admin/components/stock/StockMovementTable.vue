<script setup>
import { formatDateTimeVN } from '../../../../helpers/dateTime.js'
import { STOCK_MOVEMENT_TYPE_CONFIG } from '../../constants/inventory.js'

defineProps({
  movements: { type: Array, required: true },
  hideProductColumn: { type: Boolean, default: false },
})
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[780px] text-left text-sm">
      <thead class="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wider text-slate-500">
        <tr>
          <th class="px-5 py-3 font-normal">Thời gian</th>
          <th v-if="!hideProductColumn" class="px-4 py-3 font-normal">Sản phẩm</th>
          <th class="px-4 py-3 font-normal">Loại</th>
          <th class="px-4 py-3 text-center font-normal">Biến động</th>
          <th class="px-4 py-3 text-center font-normal">Tồn kho</th>
          <th class="px-4 py-3 font-normal">Chứng từ / Lý do</th>
          <th class="px-5 py-3 text-right font-normal">Người thực hiện</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <tr
          v-for="item in movements"
          :key="item._id || item.id"
          class="transition hover:bg-slate-50/60"
        >
          <td class="whitespace-nowrap px-5 py-3 text-xs font-normal text-slate-500">
            {{ formatDateTimeVN(item.createdAt) }}
          </td>

          <td v-if="!hideProductColumn" class="px-4 py-3 font-normal">
            <p class="text-slate-900">{{ item.productName }}</p>
            <p v-if="item.variantName" class="text-xs text-slate-400">{{ item.variantName }}</p>
          </td>

          <td class="px-4 py-3 font-normal">
            <span
              class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-normal"
              :class="STOCK_MOVEMENT_TYPE_CONFIG[item.type]?.badgeClass"
            >
              {{ STOCK_MOVEMENT_TYPE_CONFIG[item.type]?.label || item.type }}
            </span>
          </td>

          <td
            class="px-4 py-3 text-center font-normal"
            :class="item.delta > 0 ? 'text-emerald-600' : 'text-rose-600'"
          >
            {{ item.delta > 0 ? `+${item.delta}` : item.delta }}
          </td>

          <td class="whitespace-nowrap px-4 py-3 text-center text-xs font-normal text-slate-600">
            {{ item.beforeStock }} → {{ item.afterStock }}
          </td>

          <td class="max-w-[260px] px-4 py-3 font-normal">
            <p v-if="item.refCode" class="text-xs text-slate-800">{{ item.refCode }}</p>
            <p class="truncate text-xs text-slate-500" :title="item.reason">
              {{ item.reason || '—' }}
            </p>
          </td>

          <td class="whitespace-nowrap px-5 py-3 text-right text-xs font-normal text-slate-500">
            {{ item.actorName || 'Hệ thống' }}
          </td>
        </tr>

        <tr v-if="!movements.length">
          <td :colspan="hideProductColumn ? 6 : 7" class="px-5 py-12 text-center font-normal text-slate-400">
            Chưa có lịch sử biến động kho nào.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
