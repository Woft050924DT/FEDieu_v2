<script setup>
import { formatCurrency } from '../../../../stores/catalogStore.js'

defineProps({
  isActive: { type: Boolean, required: true },
  statusPreview: { type: Object, required: true },
  isEditMode: { type: Boolean, default: false },
  stats: { type: Object, default: null },
})

defineEmits(['update:isActive'])
</script>

<template>
  <div class="space-y-5">
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <header class="border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Trạng thái</h4>
      </header>
      <div class="space-y-4 p-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-xs font-medium text-slate-700">Kích hoạt chương trình</p>
            <p class="mt-0.5 text-[11px] text-slate-400">
              Tắt công tắc để dừng chương trình trước hạn.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            :aria-checked="isActive"
            class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition"
            :class="isActive ? 'bg-orange-600' : 'bg-slate-300'"
            @click="$emit('update:isActive', !isActive)"
          >
            <span
              class="inline-block size-4 rounded-full bg-white shadow transition"
              :class="isActive ? 'translate-x-6' : 'translate-x-1'"
            ></span>
          </button>
        </div>

        <div class="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
          <span class="text-slate-500">Trạng thái hiển thị</span>
          <span
            class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-medium"
            :class="statusPreview.badgeClass"
          >
            <span class="size-1.5 rounded-full" :class="statusPreview.dotClass"></span>
            {{ statusPreview.label }}
          </span>
        </div>
      </div>
    </section>

    <section
      v-if="isEditMode && stats"
      class="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <header class="border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Báo cáo hiệu quả</h4>
        <p class="mt-0.5 text-[11px] text-slate-400">Không tính các đơn hàng đã hủy.</p>
      </header>
      <div class="grid grid-cols-2 gap-3 p-5">
        <div class="rounded-xl bg-slate-50 p-3">
          <p class="text-[11px] text-slate-500">Số đơn áp dụng</p>
          <p class="mt-1 text-lg font-semibold text-slate-900">{{ stats.orderCount || 0 }}</p>
        </div>
        <div class="rounded-xl bg-slate-50 p-3">
          <p class="text-[11px] text-slate-500">Số SP đã bán</p>
          <p class="mt-1 text-lg font-semibold text-slate-900">{{ stats.soldQuantity || 0 }}</p>
        </div>
        <div class="col-span-2 rounded-xl bg-orange-50/70 p-3">
          <p class="text-[11px] text-orange-700">Tổng tiền đã giảm</p>
          <p class="mt-1 text-lg font-semibold text-orange-700">
            {{ formatCurrency(stats.discountTotal || 0) }}
          </p>
        </div>
        <div class="col-span-2 rounded-xl bg-emerald-50/70 p-3">
          <p class="text-[11px] text-emerald-700">Doanh thu từ chương trình</p>
          <p class="mt-1 text-lg font-semibold text-emerald-700">
            {{ formatCurrency(stats.revenueTotal || 0) }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
