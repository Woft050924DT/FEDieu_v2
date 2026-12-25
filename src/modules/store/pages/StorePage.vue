<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppFooter from '../../../components/layout/AppFooter.vue'
import AppHeader from '../../../components/layout/AppHeader.vue'
import CategoryNavigation from '../../../components/layout/CategoryNavigation.vue'
import { useAuthStore } from '../../../stores/authStore.js'
import { ALL_CATEGORY_ID } from '../../../stores/catalogStore.js'
import CartDrawer from '../../cart/components/CartDrawer.vue'
import LandingPage from '../../landingPage/LandingPage.vue'
import ProductCatalogPage from '../../products/pages/ProductCatalogPage.vue'
import { useStoreCart } from '../composables/useStoreCart.js'
import { useStoreCatalog } from '../composables/useStoreCatalog.js'

const route = useRoute()
const router = useRouter()
const { currentUser, logoutSession } = useAuthStore()
const {
  flatCategories,
  products,
  pagination,
  loading,
  error,
  getCategoryPath,
  fetchCategories,
  fetchProducts,
} = useStoreCatalog()
const { isCartOpen, cartCount } = useStoreCart()

const storeCategories = computed(() => [
  { id: ALL_CATEGORY_ID, name: 'Tất cả sản phẩm', depth: 0 },
  ...flatCategories.value,
])

const activeCategory = ref(
  typeof route.query.category === 'string' && route.query.category
    ? route.query.category
    : ALL_CATEGORY_ID,
)
const searchQuery = ref(typeof route.query.search === 'string' ? route.query.search.trim() : '')
const sortBy = ref('newest')
const page = ref(1)
const limit = ref(12)

const categoryHeading = computed(() => {
  if (!activeCategory.value || activeCategory.value === ALL_CATEGORY_ID) return 'Tất cả sản phẩm'
  return getCategoryPath(activeCategory.value) || 'Tất cả sản phẩm'
})

async function loadProducts() {
  await fetchProducts({
    categoryId: activeCategory.value === ALL_CATEGORY_ID ? '' : activeCategory.value,
    search: searchQuery.value,
    sort: sortBy.value,
    page: page.value,
    limit: limit.value,
  })
  page.value = pagination.value.page
}

function syncRouteQuery() {
  const nextQuery = {}
  if (activeCategory.value && activeCategory.value !== ALL_CATEGORY_ID) {
    nextQuery.category = activeCategory.value
  }
  if (searchQuery.value) {
    nextQuery.search = searchQuery.value
  }
  router.replace({ name: 'store', query: nextQuery })
}

onMounted(async () => {
  await fetchCategories()
  await loadProducts()
})

watch(
  () => [route.query.category, route.query.search],
  async ([nextCat, nextSearch]) => {
    const resolvedCat = typeof nextCat === 'string' && nextCat ? nextCat : ALL_CATEGORY_ID
    const resolvedSearch = typeof nextSearch === 'string' ? nextSearch.trim() : ''
    if (resolvedCat === activeCategory.value && resolvedSearch === searchQuery.value) return
    activeCategory.value = resolvedCat
    searchQuery.value = resolvedSearch
    page.value = 1
    await loadProducts()
  },
)

async function selectCategory(categoryId) {
  activeCategory.value = categoryId
  page.value = 1
  syncRouteQuery()
  await loadProducts()
}

async function handleSearch(keyword) {
  searchQuery.value = keyword
  page.value = 1
  syncRouteQuery()
  await loadProducts()
  document.getElementById('san-pham')?.scrollIntoView({ behavior: 'smooth' })
}

async function handleSortChange(nextSort) {
  sortBy.value = nextSort
  page.value = 1
  await loadProducts()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadProducts()
  document.getElementById('san-pham')?.scrollIntoView({ behavior: 'smooth' })
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadProducts()
}

function openProductDetail(product) {
  router.push({ name: 'product-detail', params: { slug: product.slug || product.id } })
}

async function handleLogout() {
  await logoutSession()
  router.push('/')
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#f7f7f5] text-slate-800">
    <main class="flex-1">
      <AppHeader
        :categories="storeCategories"
        :active-category="activeCategory"
        :user="currentUser"
        :cart-count="cartCount"
        :search-query="searchQuery"
        @select-category="selectCategory"
        @open-login="router.push('/dang-nhap')"
        @logout="handleLogout"
        @open-cart="isCartOpen = true"
        @search="handleSearch"
      />
      <CategoryNavigation
        :categories="storeCategories"
        :active-category="activeCategory"
        @select-category="selectCategory"
      />
      <LandingPage v-if="!searchQuery && activeCategory === ALL_CATEGORY_ID && page === 1" />
      <ProductCatalogPage
        :heading="categoryHeading"
        :products="products"
        :loading="loading"
        :error="error"
        :search="searchQuery"
        :sort="sortBy"
        :pagination="pagination"
        @select-product="openProductDetail"
        @update:sort="handleSortChange"
        @update:page="handlePageChange"
        @update:limit="handleLimitChange"
        @clear-search="handleSearch('')"
      />
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
