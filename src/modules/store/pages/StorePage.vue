<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../../../components/layout/AppHeader.vue'
import CategoryNavigation from '../../../components/layout/CategoryNavigation.vue'
import { categories } from '../../../helpers/catalog.js'
import { useAuthStore } from '../../../stores/authStore.js'
import CartDrawer from '../../cart/components/CartDrawer.vue'
import LandingPage from '../../landingPage/LandingPage.vue'
import ProductCatalogPage from '../../products/pages/ProductCatalogPage.vue'
import ProductDetailPage from '../../products/pages/ProductDetailPage.vue'

const router = useRouter()
const { currentUser, logoutSession } = useAuthStore()

const CART_STORAGE_KEY = 'dieu_cart_items'
const activeCategory = ref(categories[0].name)
const selectedProduct = ref(null)
const isCartOpen = ref(false)
const cartItems = ref(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]'))

watch(
  cartItems,
  (items) => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  },
  { deep: true }
)

const cartCount = computed(() =>
  cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
)

function selectCategory(categoryName) {
  activeCategory.value = categoryName
  selectedProduct.value = null
}

function addToCart({ product, variant = '', quantity = 1 }) {
  const key = `${product.id}::${variant}`
  const existing = cartItems.value.find((item) => item.key === key)
  if (existing) {
    existing.quantity += quantity
  } else {
    cartItems.value.push({ key, product, variant, quantity })
  }
}

function buyNow(payload) {
  addToCart(payload)
  isCartOpen.value = true
}

function updateCartQuantity(key, nextQuantity) {
  if (nextQuantity <= 0) {
    removeCartItem(key)
    return
  }
  const item = cartItems.value.find((entry) => entry.key === key)
  if (item) item.quantity = nextQuantity
}

function removeCartItem(key) {
  cartItems.value = cartItems.value.filter((item) => item.key !== key)
}

function clearCart() {
  cartItems.value = []
}

async function handleLogout() {
  await logoutSession()
  router.push('/')
}
</script>

<template>
  <div class="min-h-screen bg-[#f7f7f5] text-slate-800">
    <main>
      <AppHeader
        :categories="categories"
        :active-category="activeCategory"
        :user="currentUser"
        :cart-count="cartCount"
        @select-category="selectCategory"
        @open-login="router.push('/dang-nhap')"
        @logout="handleLogout"
        @open-cart="isCartOpen = true"
      />
      <CategoryNavigation
        :categories="categories"
        :active-category="activeCategory"
        @select-category="selectCategory"
      />
      <LandingPage v-if="!selectedProduct" />
      <ProductCatalogPage
        v-if="!selectedProduct"
        :category="activeCategory"
        @select-product="selectedProduct = $event"
      />
      <ProductDetailPage
        v-else
        :key="selectedProduct.id"
        :product="selectedProduct"
        @back="selectedProduct = null"
        @add-to-cart="addToCart"
        @buy-now="buyNow"
      />
    </main>

    <CartDrawer
      :is-open="isCartOpen"
      :items="cartItems"
      @close="isCartOpen = false"
      @update-quantity="updateCartQuantity"
      @remove-item="removeCartItem"
      @clear-cart="clearCart"
    />
  </div>
</template>
