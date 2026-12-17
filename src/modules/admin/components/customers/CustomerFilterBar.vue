<script setup>
defineProps({
  search: { type: String, required: true },
  sortBy: { type: String, required: true },
  hasActiveFilter: { type: Boolean, default: false },
  resultCount: { type: Number, required: true },
})

defineEmits(['update:search', 'update:sortBy', 'search-submit'])
</script>

<template>
  <form class="px-4 py-3 sm:px-5" @submit.prevent="$emit('search-submit')">
    <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center">
      <div class="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
        <select
          :value="sortBy"
          class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400"
          @change="$emit('update:sortBy', $event.target.value)"
        >
          <option value="lastOrderAt">Sắp xếp: Mua gần nhất</option>
          <option value="totalSpent">Sắp xếp: Chi tiêu cao nhất</option>
          <option value="totalOrders">Sắp xếp: Nhiều đơn nhất</option>
        </select>

        <div class="relative w-full">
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
            placeholder="Tìm theo tên khách, SĐT, địa chỉ..."
            class="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-400"
            @input="$emit('update:search', $event.target.value)"
          />
        </div>
      </div>

      <div class="flex items-center lg:shrink-0">
        <button
          type="submit"
          class="h-9 shrink-0 rounded-lg bg-slate-900 px-4 text-[13px] font-medium text-white transition hover:bg-slate-800"
        >
          Tìm kiếm
        </button>
      </div>
    </div>

    <p v-if="hasActiveFilter" class="mt-2 text-xs text-slate-500">
      Hiển thị <span class="font-medium text-slate-800">{{ resultCount }}</span> khách hàng phù hợp
    </p>
  </form>
</template>
