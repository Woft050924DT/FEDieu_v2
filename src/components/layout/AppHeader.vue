<script setup>
import ProductCategoryMenu from './ProductCategoryMenu.vue'

defineProps({
  categories: { type: Array, required: true },
  activeCategory: { type: String, required: true },
  user: { type: Object, default: null },
  cartCount: { type: Number, default: 0 },
})

const emit = defineEmits(['select-category', 'open-login', 'logout', 'open-cart'])
</script>

<template>
  <header class="relative z-40 bg-white">
    <div class="mx-auto flex min-h-[104px] max-w-[1840px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
      <a href="#trang-chu" class="flex shrink-0 items-center" aria-label="Điếu Cày Trung Vân - Trang chủ">
        <img src="/image.png" alt="Điếu Cày Trung Vân" class="size-[72px] object-contain sm:size-20" />
      </a>

      <nav class="hidden flex-1 items-center justify-center gap-7 text-[17px] text-slate-950 xl:flex 2xl:gap-10 2xl:text-xl" aria-label="Điều hướng chính">
        <a class="whitespace-nowrap transition hover:text-orange-600" href="#trang-chu">Trang chủ</a>
        <a class="whitespace-nowrap transition hover:text-orange-600" href="#gioi-thieu">Giới thiệu</a>

        <ProductCategoryMenu
          :categories="categories"
          :active-category="activeCategory"
          @select-category="emit('select-category', $event)"
        />

        <a class="whitespace-nowrap transition hover:text-orange-600" href="#blog">Blog</a>
        <a class="whitespace-nowrap transition hover:text-orange-600" href="#lien-he">Liên hệ</a>
      </nav>

      <div class="flex shrink-0 items-center gap-3 text-slate-950 sm:gap-5" aria-label="Tài khoản và giỏ hàng">
        <button type="button" class="rounded-full p-1 transition hover:text-orange-600" aria-label="Tìm kiếm">
          <svg class="size-7 sm:size-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="7.2" stroke="currentColor" stroke-width="1.8" />
            <path d="m16 16 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </button>

        <button
          type="button"
          class="hidden rounded-full p-1 transition hover:text-orange-600 sm:block"
          :aria-label="user ? 'Đăng xuất' : 'Đăng nhập'"
          @click="emit(user ? 'logout' : 'open-login')"
        >
          <svg class="size-7 sm:size-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="7.5" r="3.5" stroke="currentColor" stroke-width="1.8" />
            <path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2H4.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          </svg>
        </button>

        <button type="button" class="relative rounded-full p-1 transition hover:text-orange-600" aria-label="Sản phẩm yêu thích, 3 sản phẩm">
          <svg class="size-7 sm:size-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.8 8.7c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          </svg>
          <span class="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#e63f43] text-xs font-semibold text-white">3</span>
        </button>

        <button type="button" class="relative rounded-full p-1 transition hover:text-orange-600" :aria-label="`Giỏ hàng, ${cartCount} sản phẩm`" @click="emit('open-cart')">
          <svg class="size-7 sm:size-8" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 8h14l1 13H4L5 8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
            <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <span class="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#e63f43] text-xs font-semibold text-white">{{ cartCount }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
