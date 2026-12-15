<script setup>
import { computed } from 'vue'
import { isExactAdmin } from '../../../stores/authStore.js'
import { useCatalogStore } from '../../../stores/catalogStore.js'
import { formatPrice } from '../../products/data/products.js'
import AdminKpiCard from '../components/AdminKpiCard.vue'
import AdminRevenueChart from '../components/AdminRevenueChart.vue'
import AdminLowStockAlert from '../components/dashboard/AdminLowStockAlert.vue'
import AdminRecentOrdersTable from '../components/dashboard/AdminRecentOrdersTable.vue'

const { lowStockItems } = useCatalogStore()

// Dữ liệu đơn hàng mẫu cho Phase 2 (sẽ thay bằng orderStore ở Phase 4)
const recentOrders = [
  {
    code: 'TV842910',
    customerName: 'Nguyễn Minh Tuấn',
    phone: '0912 345 678',
    itemSummary: 'Điếu tre chạm đồng Trung Vân (Màu Cafe) × 1',
    total: 250000,
    paymentMethod: 'cod',
    paymentStatus: 'unpaid',
    status: 'pending',
    createdAt: 'Hôm nay, 14:20',
  },
  {
    code: 'TV842874',
    customerName: 'Trần Đức Anh',
    phone: '0987 654 321',
    itemSummary: 'Điếu cối thủ công × 1',
    total: 520000,
    paymentMethod: 'bank',
    paymentStatus: 'paid',
    status: 'pending',
    createdAt: 'Hôm nay, 11:05',
  },
  {
    code: 'TV842815',
    customerName: 'Lê Hoàng Nam',
    phone: '0934 222 888',
    itemSummary: 'Điếu gỗ chạm khắc × 2',
    total: 900000,
    paymentMethod: 'cod',
    paymentStatus: 'unpaid',
    status: 'shipping',
    createdAt: 'Hôm qua, 16:40',
  },
  {
    code: 'TV842760',
    customerName: 'Phạm Văn Hùng',
    phone: '0905 111 999',
    itemSummary: 'Điếu bát họa tiết × 1',
    total: 390000,
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    status: 'completed',
    createdAt: 'Hôm qua, 09:15',
  },
  {
    code: 'TV842712',
    customerName: 'Vũ Quang Huy',
    phone: '0978 444 555',
    itemSummary: 'Điếu tre chạm đồng Trung Vân (Màu Đen) × 2',
    total: 500000,
    paymentMethod: 'bank',
    paymentStatus: 'paid',
    status: 'completed',
    createdAt: '12/12/2026',
  },
]

const completedRevenue = computed(() =>
  recentOrders
    .filter((order) => order.status === 'completed')
    .reduce((sum, order) => sum + order.total, 0)
)
const pendingCount = computed(() => recentOrders.filter((o) => o.status === 'pending').length)
const shippingCount = computed(() => recentOrders.filter((o) => o.status === 'shipping').length)
const completedCount = computed(() => recentOrders.filter((o) => o.status === 'completed').length)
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
