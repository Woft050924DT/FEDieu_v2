<script setup>
import { ref } from 'vue'
import { formatPrice } from '../data/products.js'

defineProps({ product: { type: Object, required: true } })
defineEmits(['select-product'])

const imageError = ref(false)
</script>

<template>
  <article class="group min-w-0">
    <div class="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100">
      <img
        v-if="!imageError"
        :src="product.images[0].src"
        :alt="product.images[0].alt"
        loading="lazy"
        class="size-full object-cover transition duration-300 group-hover:scale-105"
        @error="imageError = true"
      />
      <div v-else class="grid size-full place-items-center p-5 text-center">
        <div>
          <span class="mx-auto grid size-20 place-items-center rounded-full border-4 border-amber-300 bg-white/80 text-5xl font-black italic text-orange-800 shadow-lg">D</span>
          <span class="mt-4 block text-xs font-extrabold uppercase tracking-[0.16em] text-orange-800">{{ product.category }}</span>
        </div>
      </div>

      <span v-if="product.badge" class="absolute left-3 top-3 z-10 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">{{ product.badge }}</span>
      <button type="button" :aria-label="`Thêm ${product.name} vào yêu thích`" class="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white text-xl text-slate-700 shadow transition hover:text-red-500">♡</button>
      <button
        type="button"
        class="absolute inset-0 z-0 cursor-pointer"
        :aria-label="`Xem chi tiết ${product.name}`"
        @click="$emit('select-product', product)"
      ></button>
    </div>

    <p class="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{{ product.category }}</p>
    <button type="button" class="mt-1 min-h-12 text-left font-semibold leading-6 text-slate-900 hover:text-orange-700" @click="$emit('select-product', product)">
      {{ product.name }}
    </button>
    <p class="mt-2 font-bold text-orange-600">{{ formatPrice(product.price) }}</p>
  </article>
</template>
