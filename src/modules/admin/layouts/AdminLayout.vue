<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../../stores/authStore.js'
import { sharedPendingOrdersCount, useAdminOrders } from '../composables/useAdminOrders.js'

const route = useRoute()
const router = useRouter()
const { currentUser, isExactAdmin, logoutSession } = useAuthStore()
const { fetchSummary } = useAdminOrders()

const isMobileMenuOpen = ref(false)

onMounted(fetchSummary)

const navItems = computed(() => {
  const items = [
    { to: '/admin', label: 'Tổng quan', exact: true },
    { to: '/admin/orders', label: 'Đơn hàng', badge: sharedPendingOrdersCount.value || null },
  ]
  if (isExactAdmin.value) {
    items.push(
      { to: '/admin/production', label: 'Sản xuất' },
      { to: '/admin/stock-history', label: 'Sổ kho' },
      { to: '/admin/products', label: 'Sản phẩm' },
      { to: '/admin/categories', label: 'Danh mục' },
      { to: '/admin/promotions', label: 'Giảm giá' }
    )
  }
  items.push({ to: '/admin/customers', label: 'Khách hàng' })
  return items
})

const pageTitle = computed(() => route.meta.title || 'Tổng quan')

watch(
  () => route.fullPath,
  () => {
    isMobileMenuOpen.value = false
  }
)

async function handleLogout() {
  await logoutSession()
  router.replace('/admin/login')
}
</script>

<template>
  <div class="flex min-h-screen bg-slate-100 text-slate-900">
    <!-- Desktop Sidebar -->
    <aside class="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-slate-900 text-slate-200 lg:flex">
      <div class="flex items-center gap-3 border-b border-slate-800 px-6 py-5">
        <img src="/image.png" alt="Điếu Cày Trung Vân" class="size-10 rounded-xl bg-white p-1 object-contain" />
        <div class="min-w-0">
          <p class="truncate text-sm font-normal text-white">Điếu Cày Trung Vân</p>
          <p class="text-xs font-normal text-orange-400">Admin Portal</p>
        </div>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Điều hướng quản trị">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :exact-active-class="item.exact ? 'bg-orange-500 text-white shadow-sm' : ''"
          :active-class="!item.exact ? 'bg-orange-500 text-white shadow-sm' : ''"
          class="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-normal text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <span>{{ item.label }}</span>
          <span
            v-if="item.badge"
            class="rounded-full bg-orange-500/20 px-2 py-0.5 text-xs font-normal text-orange-300"
          >
            {{ item.badge }}
          </span>
        </RouterLink>
      </nav>

      <div class="border-t border-slate-800 p-4">
        <RouterLink
          to="/"
          class="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <span aria-hidden="true">←</span>
          Xem trang bán hàng
        </RouterLink>
      </div>
    </aside>

    <!-- Mobile Drawer -->
    <div v-if="isMobileMenuOpen" class="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu quản trị">
      <div class="fixed inset-0 bg-slate-950/60" @click="isMobileMenuOpen = false"></div>
      <aside class="relative z-10 flex w-72 max-w-[82vw] flex-col bg-slate-900 text-slate-200 shadow-2xl">
        <div class="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div class="flex items-center gap-3">
            <img src="/image.png" alt="Điếu Cày Trung Vân" class="size-9 rounded-xl bg-white p-1 object-contain" />
            <div>
              <p class="text-sm font-normal text-white">Trung Vân</p>
              <p class="text-xs font-normal text-orange-400">Admin Portal</p>
            </div>
          </div>
          <button
            type="button"
            class="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Đóng menu"
            @click="isMobileMenuOpen = false"
          >
            ✕
          </button>
        </div>

        <nav class="flex-1 space-y-1 p-4" aria-label="Điều hướng quản trị mobile">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :exact-active-class="item.exact ? 'bg-orange-500 text-white' : ''"
            :active-class="!item.exact ? 'bg-orange-500 text-white' : ''"
            class="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-normal text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <span>{{ item.label }}</span>
            <span v-if="item.badge" class="rounded-full bg-orange-500/20 px-2 py-0.5 text-xs font-normal text-orange-300">
              {{ item.badge }}
            </span>
          </RouterLink>
        </nav>

        <div class="border-t border-slate-800 p-4">
          <RouterLink
            to="/"
            class="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Xem trang bán hàng
          </RouterLink>
        </div>
      </aside>
    </div>

    <!-- Main Column -->
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            aria-label="Mở menu quản trị"
            @click="isMobileMenuOpen = true"
          >
            <svg class="size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
          <div>
            <h1 class="text-lg font-semibold text-slate-900 sm:text-xl">{{ pageTitle }}</h1>
          </div>
        </div>

        <div class="flex items-center gap-3 sm:gap-4">
          <div class="hidden text-right sm:block">
            <p class="text-sm font-normal text-slate-900">{{ currentUser?.name || currentUser?.username || 'Quản trị viên' }}</p>
            <span class="inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-normal uppercase tracking-wider text-orange-600">
              {{ currentUser?.role || 'admin' }}
            </span>
          </div>
          <button
            type="button"
            class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-normal text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            @click="handleLogout"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      <main class="flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
