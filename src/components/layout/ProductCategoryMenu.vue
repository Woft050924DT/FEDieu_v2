<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  categories: { type: Array, required: true },
  activeCategory: { type: String, required: true },
})

const emit = defineEmits(['select-category'])
const rootRef = ref(null)
const isOpen = ref(false)

function selectCategory(categoryId) {
  emit('select-category', categoryId)
  isOpen.value = false
}

function handleClickOutside(event) {
  if (!isOpen.value) return
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div ref="rootRef" class="relative">
    <button
      type="button"
      class="flex items-center gap-2 whitespace-nowrap transition hover:text-orange-600"
      :aria-expanded="isOpen"
      aria-haspopup="true"
      @click="isOpen = !isOpen"
    >
      <span aria-hidden="true" class="text-xs text-amber-500">✦</span>
      Sản phẩm
      <svg class="size-4 transition-transform" :class="{ 'rotate-180': isOpen }" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="m3 7 7 7 7-7" stroke="currentColor" stroke-width="1.5" />
      </svg>
    </button>

    <div v-if="isOpen" class="absolute left-0 top-full z-50 mt-4 max-h-[70vh] min-w-64 overflow-y-auto rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
      <button
        v-for="category in categories"
        :key="category.id"
        type="button"
        class="flex w-full items-center gap-2.5 rounded-lg py-2.5 pr-3 text-left text-sm transition hover:bg-orange-50 hover:text-orange-700"
        :class="activeCategory === category.id ? 'bg-orange-50 font-semibold text-orange-700' : 'text-slate-700'"
        :style="{ paddingLeft: `${12 + (category.depth || 0) * 16}px` }"
        :aria-pressed="activeCategory === category.id"
        @click="selectCategory(category.id)"
      >
        <span v-if="category.depth" class="text-xs text-slate-300" aria-hidden="true">↳</span>
        <span class="truncate">{{ category.name }}</span>
      </button>
    </div>
  </div>
</template>
