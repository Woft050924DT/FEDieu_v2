<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BasePagination from '../../../components/common/BasePagination.vue'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import OrderDetailModal from '../components/orders/OrderDetailModal.vue'
import OrderFilterBar from '../components/orders/OrderFilterBar.vue'
import OrderListTable from '../components/orders/OrderListTable.vue'
import { ORDER_STATUS_CONFIG, useAdminOrders } from '../composables/useAdminOrders.js'

const route = useRoute()

const {
  orders,
  pagination,
  loading,
  error: loadError,
  fetchOrders,
  fetchSummary,
  updateOrderStatus,
  toggleOrderPayment,
  restoreOrderStock,
} = useAdminOrders()

const VALID_STATUSES = ['all', 'pending', 'confirmed', 'shipping', 'completed', 'cancelled']
const initialStatus =
  typeof route.query.status === 'string' && VALID_STATUSES.includes(route.query.status)
    ? route.query.status
    : 'all'
const initialSearch =
  typeof route.query.code === 'string'
    ? route.query.code
    : typeof route.query.search === 'string'
      ? route.query.search
      : ''

const draftFilters = reactive({
  search: initialSearch,
  status: initialStatus,
  paymentStatus: 'all',
  paymentMethod: 'all',
})

const appliedFilters = reactive({
  search: initialSearch,
  status: initialStatus,
  paymentStatus: 'all',
  paymentMethod: 'all',
})

const page = ref(1)
const limit = ref(10)
const feedback = ref(null)
const selectedOrder = ref(null)
const modalError = ref('')
const busyOrderId = ref(null)

const hasActiveFilter = computed(
  () =>
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.status !== 'all' ||
    appliedFilters.paymentStatus !== 'all' ||
    appliedFilters.paymentMethod !== 'all',
)

async function loadOrders() {
  const { error } = await fetchOrders({
    search: appliedFilters.search,
    status: appliedFilters.status,
    paymentStatus: appliedFilters.paymentStatus,
    paymentMethod: appliedFilters.paymentMethod,
    page: page.value,
    limit: limit.value,
  })
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  page.value = pagination.value.page
}

onMounted(async () => {
  await loadOrders()
  if (typeof route.query.code === 'string' && route.query.code.trim()) {
    const cleanCode = route.query.code.trim().toLowerCase()
    const found = orders.value.find((o) => o.code.toLowerCase() === cleanCode)
    if (found) selectedOrder.value = found
  }
})

watch(
  () => route.query.status,
  async (val) => {
    if (typeof val === 'string' && VALID_STATUSES.includes(val)) {
      draftFilters.status = val
      appliedFilters.status = val
      page.value = 1
      await loadOrders()
    }
  },
)

watch(
  () => route.query.code,
  async (val) => {
    if (typeof val === 'string' && val.trim()) {
      draftFilters.search = val
      appliedFilters.search = val
      page.value = 1
      await loadOrders()
      const cleanCode = val.trim().toLowerCase()
      const found = orders.value.find((o) => o.code.toLowerCase() === cleanCode)
      if (found) selectedOrder.value = found
    }
  },
)

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.status = draftFilters.status
  appliedFilters.paymentStatus = draftFilters.paymentStatus
  appliedFilters.paymentMethod = draftFilters.paymentMethod
  page.value = 1
  await loadOrders()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadOrders()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadOrders()
}

function openDetail(order) {
  modalError.value = ''
  selectedOrder.value = order
}

async function handleAdvanceStatus(order) {
  if (busyOrderId.value) return
  const nextStatus = ORDER_STATUS_CONFIG[order.status]?.nextStatus
  if (!nextStatus) return
  busyOrderId.value = order.id
  const { error, message } = await updateOrderStatus(order.id, nextStatus)
  busyOrderId.value = null
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await loadOrders()
  fetchSummary()
  feedback.value = { type: 'success', text: message }
}

async function handleModalStatusUpdate({ orderId, nextStatus, note }) {
  if (busyOrderId.value) return
  modalError.value = ''
  busyOrderId.value = orderId
  const { data, error, message } = await updateOrderStatus(orderId, nextStatus, note)
  busyOrderId.value = null
  if (error) {
    modalError.value = error
    return
  }
  selectedOrder.value = data
  await loadOrders()
  fetchSummary()
  feedback.value = { type: 'success', text: message }
}

async function handleRestoreStock(order) {
  if (busyOrderId.value) return
  modalError.value = ''
  busyOrderId.value = order.id
  const { data, error, message } = await restoreOrderStock(order.id)
  busyOrderId.value = null
  if (error) {
    modalError.value = error
    return
  }
  selectedOrder.value = data
  await loadOrders()
  feedback.value = { type: 'success', text: message }
}

async function handleTogglePayment(order) {
  if (busyOrderId.value) return
  modalError.value = ''
  busyOrderId.value = order.id
  const { data, error, message } = await toggleOrderPayment(order.id)
  busyOrderId.value = null
  if (error) {
    if (selectedOrder.value?.id === order.id) modalError.value = error
    else feedback.value = { type: 'error', text: error }
    return
  }
  if (selectedOrder.value?.id === order.id) {
    selectedOrder.value = data
  }
  await loadOrders()
  fetchSummary()
  feedback.value = { type: 'success', text: message }
}
</script>

<template>
  <div class="space-y-4">
    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <OrderFilterBar
        v-model:search="draftFilters.search"
        v-model:status="draftFilters.status"
        v-model:payment-status="draftFilters.paymentStatus"
        v-model:payment-method="draftFilters.paymentMethod"
        :has-active-filter="hasActiveFilter"
        :result-count="pagination.total"
        @search-submit="applyFilters"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải danh sách đơn hàng...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <OrderListTable
          :orders="orders"
          :busy-order-id="busyOrderId"
          @view="openDetail"
          @advance-status="handleAdvanceStatus"
          @toggle-payment="handleTogglePayment"
        />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          unit-label="đơn hàng"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>

    <OrderDetailModal
      :open="Boolean(selectedOrder)"
      :order="selectedOrder"
      :error="modalError"
      :busy="Boolean(busyOrderId)"
      @close="selectedOrder = null"
      @update-status="handleModalStatusUpdate"
      @toggle-payment="handleTogglePayment"
      @restore-stock="handleRestoreStock"
    />
  </div>
</template>
