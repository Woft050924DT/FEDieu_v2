import { ref } from 'vue'
import { adminProductApi } from '../api/adminProductApi.js'

export function useAdminProducts() {
  const products = ref([])
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref('')
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  })

  async function fetchProducts(params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminProductApi.list(params)
    loading.value = false

    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }

    products.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) {
      pagination.value = res.data.pagination
    } else {
      pagination.value = {
        page: 1,
        limit: products.value.length || 10,
        total: products.value.length,
        totalPages: 1,
        hasPrev: false,
        hasNext: false,
      }
    }
    return { data: products.value, pagination: pagination.value, error: null }
  }

  async function fetchProductDetail(id) {
    loading.value = true
    error.value = ''
    const res = await adminProductApi.detail(id)
    loading.value = false

    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }

    return { data: res.data?.data || null, error: null }
  }

  async function createProduct(payload) {
    submitting.value = true
    const res = await adminProductApi.create(payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function updateProduct(id, payload) {
    submitting.value = true
    const res = await adminProductApi.update(id, payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function updateProductStockQuick(id, stockPayload, hasVariants = false) {
    const body = hasVariants
      ? {
          reason: stockPayload.reason || '',
          variants: (stockPayload.variants || []).map((v) => ({
            id: v.id,
            stock: Number(v.stock),
            ...(v.avgCost !== undefined && v.avgCost !== '' ? { avgCost: Number(v.avgCost) } : {}),
          })),
        }
      : {
          stock: Number(stockPayload.stock),
          reason: stockPayload.reason || '',
          ...(stockPayload.avgCost !== undefined && stockPayload.avgCost !== ''
            ? { avgCost: Number(stockPayload.avgCost) }
            : {}),
        }

    const res = await adminProductApi.updateStock(id, body)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function toggleProductStatus(id, status) {
    const res = await adminProductApi.toggleStatus(id, status)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function deleteProduct(id) {
    const res = await adminProductApi.remove(id)
    if (res.error) return { error: res.error }
    return { message: res.data?.message, error: null }
  }

  return {
    products,
    pagination,
    loading,
    submitting,
    error,
    fetchProducts,
    fetchProductDetail,
    createProduct,
    updateProduct,
    updateProductStockQuick,
    toggleProductStatus,
    deleteProduct,
  }
}
