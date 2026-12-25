<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppFooter from '../../../components/layout/AppFooter.vue'
import AppHeader from '../../../components/layout/AppHeader.vue'
import { SHOP_CONFIG } from '../../../config/shopConfig.js'
import { useAuthStore } from '../../../stores/authStore.js'
import { ALL_CATEGORY_ID, formatCurrency } from '../../../stores/catalogStore.js'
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

    <main class="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
      <h1 class="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
        Chính sách cửa hàng
      </h1>
      <p class="mt-3 text-sm leading-6 text-slate-600">
        Thông tin chi tiết về vận chuyển, thanh toán, đổi trả và bảo mật thông tin khách hàng tại Điếu Cày Trung Vân.
      </p>

      <div class="mt-10 space-y-10 text-[15px] leading-7 text-slate-700">
        <section id="van-chuyen" class="scroll-mt-24 space-y-3 border-b border-slate-100 pb-8">
          <h2 class="text-xl font-bold text-slate-950">1. Chính sách vận chuyển &amp; thanh toán</h2>
          <ul class="list-disc space-y-2 pl-5">
            <li>Giao hàng toàn quốc qua đơn vị vận chuyển đối tác. Thời gian giao hàng dự kiến từ {{ SHOP_CONFIG.shipping.estimatedDays }} tùy khu vực.</li>
            <li><strong>Miễn phí vận chuyển</strong> cho đơn hàng từ <strong>{{ formatCurrency(SHOP_CONFIG.shipping.freeThreshold) }}</strong> trở lên. Đơn dưới {{ formatCurrency(SHOP_CONFIG.shipping.freeThreshold) }} áp dụng phí ship đồng giá {{ formatCurrency(SHOP_CONFIG.shipping.defaultFee) }}.</li>
            <li v-if="SHOP_CONFIG.bankTransfer.enabled">Hỗ trợ 2 hình thức thanh toán: <strong>Thanh toán khi nhận hàng (COD)</strong> và <strong>Chuyển khoản ngân hàng</strong>.</li>
            <li v-else>Hỗ trợ hình thức <strong>Thanh toán khi nhận hàng (COD)</strong>.</li>
            <li>Quý khách được kiểm tra ngoại quan sản phẩm (đúng mẫu mã, không nứt vỡ) trước khi thanh toán.</li>
          </ul>
        </section>

        <section id="doi-tra" class="scroll-mt-24 space-y-3 border-b border-slate-100 pb-8">
          <h2 class="text-xl font-bold text-slate-950">2. Chính sách đổi trả &amp; bảo hành</h2>
          <ul class="list-disc space-y-2 pl-5">
            <li>Hỗ trợ đổi mới miễn phí trong vòng <strong>{{ SHOP_CONFIG.policy.returnDays }} ngày</strong> kể từ ngày nhận hàng nếu sản phẩm bị nứt, vỡ do vận chuyển hoặc giao sai mẫu/phân loại.</li>
            <li>Vui lòng quay video mở hộp khi nhận hàng để cửa hàng hỗ trợ xử lý đổi trả nhanh nhất.</li>
            <li>Sản phẩm đổi trả cần giữ nguyên tình trạng ban đầu, chưa qua sử dụng (trừ trường hợp lỗi kỹ thuật từ sản xuất).</li>
            <li>Liên hệ trực tiếp qua Fanpage chính thức hoặc Hotline <strong>{{ SHOP_CONFIG.hotlineDisplay }}</strong> để được hướng dẫn gửi đổi trả.</li>
          </ul>
        </section>

        <section id="bao-mat" class="scroll-mt-24 space-y-3">
          <h2 class="text-xl font-bold text-slate-950">3. Chính sách bảo mật thông tin</h2>
          <ul class="list-disc space-y-2 pl-5">
            <li>Thông tin cá nhân (họ tên, số điện thoại, địa chỉ nhận hàng) chỉ được sử dụng cho mục đích xác nhận đơn hàng, giao nhận và chăm sóc khách hàng.</li>
            <li>Điếu Cày Trung Vân cam kết không chia sẻ, mua bán thông tin khách hàng cho bên thứ ba ngoài đơn vị vận chuyển thực hiện giao đơn hàng của quý khách.</li>
            <li>Mật khẩu tài khoản được mã hóa bảo mật; khách hàng có thể yêu cầu hỗ trợ chỉnh sửa hoặc xóa thông tin bất cứ lúc nào.</li>
          </ul>
        </section>
      </div>
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
