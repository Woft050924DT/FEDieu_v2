<script setup>
import { computed, onMounted } from 'vue'
import { isExactAdmin } from '../../../stores/authStore.js'
import { useCatalogStore } from '../../../stores/catalogStore.js'
import { formatPrice } from '../../products/data/products.js'
import AdminKpiCard from '../components/AdminKpiCard.vue'
import AdminRevenueChart from '../components/AdminRevenueChart.vue'
import AdminLowStockAlert from '../components/dashboard/AdminLowStockAlert.vue'
import AdminRecentOrdersTable from '../components/dashboard/AdminRecentOrdersTable.vue'
import { useAdminOrders } from '../composables/useAdminOrders.js'

const { lowStockItems } = useCatalogStore()
const { dashboardSummary, fetchSummary } = useAdminOrders()

onMounted(fetchSummary)

const recentOrders = computed(() => dashboardSummary.value.recentOrders)
const completedRevenue = computed(() => dashboardSummary.value.completedRevenue)
const pendingCount = computed(() => dashboardSummary.value.pendingCount)
const shippingCount = computed(() => dashboardSummary.value.shippingCount)
const completedCount = computed(() => dashboardSummary.value.completedCount)
</script>

<template>
  <div class="space-y-6">
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Chỉ số tổng quan">
      <AdminKpiCard
        label="Doanh thu thực nhận"
        :value="formatPrice(completedRevenue)"
        hint="Tính từ các đơn hoàn thành gần đây"
        accent="emerald"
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

    <AdminLowStockAlert v-if="isExactAdmin" :items="lowStockItems" />

    <AdminRevenueChart />

    <AdminRecentOrdersTable :orders="recentOrders" />
  </div>
</template>
