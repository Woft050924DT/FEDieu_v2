<script setup>
import { computed, ref } from 'vue'
import { getProductDisplayPriceSummary } from '../../../helpers/promotionPricing.js'
import { isProductOutOfStock } from '../../../stores/catalogStore.js'
import { useStoreCatalog } from '../../store/composables/useStoreCatalog.js'

const props = defineProps({ product: { type: Object, required: true } })
defineEmits(['select-product'])

const { getCategoryById } = useStoreCatalog()
const imageError = ref(false)

const categoryName = computed(
  () => getCategoryById(props.product.categoryId)?.name || props.product.category || ''
)
const priceSummary = computed(() => getProductDisplayPriceSummary(props.product))
const outOfStock = computed(() => isProductOutOfStock(props.product))
const coverImage = computed(() => props.product.images?.[0] || null)
</script>

<template>
  <article class="group min-w-0">
    <div class="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100">
      <img
        v-if="coverImage && !imageError"
        :src="coverImage.src"
        :alt="coverImage.alt || product.name"
        loading="lazy"
        class="size-full object-cover transition duration-300 group-hover:scale-105"
        :class="{ 'opacity-60 grayscale-[30%]': outOfStock }"
        @error="imageError = true"
      />
      <div v-else class="grid size-full place-items-center p-5 text-center">
        <div>
          <span class="mx-auto grid size-20 place-items-center rounded-full border-4 border-amber-300 bg-white/80 text-5xl font-black italic text-orange-800 shadow-lg">D</span>
          <span class="mt-4 block text-xs font-extrabold uppercase tracking-[0.16em] text-orange-800">{{ categoryName }}</span>
        </div>
      </div>

      <span v-if="outOfStock" class="absolute left-3 top-3 z-10 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold text-white">Hết hàng</span>
      <span v-else-if="product.badge" class="absolute left-3 top-3 z-10 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">{{ product.badge }}</span>
      <button
        type="button"
        class="absolute inset-0 z-0 cursor-pointer"
        :aria-label="`Xem chi tiết ${product.name}`"
        @click="$emit('select-product', product)"
      ></button>
    </div>

    <p class="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{{ categoryName }}</p>
    <button type="button" class="mt-1 min-h-12 text-left font-semibold leading-6 text-slate-900 hover:text-orange-700" @click="$emit('select-product', product)">
      {{ product.name }}
    </button>
    <div v-if="priceSummary.hasSale" class="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span class="font-bold text-orange-600">{{ priceSummary.saleLabel }}</span>
      <span class="text-xs font-medium text-slate-400 line-through">{{ priceSummary.originalLabel }}</span>
    </div>
    <p v-else class="mt-2 font-bold text-orange-600">{{ priceSummary.label }}</p>
  </article>
</template>
