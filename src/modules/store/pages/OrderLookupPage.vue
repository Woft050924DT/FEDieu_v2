<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
  const res = await storeApi.listMyOrders()
  myOrdersLoading.value = false
  if (!res.error) {
    myOrders.value = Array.isArray(res.data?.data) ? res.data.data : []
  }
}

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
      @select-category="router.push('/')"
      @open-login="router.push('/dang-nhap')"
      @logout="handleLogout"
      @open-cart="isCartOpen = true"
      @search="router.push('/')"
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
                <span :class="lookedUpOrder.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'">
                  {{ lookedUpOrder.status === 'cancelled' ? 'Không thu' : lookedUpOrder.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thu' }}
                </span>
              </p>
              <p class="mt-0.5 text-sm font-bold text-orange-600">Tổng: {{ formatCurrency(lookedUpOrder.total) }}</p>
            </div>
          </div>

          <div class="divide-y divide-slate-100 rounded-xl border border-slate-100">
            <div
              v-for="(item, idx) in lookedUpOrder.items"
              :key="idx"
              class="flex items-center gap-3 px-4 py-3 text-sm"
            >
              <img :src="item.image" :alt="item.productName" class="size-12 rounded-lg bg-orange-50 object-cover" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium text-slate-900">{{ item.productName }}</p>
                <p v-if="item.variantName" class="text-xs text-slate-500">{{ item.variantName }}</p>
              </div>
              <p class="font-semibold text-slate-900">{{ formatCurrency(item.price * item.quantity) }}</p>
            </div>
          </div>

          <div v-if="lookedUpOrder.statusHistory?.length">
            <p class="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Tiến độ xử lý</p>
            <ol class="space-y-2 border-l-2 border-slate-200 pl-4 text-xs">
              <li v-for="(entry, idx) in lookedUpOrder.statusHistory" :key="idx" class="relative">
                <span
                  class="absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-white"
                  :class="ORDER_STATUS_CONFIG[entry.status]?.dotClass || 'bg-slate-400'"
                ></span>
                <p class="font-medium text-slate-800">
                  {{ ORDER_STATUS_CONFIG[entry.status]?.label || entry.status }}
                  <span class="font-normal text-slate-400">· {{ entry.changedAt }}</span>
                </p>
                <p v-if="entry.note" class="text-slate-500">{{ entry.note }}</p>
              </li>
            </ol>
          </div>
        </section>
      </div>

      <!-- Tab đơn hàng của tôi -->
      <div v-else class="space-y-3">
        <div v-if="myOrdersLoading" class="rounded-2xl bg-white p-10 text-center text-sm text-slate-400">
          Đang tải đơn hàng của bạn...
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
          <div class="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
            <span class="text-slate-500">{{ PAYMENT_METHOD_LABELS[order.paymentMethod] }}</span>
            <span class="font-bold text-orange-600">{{ formatCurrency(order.total) }}</span>
          </div>
        </article>
      </div>
    </main>

    <AppFooter />
    <CartDrawer />
  </div>
</template>
