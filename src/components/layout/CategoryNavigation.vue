<script setup>
defineProps({
  categories: { type: Array, required: true },
  activeCategory: { type: String, required: true },
})

defineEmits(['select-category'])
</script>

<template>
  <nav class="flex gap-2 overflow-x-auto border-t border-slate-100 bg-white px-5 py-2.5 xl:hidden" aria-label="Danh mục sản phẩm">
    <button
      v-for="category in categories"
      :key="category.id"
      type="button"
      class="inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition"
      :class="activeCategory === category.id ? 'bg-orange-500 text-white' : 'bg-slate-50 text-slate-700 hover:bg-orange-50 hover:text-orange-700'"
      :aria-pressed="activeCategory === category.id"
      @click="$emit('select-category', category.id)"
    >
      <span v-if="category.depth" class="text-xs opacity-60" aria-hidden="true">↳</span>
      <span aria-hidden="true">{{ category.icon }}</span>
      {{ category.name }}
    </button>
  </nav>
</template>
