import { computed, ref } from 'vue'
import { storeApi } from '../api/storeApi.js'

const categories = ref([])
const categoriesLoaded = ref(false)

export function useStoreCatalog() {
  const products = ref([])
  const loading = ref(false)
  const error = ref('')
  const pagination = ref({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  })

  const categoryMap = computed(() => new Map(categories.value.map((c) => [c.id, c])))

  const flatCategories = computed(() => {
    const byParent = new Map()
    for (const cat of categories.value) {
      const parentKey = cat.parentId && categoryMap.value.has(cat.parentId) ? cat.parentId : null
      if (!byParent.has(parentKey)) byParent.set(parentKey, [])
      byParent.get(parentKey).push(cat)
    }

    const list = []
    function walk(parentId = null, depth = 0) {
      const siblings = (byParent.get(parentId) || [])
        .slice()
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      for (const cat of siblings) {
        list.push({ ...cat, depth })
        walk(cat.id, depth + 1)
      }
    }
    walk(null, 0)
    return list
  })

  function getCategoryById(categoryId) {
    return categoryMap.value.get(categoryId) || null
  }

  function getCategoryPath(categoryId) {
    const parts = []
    const visited = new Set()
    let current = categoryMap.value.get(categoryId)
    while (current && !visited.has(current.id)) {
      visited.add(current.id)
      parts.unshift(current.name)
      current = current.parentId ? categoryMap.value.get(current.parentId) : null
    }
    return parts.join(' / ')
  }

  async function fetchCategories(force = false) {
    if (categoriesLoaded.value && !force) return { data: categories.value, error: null }
    const res = await storeApi.listCategories()
    if (res.error) return { data: null, error: res.error }
    categories.value = Array.isArray(res.data?.data) ? res.data.data : []
    categoriesLoaded.value = true
    return { data: categories.value, error: null }
  }

  async function fetchProducts(params = {}) {
    loading.value = true
    error.value = ''
    const res = await storeApi.listProducts(params)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    products.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) pagination.value = res.data.pagination
    return { data: products.value, pagination: pagination.value, error: null }
  }

  async function fetchProductDetail(slug) {
    loading.value = true
    error.value = ''
    const res = await storeApi.getProductDetail(slug)
    loading.value = false
    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }
    return { data: res.data?.data || null, error: null }
  }

  return {
    categories,
    flatCategories,
    products,
    pagination,
    loading,
    error,
    getCategoryById,
    getCategoryPath,
    fetchCategories,
    fetchProducts,
    fetchProductDetail,
  }
}
