<script setup>
import { computed, onMounted, ref } from 'vue'
import { isExactAdmin } from '../../../stores/authStore.js'
import { LOW_STOCK_THRESHOLD } from '../../../stores/catalogStore.js'
import { formatPrice } from '../../products/data/products.js'
import { adminProductApi } from '../api/adminProductApi.js'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import AdminKpiCard from '../components/AdminKpiCard.vue'
import AdminRevenueChart from '../components/AdminRevenueChart.vue'
import AdminLowStockAlert from '../components/dashboard/AdminLowStockAlert.vue'
import AdminRecentOrdersTable from '../components/dashboard/AdminRecentOrdersTable.vue'
import { useAdminOrders } from '../composables/useAdminOrders.js'

const lowStockProducts = ref([])
const lowStockTotalProducts = ref(0)
const feedback = ref(null)
const { dashboardSummary, fetchSummary } = useAdminOrders()

async function fetchLowStockProducts() {
  if (!isExactAdmin.value) return
  const res = await adminProductApi.list({ stock: 'low', status: 'active', limit: 20 })
  if (res.error) {
    feedback.value = { type: 'error', text: `Không thể tải cảnh báo tồn kho: ${res.error}` }
    return
  }
  if (Array.isArray(res.data?.data)) {
    lowStockProducts.value = res.data.data
    lowStockTotalProducts.value = Number(res.data?.pagination?.total) || res.data.data.length
  }
}

onMounted(async () => {
  const summaryRes = await fetchSummary()
  if (summaryRes.error) {
    feedback.value = { type: 'error', text: `Không thể tải thống kê tổng quan: ${summaryRes.error}` }
  }
  await fetchLowStockProducts()
})

const lowStockItems = computed(() => {
  const alerts = []
  for (const product of lowStockProducts.value) {
    if (product.status !== 'active') continue
    if (product.variants?.length) {
      for (const variant of product.variants) {
        const stock = Math.max(0, Number(variant.stock) || 0)
        if (stock <= LOW_STOCK_THRESHOLD) {
          alerts.push({
            key: `${product.id}::${variant.id}`,
            productId: product.id,
            productName: product.name,
            variantId: variant.id,
            variantName: variant.name,
            image: product.images?.[variant.imageIndex]?.src || product.images?.[0]?.src || '',
            stock,
            severity: stock === 0 ? 'out' : 'low',
          })
        }
      }
    } else {
      const stock = Math.max(0, Number(product.stock) || 0)
      if (stock <= LOW_STOCK_THRESHOLD) {
        alerts.push({
          key: product.id,
          productId: product.id,
          productName: product.name,
          variantId: null,
          variantName: '',
          image: product.images?.[0]?.src || '',
          stock,
          severity: stock === 0 ? 'out' : 'low',
        })
      }
    }
  }
  return alerts.sort((a, b) => a.stock - b.stock)
})

const recentOrders = computed(() => dashboardSummary.value.recentOrders)
const completedRevenue = computed(() => dashboardSummary.value.completedRevenue)
const totalDiscount = computed(() => Number(dashboardSummary.value.totalDiscount) || 0)
const pendingCount = computed(() => dashboardSummary.value.pendingCount)
const shippingCount = computed(() => dashboardSummary.value.shippingCount)
const completedCount = computed(() => dashboardSummary.value.completedCount)
</script>

<template>
  <div class="space-y-6">
    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Chỉ số tổng quan">
      <AdminKpiCard
        label="Doanh thu thực nhận"
        :value="formatPrice(completedRevenue)"
        hint="Tính từ các đơn hoàn thành đã thanh toán"
        accent="emerald"
      />
      <AdminKpiCard
        label="Tổng tiền đã giảm"
        :value="formatPrice(totalDiscount)"
        hint="Bấm để xem chương trình giảm giá →"
        :to="isExactAdmin ? { name: 'admin-promotions' } : null"
        accent="orange"
      />
      <AdminKpiCard
        label="Đơn chờ xác nhận"
        :value="pendingCount"
        hint="Bấm để lọc đơn chờ xác nhận →"
        :to="{ name: 'admin-orders', query: { status: 'pending' } }"
        accent="amber"
      />
      <AdminKpiCard
        label="Đơn đang đi"
        :value="shippingCount"
        hint="Bấm để lọc đơn đang giao →"
        :to="{ name: 'admin-orders', query: { status: 'shipping' } }"
        accent="orange"
      />
      <AdminKpiCard
        label="Đơn hoàn thành"
        :value="completedCount"
        hint="Bấm để xem đơn đã hoàn thành →"
        :to="{ name: 'admin-orders', query: { status: 'completed' } }"
        accent="emerald"
      />
    </section>

    <AdminLowStockAlert
      v-if="isExactAdmin"
      :items="lowStockItems"
      :total-products="lowStockTotalProducts"
      :shown-products="lowStockProducts.length"
    />

    <AdminRevenueChart />

    <AdminRecentOrdersTable :orders="recentOrders" />
  </div>
</template>
