import { ref } from 'vue'
import { adminOrderApi } from '../api/adminOrderApi.js'

export const ORDER_STATUS_CONFIG = {
  pending: {
    label: 'Chờ xác nhận',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
    dotClass: 'bg-amber-500',
    nextStatus: 'confirmed',
    nextLabel: 'Xác nhận đơn',
  },
  confirmed: {
    label: 'Đã xác nhận',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
    dotClass: 'bg-sky-500',
    nextStatus: 'shipping',
    nextLabel: 'Bàn giao giao hàng',
  },
  shipping: {
    label: 'Đang giao',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    dotClass: 'bg-indigo-500',
    nextStatus: 'completed',
    nextLabel: 'Hoàn thành đơn',
  },
  completed: {
    label: 'Hoàn thành',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dotClass: 'bg-emerald-500',
    nextStatus: null,
    nextLabel: '',
  },
  cancelled: {
    label: 'Đã hủy',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
    dotClass: 'bg-rose-500',
    nextStatus: null,
    nextLabel: '',
  },
}

export const PAYMENT_METHOD_LABELS = {
  cod: 'COD',
  bank: 'Chuyển khoản',
}

export function getOrderPaymentDisplay(order) {
  if (!order) {
    return {
      label: '',
      textClass: 'text-slate-400',
      badgeClass: 'border-slate-200 bg-slate-100 text-slate-500',
      dotClass: 'bg-slate-400',
    }
  }
  if (order.status === 'cancelled') {
    if (order.paymentStatus === 'paid') {
      return {
        label: 'Đã thanh toán (Cần hoàn tiền)',
        textClass: 'text-amber-600',
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
        dotClass: 'bg-amber-500',
      }
    }
    return {
      label: 'Không thu',
      textClass: 'text-slate-500',
      badgeClass: 'border-slate-200 bg-slate-100 text-slate-500',
      dotClass: 'bg-slate-400',
    }
  }
  return order.paymentStatus === 'paid'
    ? {
        label: 'Đã thanh toán',
        textClass: 'text-emerald-600',
        badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        dotClass: 'bg-emerald-500',
      }
    : {
        label: 'Chưa thu',
        textClass: 'text-amber-600',
        badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
        dotClass: 'bg-amber-500',
      }
}

// State dùng chung cho badge số đơn chờ xác nhận ở AdminLayout sidebar
export const sharedPendingOrdersCount = ref(0)

export function useAdminOrders() {
  const orders = ref([])
  const loading = ref(false)
  const error = ref('')
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  })
  const dashboardSummary = ref({
    completedRevenue: 0,
    totalDiscount: 0,
    pendingCount: 0,
    confirmedCount: 0,
    shippingCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    recentOrders: [],
  })

  async function fetchOrders(params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminOrderApi.list(params)
    loading.value = false

    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }

    orders.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) {
      pagination.value = res.data.pagination
    }
    return { data: orders.value, pagination: pagination.value, error: null }
  }

  async function fetchSummary() {
    const res = await adminOrderApi.summary()
    if (res.error) return { data: null, error: res.error }
    if (res.data?.data) {
      dashboardSummary.value = res.data.data
      sharedPendingOrdersCount.value = Number(res.data.data.pendingCount) || 0
    }
    return { data: dashboardSummary.value, error: null }
  }

  async function fetchRevenue(range = '7d') {
    const res = await adminOrderApi.revenue(range)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data || null, error: null }
  }

  async function fetchOrderDetail(id) {
    const res = await adminOrderApi.detail(id)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data || null, error: null }
  }

  async function updateOrderStatus(orderId, nextStatus, note = '') {
    const res = await adminOrderApi.updateStatus(orderId, { status: nextStatus, note })
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function toggleOrderPayment(orderId, paymentStatus) {
    const res = await adminOrderApi.togglePayment(orderId, paymentStatus)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function restoreOrderStock(orderId) {
    const res = await adminOrderApi.restoreStock(orderId)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  return {
    orders,
    pagination,
    loading,
    error,
    dashboardSummary,
    fetchOrders,
    fetchSummary,
    fetchRevenue,
    fetchOrderDetail,
    updateOrderStatus,
    toggleOrderPayment,
    restoreOrderStock,
  }
}
