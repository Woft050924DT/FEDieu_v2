<script setup>
import { ORDER_STATUS_CONFIG } from '../../modules/admin/composables/useAdminOrders.js'

defineProps({
  history: { type: Array, default: () => [] },
  title: { type: String, default: 'Lịch sử xử lý' },
  showActor: { type: Boolean, default: false },
})
</script>

<template>
  <div v-if="history.length">
    <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
      {{ title }}
    </p>
    <ol class="space-y-2 border-l-2 border-slate-200 pl-4 text-xs">
      <li v-for="(entry, idx) in history" :key="idx" class="relative">
        <span
          class="absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-white"
          :class="ORDER_STATUS_CONFIG[entry.status]?.dotClass || 'bg-slate-400'"
        ></span>
        <p class="font-medium text-slate-800">
          {{ ORDER_STATUS_CONFIG[entry.status]?.label || entry.status }}
          <span class="font-normal text-slate-400">
            · {{ entry.changedAt }}
            <template v-if="showActor && entry.changedBy"> · {{ entry.changedBy }}</template>
          </span>
        </p>
        <p v-if="entry.note" class="mt-0.5 text-slate-500">{{ entry.note }}</p>
      </li>
    </ol>
  </div>
</template>
