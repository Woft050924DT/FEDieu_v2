<script setup>
defineProps({
  search: { type: String, required: true },
  status: { type: String, required: true },
  hasActiveFilter: { type: Boolean, default: false },
  resultCount: { type: Number, required: true },
})

defineEmits([
  'update:search',
  'update:status',
  'search-submit',
  'reset',
  'expand-all',
  'collapse-all',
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
          placeholder="Tìm theo tên danh mục..."
          class="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-400"
          @input="$emit('update:search', $event.target.value)"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          :value="status"
          class="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400 sm:w-40"
          @change="$emit('update:status', $event.target.value)"
        >
          <option value="all">Trạng thái: Tất cả</option>
          <option value="active">Đang hiện</option>
          <option value="hidden">Đang ẩn</option>
        </select>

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

        <div class="hidden h-5 w-px bg-slate-200 lg:block"></div>

        <button
          type="button"
          class="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('expand-all')"
        >
          Mở rộng
        </button>
        <button
          type="button"
          class="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('collapse-all')"
        >
          Thu gọn
        </button>
      </div>
    </div>

    <p v-if="hasActiveFilter" class="mt-2 text-xs text-slate-500">
      Hiển thị <span class="font-medium text-slate-800">{{ resultCount }}</span> danh mục phù hợp
    </p>
  </form>
</template>
