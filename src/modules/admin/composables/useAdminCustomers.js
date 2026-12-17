import { ref } from 'vue'
import { adminCustomerApi } from '../api/adminCustomerApi.js'

export function useAdminCustomers() {
  const customers = ref([])
  const customerOrders = ref([])
  const loading = ref(false)
  const ordersLoading = ref(false)
  const error = ref('')
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  })

  async function fetchCustomers(params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminCustomerApi.list(params)
    loading.value = false

    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }

    customers.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) {
      pagination.value = res.data.pagination
    }
    return { data: customers.value, pagination: pagination.value, error: null }
  }

  async function fetchCustomerOrders(phone) {
    ordersLoading.value = true
    const res = await adminCustomerApi.orders(phone)
    ordersLoading.value = false

    if (res.error) {
      customerOrders.value = []
      return { data: [], error: res.error }
    }

    customerOrders.value = Array.isArray(res.data?.data) ? res.data.data : []
    return { data: customerOrders.value, error: null }
  }

  return {
    customers,
    customerOrders,
    pagination,
    loading,
    ordersLoading,
    error,
    fetchCustomers,
    fetchCustomerOrders,
  }
}
