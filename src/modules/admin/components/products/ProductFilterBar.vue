<script setup>
import { LOW_STOCK_THRESHOLD } from '../../../../stores/catalogStore.js'

defineProps({
  search: { type: String, required: true },
  categoryId: { type: String, required: true },
  status: { type: String, required: true },
  stock: { type: String, required: true },
  categories: { type: Array, required: true },
  hasActiveFilter: { type: Boolean, default: false },
  resultCount: { type: Number, required: true },
})

defineEmits([
  'update:search',
  'update:categoryId',
  'update:status',
  'update:stock',
  'search-submit',
  'reset',
])
</script>

<template>
  <form
    class="border-b border-slate-200 bg-slate-50/60 px-4 py-3 sm:px-5"
    @submit.prevent="$emit('search-submit')"
  >
    <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center">
      <div class="relative flex-1">
        <svg
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8" />
          <path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        <input
          :value="search"
          type="search"
          placeholder="Tìm theo tên sản phẩm..."
          class="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-400"
          @input="$emit('update:search', $event.target.value)"
        />
      </div>

      <div class="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center">
        <select
          :value="categoryId"
          class="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400 lg:w-44"
          @change="$emit('update:categoryId', $event.target.value)"
        >
          <option value="">Tất cả danh mục</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ '— '.repeat(cat.depth) }}{{ cat.name }}
          </option>
        </select>

        <select
          :value="status"
          class="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400 lg:w-36"
          @change="$emit('update:status', $event.target.value)"
        >
          <option value="all">Trạng thái: Tất cả</option>
          <option value="active">Đang bán</option>
          <option value="hidden">Đang ẩn</option>
        </select>

        <select
          :value="stock"
          class="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400 lg:w-40"
          @change="$emit('update:stock', $event.target.value)"
        >
          <option value="all">Tồn kho: Tất cả</option>
          <option value="low">Sắp hết (≤ {{ LOW_STOCK_THRESHOLD }})</option>
          <option value="out">Hết hàng (0)</option>
        </select>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="submit"
          class="h-9 shrink-0 rounded-lg bg-slate-900 px-4 text-[13px] font-medium text-white transition hover:bg-slate-800"
        >
          Tìm kiếm
        </button>
        <button
          v-if="hasActiveFilter"
          type="button"
          class="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('reset')"
        >
          Đặt lại
        </button>
      </div>
    </div>

    <p v-if="hasActiveFilter" class="mt-2 text-xs text-slate-500">
      Hiển thị <span class="font-medium text-slate-800">{{ resultCount }}</span> kết quả phù hợp
    </p>
  </form>
</template>
