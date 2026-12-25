<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ProductCategoryMenu from './ProductCategoryMenu.vue'

const props = defineProps({
  categories: { type: Array, required: true },
  activeCategory: { type: String, required: true },
  user: { type: Object, default: null },
  cartCount: { type: Number, default: 0 },
  searchQuery: { type: String, default: '' },
})

const emit = defineEmits([
  'select-category',
  'open-login',
  'logout',
  'open-cart',
  'search',
])

const userMenuRef = ref(null)
const isSearchOpen = ref(false)
const isUserMenuOpen = ref(false)
const isMobileNavOpen = ref(false)
const draftSearch = ref(props.searchQuery)

watch(
  () => props.searchQuery,
  (val) => {
    draftSearch.value = val || ''
  },
)

function toggleSearch() {
  isSearchOpen.value = !isSearchOpen.value
  if (isSearchOpen.value) isMobileNavOpen.value = false
}

function submitSearch() {
  emit('search', draftSearch.value.trim())
  isSearchOpen.value = false
}

function handleLogoutClick() {
  isUserMenuOpen.value = false
  isMobileNavOpen.value = false
  emit('logout')
}

function handleClickOutside(event) {
  if (isUserMenuOpen.value && userMenuRef.value && !userMenuRef.value.contains(event.target)) {
    isUserMenuOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    isUserMenuOpen.value = false
    isMobileNavOpen.value = false
    isSearchOpen.value = false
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
  <header class="relative z-40 border-b border-slate-100 bg-white">
    <div
      class="mx-auto flex min-h-[88px] max-w-[1840px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 xl:hidden"
          :aria-expanded="isMobileNavOpen"
          aria-label="Mở menu điều hướng"
          @click="isMobileNavOpen = !isMobileNavOpen"
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              v-if="!isMobileNavOpen"
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
            />
            <path
              v-else
              d="M6 6l12 12M18 6 6 18"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
            />
          </svg>
        </button>

        <RouterLink
          to="/"
          class="flex shrink-0 items-center"
          aria-label="Điếu Cày Trung Vân - Trang chủ"
        >
          <img
            src="/image.png"
            alt="Điếu Cày Trung Vân"
            class="size-[64px] object-contain sm:size-[72px]"
          />
        </RouterLink>
      </div>

      <nav
        class="hidden flex-1 items-center justify-center gap-7 text-[16px] text-slate-950 xl:flex 2xl:gap-10"
        aria-label="Điều hướng chính"
      >
        <RouterLink class="whitespace-nowrap transition hover:text-orange-600" to="/">
          Trang chủ
        </RouterLink>

        <ProductCategoryMenu
          :categories="categories"
          :active-category="activeCategory"
          @select-category="emit('select-category', $event)"
        />

        <RouterLink class="whitespace-nowrap transition hover:text-orange-600" to="/tra-cuu-don">
          Tra cứu đơn
        </RouterLink>
        <RouterLink class="whitespace-nowrap transition hover:text-orange-600" to="/gioi-thieu">
          Giới thiệu
        </RouterLink>
        <RouterLink class="whitespace-nowrap transition hover:text-orange-600" to="/chinh-sach">
          Chính sách
        </RouterLink>
        <a class="whitespace-nowrap transition hover:text-orange-600" href="/#lien-he">
          Liên hệ
        </a>
      </nav>

      <div
        class="flex shrink-0 items-center gap-3 text-slate-950 sm:gap-4"
        aria-label="Tìm kiếm, tài khoản và giỏ hàng"
      >
        <button
          type="button"
          class="rounded-full p-1.5 transition hover:bg-slate-100 hover:text-orange-600"
          aria-label="Tìm kiếm sản phẩm"
          @click="toggleSearch"
        >
          <svg class="size-6 sm:size-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="7.2" stroke="currentColor" stroke-width="1.8" />
            <path d="m16 16 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </button>

        <div ref="userMenuRef" class="relative">
          <button
            v-if="!user"
            type="button"
            class="rounded-full p-1.5 transition hover:bg-slate-100 hover:text-orange-600"
            aria-label="Đăng nhập"
            title="Đăng nhập"
            @click="emit('open-login')"
          >
            <svg class="size-6 sm:size-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="7.5" r="3.5" stroke="currentColor" stroke-width="1.8" />
              <path
                d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2H4.5Z"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <button
            v-else
            type="button"
            class="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
            @click="isUserMenuOpen = !isUserMenuOpen"
          >
            <span class="max-w-[110px] truncate">{{ user.name || user.username }}</span>
            <svg class="size-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="m5 7.5 5 5 5-5"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
              />
            </svg>
          </button>

          <div
            v-if="user && isUserMenuOpen"
            class="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 text-sm shadow-xl"
          >
            <div class="border-b border-slate-100 px-4 py-2">
              <p class="truncate font-semibold text-slate-900">
                {{ user.name || user.username }}
              </p>
              <p class="text-xs text-slate-400">{{ user.username }}</p>
            </div>
            <RouterLink
              to="/tra-cuu-don"
              class="block px-4 py-2 text-slate-700 transition hover:bg-slate-50 hover:text-orange-600"
              @click="isUserMenuOpen = false"
            >
              Đơn hàng của tôi
            </RouterLink>
            <RouterLink
              v-if="['admin', 'staff'].includes(user.role)"
              to="/admin"
              class="block px-4 py-2 text-slate-700 transition hover:bg-slate-50 hover:text-orange-600"
              @click="isUserMenuOpen = false"
            >
              Trang quản trị
            </RouterLink>
            <button
              type="button"
              class="w-full px-4 py-2 text-left text-rose-600 transition hover:bg-rose-50"
              @click="handleLogoutClick"
            >
              Đăng xuất
            </button>
          </div>
        </div>

        <button
          type="button"
          class="relative rounded-full p-1.5 transition hover:bg-slate-100 hover:text-orange-600"
          :aria-label="`Giỏ hàng, ${cartCount} sản phẩm`"
          @click="emit('open-cart')"
        >
          <svg class="size-6 sm:size-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 8h14l1 13H4L5 8Z"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linejoin="round"
            />
            <path
              d="M9 9V6a3 3 0 0 1 6 0v3"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <span
            v-if="cartCount > 0"
            class="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-[#e63f43] text-xs font-semibold text-white"
          >
            {{ cartCount }}
          </span>
        </button>
      </div>
    </div>

    <nav
      v-if="isMobileNavOpen"
      class="border-t border-slate-100 bg-white px-5 py-3 text-sm font-medium text-slate-700 xl:hidden"
      aria-label="Điều hướng di động"
    >
      <div class="flex flex-col gap-1">
        <RouterLink
          to="/"
          class="rounded-lg px-3 py-2 transition hover:bg-orange-50 hover:text-orange-600"
          @click="isMobileNavOpen = false"
        >
          Trang chủ
        </RouterLink>
        <RouterLink
          to="/tra-cuu-don"
          class="rounded-lg px-3 py-2 transition hover:bg-orange-50 hover:text-orange-600"
          @click="isMobileNavOpen = false"
        >
          Tra cứu đơn hàng
        </RouterLink>
        <RouterLink
          to="/gioi-thieu"
          class="rounded-lg px-3 py-2 transition hover:bg-orange-50 hover:text-orange-600"
          @click="isMobileNavOpen = false"
        >
          Giới thiệu
        </RouterLink>
        <RouterLink
          to="/chinh-sach"
          class="rounded-lg px-3 py-2 transition hover:bg-orange-50 hover:text-orange-600"
          @click="isMobileNavOpen = false"
        >
          Chính sách cửa hàng
        </RouterLink>
        <a
          href="/#lien-he"
          class="rounded-lg px-3 py-2 transition hover:bg-orange-50 hover:text-orange-600"
          @click="isMobileNavOpen = false"
        >
          Liên hệ
        </a>
      </div>
    </nav>

    <form
      v-if="isSearchOpen"
      class="border-t border-slate-100 bg-slate-50/80 px-5 py-3 sm:px-8 lg:px-12"
      @submit.prevent="submitSearch"
    >
      <div class="mx-auto flex max-w-2xl items-center gap-2">
        <input
          v-model="draftSearch"
          type="search"
          placeholder="Tìm theo tên sản phẩm (ví dụ: Điếu tre, Điếu bát...)"
          class="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-orange-500"
        />
        <button
          type="submit"
          class="h-10 rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white transition hover:bg-orange-700"
        >
          Tìm kiếm
        </button>
      </div>
    </form>
  </header>
</template>
