import { computed, ref } from 'vue'
import { adminCategoryApi } from '../api/adminCategoryApi.js'

export function useAdminCategories() {
  const categories = ref([])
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

  const categoryMap = computed(() => new Map(categories.value.map((c) => [c.id, c])))

  const categoryTree = computed(() => {
    const byParent = new Map()
    for (const cat of categories.value) {
      const parentKey = cat.parentId && categoryMap.value.has(cat.parentId) ? cat.parentId : null
      if (!byParent.has(parentKey)) byParent.set(parentKey, [])
      byParent.get(parentKey).push(cat)
    }

    function build(parentId = null, depth = 0) {
      const siblings = (byParent.get(parentId) || []).slice().sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      return siblings.map((cat) => ({
        ...cat,
        depth,
        children: build(cat.id, depth + 1),
      }))
    }

    return build(null, 0)
  })

  const flatCategories = computed(() => {
    const list = []
    function walk(nodes) {
      for (const node of nodes) {
        list.push(node)
        if (node.children?.length) walk(node.children)
      }
    }
    walk(categoryTree.value)
    return list
  })

  function getDescendantCategoryIds(rootId) {
    const ids = []
    const stack = [rootId]
    const visited = new Set([rootId])
    while (stack.length) {
      const current = stack.pop()
      for (const cat of categories.value) {
        if (cat.parentId === current && !visited.has(cat.id)) {
          visited.add(cat.id)
          ids.push(cat.id)
          stack.push(cat.id)
        }
      }
    }
    return ids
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

  function isCategoryEffectivelyActive(categoryId) {
    const cat = categoryMap.value.get(categoryId)
    if (!cat) return true
    if (typeof cat.effectivelyActive === 'boolean') return cat.effectivelyActive
    let curr = cat
    const visited = new Set()
    while (curr && !visited.has(curr.id)) {
      if (!curr.isActive) return false
      visited.add(curr.id)
      curr = curr.parentId ? categoryMap.value.get(curr.parentId) : null
    }
    return true
  }

  async function fetchCategories(params = {}) {
    loading.value = true
    error.value = ''
    const res = await adminCategoryApi.list(params)
    loading.value = false

    if (res.error) {
      error.value = res.error
      return { data: null, error: res.error }
    }

    categories.value = Array.isArray(res.data?.data) ? res.data.data : []
    if (res.data?.pagination) {
      pagination.value = res.data.pagination
    } else {
      pagination.value = {
        page: 1,
        limit: categories.value.length || 10,
        total: categories.value.length,
        totalPages: 1,
        hasPrev: false,
        hasNext: false,
      }
    }
    return { data: categories.value, pagination: pagination.value, error: null }
  }

  async function createCategory(payload) {
    submitting.value = true
    const res = await adminCategoryApi.create(payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function updateCategory(id, payload) {
    submitting.value = true
    const res = await adminCategoryApi.update(id, payload)
    submitting.value = false
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function toggleCategoryActive(id, isActive) {
    const res = await adminCategoryApi.toggleStatus(id, isActive)
    if (res.error) return { data: null, error: res.error }
    return { data: res.data?.data, message: res.data?.message, error: null }
  }

  async function deleteCategory(id) {
    const res = await adminCategoryApi.remove(id)
    if (res.error) return { error: res.error }
    return { message: res.data?.message, error: null }
  }

  return {
    categories,
    categoryTree,
    flatCategories,
    pagination,
    loading,
    submitting,
    error,
    getDescendantCategoryIds,
    getCategoryPath,
    isCategoryEffectivelyActive,
    fetchCategories,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    deleteCategory,
  }
}
