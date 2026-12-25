<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppFooter from '../../../components/layout/AppFooter.vue'
import AppHeader from '../../../components/layout/AppHeader.vue'
import { useAuthStore } from '../../../stores/authStore.js'
import { ALL_CATEGORY_ID } from '../../../stores/catalogStore.js'
import CartDrawer from '../../cart/components/CartDrawer.vue'
import { useStoreCart } from '../../store/composables/useStoreCart.js'
import { useStoreCatalog } from '../../store/composables/useStoreCatalog.js'
import ProductCard from '../components/ProductCard.vue'
import ProductDetailPage from './ProductDetailPage.vue'

const route = useRoute()
const router = useRouter()
const { currentUser, logoutSession } = useAuthStore()
const { flatCategories, loading, error, fetchCategories, fetchProductDetail } = useStoreCatalog()
const { isCartOpen, cartCount, addToCart, buyNow } = useStoreCart()

const product = ref(null)
const relatedProducts = ref([])

const storeCategories = computed(() => [
  { id: ALL_CATEGORY_ID, name: 'Tất cả sản phẩm', depth: 0 },
  ...flatCategories.value,
])

async function loadDetail() {
  product.value = null
  relatedProducts.value = []
  const slug = String(route.params.slug || '')
  if (!slug) return
  const { data } = await fetchProductDetail(slug)
  if (data) {
    product.value = data.product
    relatedProducts.value = data.related || []
  }
}

onMounted(async () => {
  await fetchCategories()
  await loadDetail()
})

watch(
  () => route.params.slug,
  async () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    await loadDetail()
  },
)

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
      :active-category="product?.categoryId || ALL_CATEGORY_ID"
      :user="currentUser"
      :cart-count="cartCount"
      @select-category="handleSelectCategory"
      @open-login="router.push('/dang-nhap')"
      @logout="handleLogout"
      @open-cart="isCartOpen = true"
      @search="handleSearch"
    />

    <main class="flex-1">
      <div v-if="loading" class="mx-auto max-w-[1400px] px-4 py-16 text-center text-sm text-slate-400">
        Đang tải chi tiết sản phẩm...
      </div>

      <div v-else-if="error || !product" class="mx-auto max-w-lg px-4 py-16 text-center">
        <div class="rounded-2xl border border-slate-200 bg-white p-8">
          <p class="text-base font-semibold text-slate-900">{{ error || 'Không tìm thấy sản phẩm này.' }}</p>
          <RouterLink
            to="/"
            class="mt-5 inline-flex h-10 items-center rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700"
          >
            ← Quay lại trang chủ
          </RouterLink>
        </div>
      </div>

      <template v-else>
        <ProductDetailPage
          :key="product.id"
          :product="product"
          @back="router.push('/')"
          @add-to-cart="addToCart"
          @buy-now="buyNow"
        />

        <section
          v-if="relatedProducts.length"
          class="mx-auto max-w-[1400px] px-4 pb-14 pt-4 sm:px-8 lg:px-12"
        >
          <h3 class="mb-5 text-xl font-bold text-slate-900">Sản phẩm liên quan</h3>
          <div class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-6">
            <ProductCard
              v-for="item in relatedProducts"
              :key="item.id"
              :product="item"
              @select-product="router.push({ name: 'product-detail', params: { slug: $event.slug || $event.id } })"
            />
          </div>
        </section>
      </template>
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
