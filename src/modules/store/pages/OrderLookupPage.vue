<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import OrderStatusTimeline from '../../../components/common/OrderStatusTimeline.vue'
import AppFooter from '../../../components/layout/AppFooter.vue'
import AppHeader from '../../../components/layout/AppHeader.vue'
import { useAuthStore } from '../../../stores/authStore.js'
import { ALL_CATEGORY_ID, formatCurrency } from '../../../stores/catalogStore.js'
import { ORDER_STATUS_CONFIG, PAYMENT_METHOD_LABELS } from '../../admin/composables/useAdminOrders.js'
import CartDrawer from '../../cart/components/CartDrawer.vue'
import { storeApi } from '../api/storeApi.js'
import { useStoreCart } from '../composables/useStoreCart.js'
import { useStoreCatalog } from '../composables/useStoreCatalog.js'

const route = useRoute()
const router = useRouter()
const { currentUser, isAuthenticated, logoutSession } = useAuthStore()
const { flatCategories, fetchCategories } = useStoreCatalog()
const { isCartOpen, cartCount } = useStoreCart()

const storeCategories = computed(() => [
  { id: ALL_CATEGORY_ID, name: 'Tất cả sản phẩm', depth: 0 },
  ...flatCategories.value,
])

const activeTab = ref(isAuthenticated.value && !route.query.code ? 'my' : 'lookup')
const lookupForm = reactive({
  code: typeof route.query.code === 'string' ? route.query.code : '',
  phone: typeof route.query.phone === 'string' ? route.query.phone : '',
})

const lookedUpOrder = ref(null)
const lookupError = ref('')
const lookupLoading = ref(false)
const myOrders = ref([])
const myOrdersLoading = ref(false)
const myOrdersError = ref('')
const expandedMyOrderId = ref(null)

function getPaymentStatusMeta(order) {
  if (order.status === 'cancelled') {
    if (order.paymentStatus === 'paid') {
      return { label: 'Đã thanh toán (Cần hoàn tiền)', className: 'text-amber-600' }
    }
    return { label: 'Không thu', className: 'text-slate-500' }
  }
  return order.paymentStatus === 'paid'
    ? { label: 'Đã thanh toán', className: 'text-emerald-600' }
    : { label: 'Chưa thu', className: 'text-amber-600' }
}

async function handleLookup() {
  lookupError.value = ''
  lookedUpOrder.value = null
  lookupLoading.value = true
  const res = await storeApi.lookupOrder(lookupForm.code, lookupForm.phone)
  lookupLoading.value = false
  if (res.error) {
    lookupError.value = res.error
    return
  }
  lookedUpOrder.value = res.data?.data || null
}

async function loadMyOrders() {
  if (!isAuthenticated.value) return
  myOrdersLoading.value = true
  myOrdersError.value = ''
  const res = await storeApi.listMyOrders()
  myOrdersLoading.value = false
  if (res.error) {
    myOrdersError.value = res.error
    myOrders.value = []
    return
  }
  myOrders.value = Array.isArray(res.data?.data) ? res.data.data : []
}

function toggleMyOrderDetail(orderId) {
  expandedMyOrderId.value = expandedMyOrderId.value === orderId ? null : orderId
}

function handleSelectCategory(categoryId) {
  router.push({
    name: 'store',
    query: categoryId && categoryId !== ALL_CATEGORY_ID ? { category: categoryId } : {},
  })
}

function handleSearch(keyword) {
  router.push({ name: 'store', query: keyword ? { search: keyword } : {} })
}

watch(
  () => [route.query.code, route.query.phone],
  async ([nextCode, nextPhone]) => {
    if (typeof nextCode === 'string' && nextCode.trim()) {
      lookupForm.code = nextCode
      if (typeof nextPhone === 'string') lookupForm.phone = nextPhone
      activeTab.value = 'lookup'
      if (lookupForm.code && lookupForm.phone) {
        await handleLookup()
      }
    } else if (isAuthenticated.value) {
      activeTab.value = 'my'
      await loadMyOrders()
    }
  },
)

onMounted(async () => {
  await fetchCategories()
  if (lookupForm.code && lookupForm.phone) {
    await handleLookup()
  }
  if (isAuthenticated.value) {
    await loadMyOrders()
  }
})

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

    <main class="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold text-slate-900">Tra cứu đơn hàng</h1>
          <p class="mt-1 text-sm text-slate-500">
            Kiểm tra tiến độ xử lý và giao hàng theo mã đơn & số điện thoại đặt hàng.
          </p>
        </div>

        <div v-if="isAuthenticated" class="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 transition"
            :class="activeTab === 'lookup' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'"
            @click="activeTab = 'lookup'"
          >
            Tra cứu theo mã
          </button>
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 transition"
            :class="activeTab === 'my' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'"
            @click="activeTab = 'my'"
          >
            Đơn hàng của tôi ({{ myOrders.length }})
          </button>
        </div>
      </div>

      <!-- Tab tra cứu theo mã & SĐT -->
      <div v-if="activeTab === 'lookup'" class="space-y-5">
        <form
          class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          @submit.prevent="handleLookup"
        >
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Mã đơn hàng *</label>
              <input
                v-model="lookupForm.code"
                type="text"
                required
                placeholder="Ví dụ: TV843000"
                class="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm uppercase outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs font-semibold text-slate-600">Số điện thoại đặt hàng *</label>
              <input
                v-model="lookupForm.phone"
                type="tel"
                required
                placeholder="Ví dụ: 0912345678"
                class="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <p v-if="lookupError" class="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {{ lookupError }}
          </p>

          <button
            type="submit"
            :disabled="lookupLoading"
            class="mt-4 h-10 w-full rounded-xl bg-orange-600 text-sm font-bold text-white transition hover:bg-orange-700 disabled:opacity-60 sm:w-auto sm:px-6"
          >
            {{ lookupLoading ? 'Đang tra cứu...' : 'Tra cứu đơn hàng' }}
          </button>
        </form>

        <section v-if="lookedUpOrder" class="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p class="text-lg font-bold text-slate-900">Đơn hàng #{{ lookedUpOrder.code }}</p>
              <p class="text-xs text-slate-400">Đặt lúc {{ lookedUpOrder.createdAt }}</p>
            </div>
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
              :class="ORDER_STATUS_CONFIG[lookedUpOrder.status]?.badgeClass"
            >
              <span class="size-1.5 rounded-full" :class="ORDER_STATUS_CONFIG[lookedUpOrder.status]?.dotClass"></span>
              {{ ORDER_STATUS_CONFIG[lookedUpOrder.status]?.label }}
            </span>
          </div>

          <p
            v-if="lookedUpOrder.status === 'cancelled' && lookedUpOrder.cancelReason"
            class="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            Lý do hủy: <strong>{{ lookedUpOrder.cancelReason }}</strong>
          </p>

          <div class="grid gap-3 text-sm sm:grid-cols-2">
            <div class="rounded-xl bg-slate-50 p-3.5">
              <p class="text-xs font-semibold text-slate-400">Người nhận</p>
              <p class="mt-1 font-semibold text-slate-900">{{ lookedUpOrder.customerName }} · {{ lookedUpOrder.phone }}</p>
              <p class="mt-0.5 text-xs text-slate-500">{{ lookedUpOrder.address }}</p>
            </div>
            <div class="rounded-xl bg-slate-50 p-3.5">
              <p class="text-xs font-semibold text-slate-400">Thanh toán</p>
              <p class="mt-1 font-semibold text-slate-900">
                {{ PAYMENT_METHOD_LABELS[lookedUpOrder.paymentMethod] }} ·
                <span :class="getPaymentStatusMeta(lookedUpOrder).className">
                  {{ getPaymentStatusMeta(lookedUpOrder).label }}
                </span>
              </p>
              <p class="mt-0.5 text-sm font-bold text-orange-600">Tổng: {{ formatCurrency(lookedUpOrder.total) }}</p>
            </div>
          </div>

          <div class="overflow-hidden rounded-xl border border-slate-100">
            <div class="divide-y divide-slate-100">
              <div
                v-for="(item, idx) in lookedUpOrder.items"
                :key="idx"
                class="flex items-center gap-3 px-4 py-3 text-sm"
              >
                <div class="size-12 shrink-0 overflow-hidden rounded-lg bg-orange-50">
                  <img
                    v-if="item.image"
                    :src="item.image"
                    :alt="item.productName"
                    class="size-full object-cover"
                  />
                  <span v-else class="grid size-full place-items-center text-xs font-bold text-orange-400">SP</span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate font-medium text-slate-900">{{ item.productName }}</p>
                  <p v-if="item.variantName" class="text-xs text-slate-500">{{ item.variantName }}</p>
                  <p class="text-xs text-slate-400">
                    {{ formatCurrency(item.price) }} × {{ item.quantity }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="font-semibold text-slate-900">{{ formatCurrency(item.price * item.quantity) }}</p>
                  <p v-if="(item.originalPrice ?? item.price) > item.price" class="text-xs text-slate-400 line-through">
                    {{ formatCurrency(item.originalPrice * item.quantity) }}
                  </p>
                </div>
              </div>
            </div>
            <div class="space-y-1 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs">
              <div class="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span>{{ formatCurrency(lookedUpOrder.subtotal) }}</span>
              </div>
              <div v-if="(lookedUpOrder.discountTotal || 0) > 0" class="flex justify-between text-emerald-700">
                <span>Giảm giá khuyến mãi</span>
                <span>−{{ formatCurrency(lookedUpOrder.discountTotal) }}</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span>{{ lookedUpOrder.shippingFee === 0 ? 'Miễn phí' : formatCurrency(lookedUpOrder.shippingFee) }}</span>
              </div>
              <div class="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-slate-900">
                <span>Tổng thanh toán</span>
                <span class="text-orange-600">{{ formatCurrency(lookedUpOrder.total) }}</span>
              </div>
            </div>
          </div>

          <OrderStatusTimeline
            :history="lookedUpOrder.statusHistory"
            title="Tiến độ xử lý"
          />
        </section>
      </div>

      <!-- Tab đơn hàng của tôi -->
      <div v-else class="space-y-3">
        <div v-if="myOrdersLoading" class="rounded-2xl bg-white p-10 text-center text-sm text-slate-400">
          Đang tải đơn hàng của bạn...
        </div>
        <div v-else-if="myOrdersError" class="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          <p>{{ myOrdersError }}</p>
          <button
            type="button"
            class="mt-3 rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            @click="loadMyOrders"
          >
            Thử lại
          </button>
        </div>
        <div v-else-if="!myOrders.length" class="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Bạn chưa có đơn hàng nào khi đăng nhập tài khoản này.
        </div>
        <article
          v-for="order in myOrders"
          :key="order.id"
          class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p class="font-bold text-slate-900">#{{ order.code }}</p>
              <p class="text-xs text-slate-400">{{ order.createdAt }}</p>
            </div>
            <span
              class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
              :class="ORDER_STATUS_CONFIG[order.status]?.badgeClass"
            >
              {{ ORDER_STATUS_CONFIG[order.status]?.label }}
            </span>
          </div>
          <p class="mt-2 text-sm text-slate-600">{{ order.itemSummary }}</p>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-sm">
            <span class="text-slate-500">
              {{ PAYMENT_METHOD_LABELS[order.paymentMethod] }} ·
              <span :class="getPaymentStatusMeta(order).className">
                {{ getPaymentStatusMeta(order).label }}
              </span>
            </span>
            <div class="flex items-center gap-3">
              <span class="font-bold text-orange-600">{{ formatCurrency(order.total) }}</span>
              <button
                type="button"
                class="text-xs font-semibold text-blue-600 hover:underline"
                @click="toggleMyOrderDetail(order.id)"
              >
                {{ expandedMyOrderId === order.id ? 'Thu gọn' : 'Xem chi tiết' }}
              </button>
            </div>
          </div>

          <div
            v-if="expandedMyOrderId === order.id"
            class="mt-4 space-y-4 border-t border-slate-100 pt-4 text-xs"
          >
            <p
              v-if="order.status === 'cancelled' && order.cancelReason"
              class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700"
            >
              Lý do hủy: <strong>{{ order.cancelReason }}</strong>
            </p>
            <div class="rounded-xl bg-slate-50 p-3">
              <p class="font-semibold text-slate-800">{{ order.customerName }} · {{ order.phone }}</p>
              <p class="mt-0.5 text-slate-500">{{ order.address }}</p>
            </div>
            <div class="divide-y divide-slate-100 rounded-xl border border-slate-100">
              <div
                v-for="(item, idx) in order.items"
                :key="idx"
                class="flex items-center justify-between gap-3 px-3 py-2.5"
              >
                <div class="min-w-0">
                  <p class="truncate font-medium text-slate-900">{{ item.productName }}</p>
                  <p class="text-slate-400">
                    <span v-if="item.variantName">{{ item.variantName }} · </span>
                    {{ formatCurrency(item.price) }} × {{ item.quantity }}
                  </p>
                </div>
                <span class="shrink-0 font-semibold text-slate-900">
                  {{ formatCurrency(item.price * item.quantity) }}
                </span>
              </div>
            </div>
            <OrderStatusTimeline :history="order.statusHistory" title="Tiến độ xử lý" />
          </div>
        </article>
      </div>
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
