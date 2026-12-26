<script setup>
import { LOW_STOCK_THRESHOLD } from '../../../../stores/catalogStore.js'

defineProps({
  items: { type: Array, required: true },
  totalProducts: { type: Number, default: 0 },
  shownProducts: { type: Number, default: 0 },
})
</script>

<template>
  <section
    class="overflow-hidden rounded-2xl border bg-white shadow-xs"
    :class="items.length ? 'border-amber-200/90' : 'border-slate-200/80'"
    aria-label="Cảnh báo tồn kho thấp"
  >
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
      <div class="flex items-center gap-2.5">
        <span
          class="grid size-8 place-items-center rounded-xl text-sm font-bold"
          :class="items.length ? 'bg-amber-100 text-amber-700' : 'bg-emerald-50 text-emerald-600'"
          aria-hidden="true"
        >
          {{ items.length ? '!' : '✓' }}
        </span>
        <div>
          <h3 class="text-base font-semibold text-slate-900">
            Cảnh báo tồn kho thấp (≤ {{ LOW_STOCK_THRESHOLD }} cái)
          </h3>
          <p class="text-xs text-slate-500">
            <template v-if="items.length">
              Có {{ items.length }} mặt hàng / phân loại cần nhập thêm hàng
              <span v-if="totalProducts > shownProducts">
                (đang hiển thị {{ shownProducts }}/{{ totalProducts }} sản phẩm tồn thấp)
              </span>
            </template>
            <template v-else>
              Tất cả sản phẩm đang bán đều còn trên {{ LOW_STOCK_THRESHOLD }} cái
            </template>
          </p>
        </div>
      </div>

      <RouterLink
        :to="{ name: 'admin-products', query: { stock: 'low' } }"
        class="text-sm font-normal text-orange-600 hover:text-orange-700"
      >
        Xem ở Sản phẩm →
      </RouterLink>
    </header>

    <div v-if="items.length" class="divide-y divide-slate-100">
      <div
        v-for="item in items"
        :key="item.key"
        class="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition hover:bg-slate-50/70 sm:px-6"
      >
        <div class="flex min-w-0 items-center gap-3">
          <div class="size-10 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-orange-50">
            <img v-if="item.image" :src="item.image" :alt="item.productName" class="size-full object-cover" />
            <span v-else class="grid size-full place-items-center text-xs font-bold text-orange-400">SP</span>
          </div>
          <div class="min-w-0">
            <p class="truncate text-sm font-medium text-slate-900">{{ item.productName }}</p>
            <p v-if="item.variantName" class="text-xs text-slate-500">Phân loại: {{ item.variantName }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <span
            class="inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium"
            :class="
              item.severity === 'out'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-amber-200 bg-amber-50 text-amber-700'
            "
          >
            {{ item.severity === 'out' ? 'Hết hàng (0)' : `Sắp hết (${item.stock} cái)` }}
          </span>

          <RouterLink
            :to="{
              name: 'admin-production',
              query: {
                productId: item.productId,
                ...(item.variantId ? { variantId: item.variantId } : {}),
              },
            }"
            class="rounded-lg border border-slate-200 px-3 py-1 text-xs font-normal text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
          >
            Nhập thêm →
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
