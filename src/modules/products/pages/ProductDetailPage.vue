<script setup>
import { computed, ref, watch } from 'vue'
import { formatPrice } from '../data/products.js'

const props = defineProps({ product: { type: Object, required: true } })
const emit = defineEmits(['back', 'add-to-cart', 'buy-now'])

const quantity = ref(1)
const selectedImageIndex = ref(0)
const selectedVariantIndex = ref(0)
const imageErrors = ref({})
const addedToCart = ref(false)
let addedTimer = null

const productImages = computed(() => props.product.images || [])
const productVariants = computed(() => props.product.variants || [])
const selectedImage = computed(() => productImages.value[selectedImageIndex.value])
const selectedVariant = computed(() => productVariants.value[selectedVariantIndex.value]?.name || '')

watch(
  () => props.product.id,
  () => {
    quantity.value = 1
    selectedImageIndex.value = 0
    selectedVariantIndex.value = 0
    imageErrors.value = {}
    addedToCart.value = false
  }
)

function selectImage(index) {
  selectedImageIndex.value = index
  const matchedVariant = productVariants.value.findIndex((v) => v.imageIndex === index)
  if (matchedVariant !== -1) selectedVariantIndex.value = matchedVariant
  addedToCart.value = false
}

function selectVariant(index) {
  selectedVariantIndex.value = index
  const variant = productVariants.value[index]
  if (variant && typeof variant.imageIndex === 'number') {
    selectedImageIndex.value = variant.imageIndex
  }
  addedToCart.value = false
}

function changeQuantity(amount) {
  quantity.value = Math.max(1, quantity.value + amount)
  addedToCart.value = false
}

function addToCart() {
  emit('add-to-cart', {
    product: props.product,
    variant: selectedVariant.value,
    quantity: quantity.value,
  })
  addedToCart.value = true
  clearTimeout(addedTimer)
  addedTimer = setTimeout(() => {
    addedToCart.value = false
  }, 2000)
}

function buyNow() {
  emit('buy-now', {
    product: props.product,
    variant: selectedVariant.value,
    quantity: quantity.value,
  })
}
</script>

<template>
  <div class="mx-auto max-w-[1400px] px-4 py-8 sm:px-8 lg:px-12">
    <button type="button" class="mb-6 inline-flex items-center gap-2 font-semibold text-slate-600 transition hover:text-orange-600" @click="emit('back')">
      <span aria-hidden="true">←</span> Quay lại bộ sưu tập
    </button>

    <section class="grid gap-8 rounded-3xl bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
      <div>
        <div class="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100">
          <img
            v-if="selectedImage && !imageErrors[selectedImageIndex]"
            :src="selectedImage.src"
            :alt="selectedImage.alt || product.name"
            class="size-full object-contain p-4 sm:p-8"
            @error="imageErrors[selectedImageIndex] = true"
          />
          <div v-else class="grid size-full place-items-center p-8 text-center">
            <div>
              <span class="mx-auto grid size-32 place-items-center rounded-full border-4 border-amber-300 bg-white/80 text-7xl font-black italic text-orange-800 shadow-lg">D</span>
              <span class="mt-5 block font-bold uppercase tracking-widest text-orange-800">{{ product.category }}</span>
            </div>
          </div>
          <span v-if="product.badge" class="absolute left-4 top-4 rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white">{{ product.badge }}</span>
          <span v-if="productImages.length > 1" class="absolute bottom-4 right-4 rounded-full bg-slate-950/70 px-3 py-1 text-sm font-semibold text-white">
            {{ selectedImageIndex + 1 }} / {{ productImages.length }}
          </span>
        </div>

        <div v-if="productImages.length > 1" class="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
          <button
            v-for="(image, index) in productImages"
            :key="image.src"
            type="button"
            class="aspect-square overflow-hidden rounded-xl border-2 bg-orange-50 transition"
            :class="selectedImageIndex === index ? 'border-orange-500 ring-2 ring-orange-100' : 'border-transparent hover:border-orange-200'"
            :aria-label="`Xem ảnh ${index + 1} của ${product.name}`"
            :aria-pressed="selectedImageIndex === index"
            @click="selectImage(index)"
          >
            <img v-if="!imageErrors[index]" :src="image.src" :alt="image.alt || `${product.name}, ảnh ${index + 1}`" class="size-full object-cover" @error="imageErrors[index] = true" />
            <span v-else class="grid size-full place-items-center text-2xl font-black italic text-orange-700">D</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col py-1 lg:py-4">
        <div class="flex items-center justify-between gap-3">
          <p class="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">{{ product.category }}</p>
          <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {{ product.inStock === false ? 'Tạm hết hàng' : 'Còn hàng' }}
          </span>
        </div>

        <h1 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{{ product.name }}</h1>
        <p class="mt-5 text-3xl font-black text-orange-600">{{ formatPrice(product.price) }}</p>

        <div class="mt-7 border-y border-slate-100 py-5">
          <h2 class="text-base font-bold text-slate-900">Mô tả sản phẩm</h2>
          <p class="mt-3 leading-7 text-slate-600">{{ product.description }}</p>
        </div>

        <div class="mt-5 space-y-3 text-sm">
          <p><span class="font-semibold text-slate-900">Chất liệu:</span> <span class="text-slate-600">{{ product.material }}</span></p>
          <p><span class="font-semibold text-slate-900">Thương hiệu:</span> <span class="text-slate-600">{{ product.origin }}</span></p>
        </div>

        <div v-if="productVariants.length" class="mt-6">
          <p class="mb-2.5 text-sm font-semibold text-slate-700">
            Phân loại: <span class="text-slate-950">{{ selectedVariant }}</span>
          </p>
          <div class="flex flex-wrap gap-2.5">
            <button
              v-for="(variant, index) in productVariants"
              :key="variant.name"
              type="button"
              class="rounded-xl border px-4 py-2 text-sm font-semibold transition"
              :class="selectedVariantIndex === index
                ? 'border-orange-500 bg-orange-50 text-orange-700 ring-2 ring-orange-100'
                : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'"
              :aria-pressed="selectedVariantIndex === index"
              @click="selectVariant(index)"
            >
              {{ variant.name }}
            </button>
          </div>
        </div>

        <div class="mt-7 flex items-center gap-4">
          <span class="font-semibold text-slate-700">Số lượng</span>
          <div class="inline-flex items-center rounded-xl border border-slate-200">
            <button type="button" class="grid size-11 place-items-center text-xl text-slate-600 hover:text-orange-600" aria-label="Giảm số lượng" @click="changeQuantity(-1)">−</button>
            <span class="min-w-10 text-center font-semibold" aria-live="polite">{{ quantity }}</span>
            <button type="button" class="grid size-11 place-items-center text-xl text-slate-600 hover:text-orange-600" aria-label="Tăng số lượng" @click="changeQuantity(1)">+</button>
          </div>
        </div>

        <div class="mt-7 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            :disabled="product.inStock === false"
            class="w-full rounded-xl border-2 border-orange-600 bg-white px-6 py-4 font-bold text-orange-600 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
            @click="addToCart"
          >
            {{ addedToCart ? '✓ Đã thêm vào giỏ' : 'Thêm vào giỏ hàng' }}
          </button>
          <button
            type="button"
            :disabled="product.inStock === false"
            class="w-full rounded-xl bg-orange-600 px-6 py-4 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            @click="buyNow"
          >
            Mua ngay
          </button>
        </div>

        <p class="mt-3 text-center text-sm text-slate-500">Tạm tính: <span class="font-bold text-slate-800">{{ formatPrice(product.price * quantity) }}</span></p>

        <ul class="mt-6 grid gap-2 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-3">
          <li>✓ Kiểm tra hàng trước khi nhận</li>
          <li>✓ Đóng gói chống sốc cẩn thận</li>
          <li>✓ Hỗ trợ đổi trả trong 7 ngày</li>
        </ul>
      </div>
    </section>
  </div>
</template>
