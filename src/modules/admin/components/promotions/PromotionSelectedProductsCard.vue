<script setup>
defineProps({
  rows: { type: Array, required: true },
  invalidCount: { type: Number, default: 0 },
})

defineEmits(['open-picker', 'remove-product', 'remove-invalid'])
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <header class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3">
      <div>
        <h4 class="text-sm font-semibold text-slate-900">
          Sản phẩm áp dụng ({{ rows.length }})
        </h4>
        <p class="mt-0.5 text-xs text-slate-400">
          Xem trước giá sau giảm và kiểm tra xung đột lịch cho từng sản phẩm.
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-if="invalidCount > 0"
          type="button"
          class="inline-flex h-8 items-center rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
          @click="$emit('remove-invalid')"
        >
          Gỡ {{ invalidCount }} SP lỗi
        </button>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition hover:bg-slate-800"
          @click="$emit('open-picker')"
        >
          <span aria-hidden="true">+</span>
          Chọn sản phẩm
        </button>
      </div>
    </header>

    <div v-if="rows.length" class="overflow-x-auto">
      <table class="w-full min-w-[560px] text-left text-sm">
        <thead class="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500">
          <tr>
            <th class="px-5 py-2.5 font-medium">Sản phẩm</th>
            <th class="px-4 py-2.5 text-right font-medium">Giá gốc</th>
            <th class="px-4 py-2.5 text-right font-medium">Giá sau giảm</th>
            <th class="px-4 py-2.5 font-medium">Kiểm tra</th>
            <th class="px-4 py-2.5 text-right font-medium">Gỡ</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="row in rows"
            :key="row.product.id"
            :class="row.valid ? '' : 'bg-rose-50/40'"
          >
            <td class="px-5 py-3">
              <div class="flex items-center gap-3">
                <div class="size-9 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-orange-50">
                  <img
                    v-if="row.product.images?.[0]?.src"
                    :src="row.product.images[0].src"
                    :alt="row.product.name"
                    class="size-full object-cover"
                  />
                </div>
                <div class="min-w-0">
                  <p class="truncate text-xs font-medium text-slate-900">{{ row.product.name }}</p>
                  <p class="text-[11px] text-slate-400">
                    {{
                      row.product.variants?.length
                        ? `${row.product.variants.length} phân loại`
                        : 'Sản phẩm đơn'
                    }}
                  </p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 text-right text-xs text-slate-500 line-through">
              {{ row.originalLabel }}
            </td>
            <td class="px-4 py-3 text-right text-xs font-semibold text-orange-600">
              {{ row.saleLabel }}
            </td>
            <td class="px-4 py-3 text-xs">
              <span v-if="row.valid" class="inline-flex items-center gap-1 text-emerald-700">
                <span class="size-1.5 rounded-full bg-emerald-500"></span>
                Hợp lệ
              </span>
              <span v-else class="font-medium text-rose-600">{{ row.reason }}</span>
            </td>
            <td class="px-4 py-3 text-right">
              <button
                type="button"
                class="rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Gỡ sản phẩm"
                @click="$emit('remove-product', row.product.id)"
              >
                ✕
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="px-5 py-8 text-center">
      <p class="text-sm text-slate-500">Chưa có sản phẩm nào được gán vào chương trình.</p>
      <button
        type="button"
        class="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        @click="$emit('open-picker')"
      >
        + Chọn sản phẩm ngay
      </button>
    </div>
  </section>
</template>
