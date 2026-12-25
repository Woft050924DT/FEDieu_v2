<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppFooter from '../../../components/layout/AppFooter.vue'
import AppHeader from '../../../components/layout/AppHeader.vue'
import { useAuthStore } from '../../../stores/authStore.js'
import { ALL_CATEGORY_ID } from '../../../stores/catalogStore.js'
import CartDrawer from '../../cart/components/CartDrawer.vue'
import { useStoreCart } from '../composables/useStoreCart.js'
import { useStoreCatalog } from '../composables/useStoreCatalog.js'

const router = useRouter()
const { currentUser, logoutSession } = useAuthStore()
const { flatCategories, fetchCategories } = useStoreCatalog()
const { isCartOpen, cartCount } = useStoreCart()

const storeCategories = computed(() => [
  { id: ALL_CATEGORY_ID, name: 'Tất cả sản phẩm', depth: 0 },
  ...flatCategories.value,
])

onMounted(fetchCategories)

function handleSelectCategory(categoryId) {
  router.push({
    name: 'store',
    query: categoryId && categoryId !== ALL_CATEGORY_ID ? { category: categoryId } : {},
  })
}

function handleSearch(keyword) {
  router.push({ name: 'store', query: keyword ? { search: keyword } : {} })
}

async function handleLogout() {
  await logoutSession()
  router.push('/')
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#f7f7f5] text-slate-800">
    <AppHeader
      :categories="storeCategories"
      :active-category="ALL_CATEGORY_ID"
      :user="currentUser"
      :cart-count="cartCount"
      @select-category="handleSelectCategory"
      @open-login="router.push('/dang-nhap')"
      @logout="handleLogout"
      @open-cart="isCartOpen = true"
      @search="handleSearch"
    />

    <main class="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-20 text-center">
      <p class="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Lỗi 404</p>
      <h1 class="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
        Không tìm thấy trang bạn yêu cầu
      </h1>
      <p class="mt-4 max-w-md text-sm leading-6 text-slate-600">
        Đường dẫn có thể đã thay đổi hoặc sản phẩm không còn tồn tại. Vui lòng quay lại trang chủ để tiếp tục mua sắm.
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <RouterLink
          to="/"
          class="rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700"
        >
          Về trang chủ
        </RouterLink>
        <RouterLink
          to="/tra-cuu-don"
          class="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
        >
          Tra cứu đơn hàng
        </RouterLink>
      </div>
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
