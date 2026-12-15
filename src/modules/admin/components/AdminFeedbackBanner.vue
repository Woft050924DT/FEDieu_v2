<script setup>
defineProps({
  feedback: { type: Object, default: null },
})

defineEmits(['close'])
</script>

<template>
  <div
    v-if="feedback"
    class="flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
    :class="
      feedback.type === 'error'
        ? 'border-rose-200 bg-rose-50 text-rose-700'
        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
    "
    role="status"
  >
    <p>{{ feedback.text }}</p>
    <button
      type="button"
      class="shrink-0 opacity-70 hover:opacity-100"
      aria-label="Đóng thông báo"
      @click="$emit('close')"
    >
      ✕
    </button>
  </div>
</template>
