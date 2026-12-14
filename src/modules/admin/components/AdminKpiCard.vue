<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  hint: { type: String, default: '' },
  accent: {
    type: String,
    default: 'orange', // 'orange' | 'amber' | 'emerald' | 'rose'
  },
})

const accentClasses = {
  orange: 'bg-orange-50 text-orange-600 border-orange-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  rose: 'bg-rose-50 text-rose-700 border-rose-100',
}
</script>

<template>
  <article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
    <div class="flex items-start justify-between gap-3">
      <p class="text-sm font-semibold text-slate-500">{{ label }}</p>
      <span
        class="size-2.5 shrink-0 rounded-full border"
        :class="accentClasses[accent] || accentClasses.orange"
        aria-hidden="true"
      ></span>
    </div>
    <p class="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">{{ value }}</p>
    <p v-if="hint" class="mt-2 text-xs font-medium text-slate-500">{{ hint }}</p>
  </article>
</template>
