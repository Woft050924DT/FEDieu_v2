<script setup>
import { computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { ALL_CATEGORY_ID, useCatalogStore } from '../../../stores/catalogStore.js'

const props = defineProps({ category: { type: String, required: true } })
defineEmits(['select-product'])

const { getCategoryPath, getStoreProductsByCategory } = useCatalogStore()

const categoryHeading = computed(() => {
  if (!props.category || props.category === ALL_CATEGORY_ID) return 'Tất cả sản phẩm'
  return getCategoryPath(props.category) || 'Tất cả sản phẩm'
})

const visibleProducts = computed(() => getStoreProductsByCategory(props.category))
</script>

<template>
  <section id="san-pham" class="mx-auto max-w-[1800px] px-4 py-10 sm:px-8 lg:px-12">
    <div class="mb-6 flex items-end justify-between gap-4">
      <div>
        <p class="text-sm font-bold uppercase tracking-widest text-orange-600">Bộ sưu tập</p>
        <h2 class="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{{ categoryHeading }}</h2>
      </div>
      <a href="#san-pham" class="shrink-0 text-sm font-bold text-orange-600 hover:text-orange-700">Xem tất cả →</a>
    </div>

    <div v-if="visibleProducts.length" class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
      <ProductCard
        v-for="product in visibleProducts"
        :key="product.id"
        :product="product"
        @select-product="$emit('select-product', $event)"
      />
    </div>

    <p v-else class="rounded-2xl bg-white p-8 text-center text-slate-500">Danh mục này chưa có sản phẩm.</p>
  </section>
</template>
