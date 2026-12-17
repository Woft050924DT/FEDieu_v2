<script setup>
import { computed } from 'vue'

const props = defineProps({
  page: { type: Number, required: true },
  limit: { type: Number, required: true },
  total: { type: Number, required: true },
  totalPages: { type: Number, required: true },
  pageSizeOptions: { type: Array, default: () => [10, 20, 50] },
  unitLabel: { type: String, default: 'mục' },
})

const emit = defineEmits(['update:page', 'update:limit'])

const fromItem = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.limit + 1))
const toItem = computed(() => Math.min(props.page * props.limit, props.total))

const visiblePages = computed(() => {
  const total = Math.max(1, props.totalPages)
  const current = props.page
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push('...')
  for (let p = start; p <= end; p += 1) pages.push(p)
  if (end < total - 1) pages.push('...')
  pages.push(total)

  return pages
})

function goToPage(nextPage) {
  if (nextPage < 1 || nextPage > props.totalPages || nextPage === props.page) return
  emit('update:page', nextPage)
}

function handleLimitChange(event) {
  const nextLimit = Number(event.target.value)
  if (Number.isFinite(nextLimit) && nextLimit > 0 && nextLimit !== props.limit) {
    emit('update:limit', nextLimit)
  }
}
</script>

<template>
  <div
    class="flex flex-col gap-3 border-t border-slate-100 bg-white px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-5"
  >
    <div class="flex flex-wrap items-center gap-3">
      <p>
        Hiển thị
        <span class="font-medium text-slate-900">{{ fromItem }}–{{ toItem }}</span>
        trong tổng
        <span class="font-medium text-slate-900">{{ total }}</span>
        {{ unitLabel }}
      </p>

      <label class="inline-flex items-center gap-1.5">
        <span class="text-slate-500">Hiển thị:</span>
        <select
          :value="limit"
          class="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 outline-none transition focus:border-slate-400"
          @change="handleLimitChange"
        >
          <option v-for="size in pageSizeOptions" :key="size" :value="size">
            {{ size }} / trang
          </option>
        </select>
      </label>
    </div>

    <nav class="flex items-center gap-1" aria-label="Phân trang">
      <button
        type="button"
        :disabled="page <= 1"
        class="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        @click="goToPage(page - 1)"
      >
        Trước
      </button>

      <template v-for="(item, idx) in visiblePages" :key="`${item}-${idx}`">
        <span
          v-if="item === '...'"
          class="grid h-8 min-w-7 place-items-center text-slate-400"
          aria-hidden="true"
        >
          ...
        </span>
        <button
          v-else
          type="button"
          class="grid h-8 min-w-8 place-items-center rounded-lg border px-2 text-xs font-medium transition"
          :class="
            item === page
              ? 'border-slate-900 bg-slate-900 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          "
          :aria-current="item === page ? 'page' : undefined"
          @click="goToPage(item)"
        >
          {{ item }}
        </button>
      </template>

      <button
        type="button"
        :disabled="page >= totalPages"
        class="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        @click="goToPage(page + 1)"
      >
        Sau
      </button>
    </nav>
  </div>
</template>
