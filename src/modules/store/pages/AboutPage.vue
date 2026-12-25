<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppFooter from '../../../components/layout/AppFooter.vue'
import AppHeader from '../../../components/layout/AppHeader.vue'
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { useAuthStore } from '../../../stores/authStore.js'
import { ALL_CATEGORY_ID } from '../../../stores/catalogStore.js'
import CartDrawer from '../../cart/components/CartDrawer.vue'
import { useStoreCart } from '../composables/useStoreCart.js'
import { useStoreCatalog } from '../composables/useStoreCatalog.js'

const router = useRouter()
const { currentUser, logoutSession } = useAuthStore()
const { flatCategories, fetchCategories } = useStoreCatalog()
const { isCartOpen, cartCount } = useStoreCart()

const shopInfo = {
  brandName: SHOP_CONFIG.brandName,
  introLine: `Website chính thức và duy nhất của ${SHOP_CONFIG.brandName}. Hiện tại chúng mình chỉ nhận đơn hàng trên website chứ không nhận bất kỳ nơi nào khác nhé!`,
  promoLine:
    'Nếu có ưu đãi cũng sẽ được thông báo công khai trên các kênh CHÍNH THỨC VÀ DUY NHẤT sau đây:',
  channels: SHOP_CONFIG.channels,
  email: SHOP_CONFIG.email,
  closingLine: `${SHOP_CONFIG.brandName} xin vui lòng được phục vụ quý khách!`,
  generalInfo: [
    { code: '1.1.', label: 'Tên hộ kinh doanh', value: SHOP_CONFIG.businessName },
    { code: '1.2.', label: 'Địa chỉ', value: SHOP_CONFIG.address },
    { code: '1.3.', label: 'Số điện thoại liên hệ', value: SHOP_CONFIG.hotlineDisplay },
    { code: '1.4.', label: 'Mã số hộ kinh doanh', value: SHOP_CONFIG.legal.taxCode },
    { code: '1.5.', label: 'Mã số đăng kí hộ kinh doanh', value: SHOP_CONFIG.legal.registrationCode },
    { code: '1.6.', label: 'Đăng ký lần đầu', value: SHOP_CONFIG.legal.firstRegisteredDate },
    { code: '1.7.', label: 'Đăng ký thay đổi gần nhất', value: SHOP_CONFIG.legal.latestUpdatedDate },
  ],
}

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
  <div class="flex min-h-screen flex-col bg-white text-slate-900">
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

    <main class="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
      <h1
        class="mb-9 text-3xl font-normal tracking-tight text-slate-950 sm:mb-11 sm:text-[34px]"
      >
        Giới thiệu
      </h1>

      <article class="space-y-5 text-[15px] leading-7 text-slate-900">
        <p>{{ shopInfo.introLine }}</p>

        <p>{{ shopInfo.promoLine }}</p>

        <div class="space-y-4">
          <p v-for="channel in shopInfo.channels" :key="channel.label">
            {{ channel.label }} :
            <a
              :href="channel.href"
              target="_blank"
              rel="noopener noreferrer"
              class="break-all text-blue-600 transition hover:text-blue-700 hover:underline"
            >
              {{ channel.text }}
            </a>
          </p>

          <p>
            Email :
            <a
              :href="`mailto:${shopInfo.email}`"
              class="text-slate-900 hover:text-blue-600 hover:underline"
            >
              {{ shopInfo.email }}
            </a>
          </p>
        </div>

        <p>{{ shopInfo.closingLine }}</p>

        <section>
          <p>Thông tin chung :</p>
          <ul class="mt-1 space-y-1">
            <li v-for="item in shopInfo.generalInfo" :key="item.code">
              {{ item.code }} {{ item.label }} : {{ item.value }}
            </li>
          </ul>
        </section>
      </article>
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
