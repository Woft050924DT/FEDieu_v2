<script setup>
import { ref } from 'vue'

defineProps({
  categories: { type: Array, required: true },
  activeCategory: { type: String, required: true },
})

const emit = defineEmits(['select-category'])
const isOpen = ref(false)

function selectCategory(categoryName) {
  emit('select-category', categoryName)
  isOpen.value = false
}
</script>

<template>
  <div class="relative">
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

    <div v-if="isOpen" class="absolute left-0 top-full z-50 mt-4 min-w-56 rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
      <button
        v-for="category in categories"
        :key="category.name"
        type="button"
        class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-orange-50 hover:text-orange-700"
        :class="activeCategory === category.name ? 'bg-orange-50 font-semibold text-orange-700' : 'text-slate-700'"
        :aria-pressed="activeCategory === category.name"
        @click="selectCategory(category.name)"
      >
        <span class="w-5 text-center" aria-hidden="true">{{ category.icon }}</span>
        {{ category.name }}
      </button>
    </div>
  </div>
</template>
