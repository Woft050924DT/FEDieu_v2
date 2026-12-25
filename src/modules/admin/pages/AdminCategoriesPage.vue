<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import BasePagination from '../../../components/common/BasePagination.vue'
import ConfirmModal from '../../../components/common/ConfirmModal.vue'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import CategoryFilterBar from '../components/categories/CategoryFilterBar.vue'
import CategoryFormModal from '../components/categories/CategoryFormModal.vue'
import CategoryTreeTable from '../components/categories/CategoryTreeTable.vue'
import { useAdminCategories } from '../composables/useAdminCategories.js'

const {
  categoryTree,
  flatCategories,
  pagination,
  loading,
  submitting,
  error: loadError,
  fetchCategories,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  deleteCategory,
} = useAdminCategories()

const allCategoriesState = useAdminCategories()

const page = ref(1)
const limit = ref(10)

const collapsedIds = ref(new Set())
const feedback = ref(null)
const deleteTarget = ref(null)
const deleting = ref(false)
const togglingId = ref(null)

const draftFilters = reactive({
  search: '',
  status: 'all',
})

const appliedFilters = reactive({
  search: '',
  status: 'all',
})

const modal = reactive({
  open: false,
  mode: 'create',
  editingId: null,
  initialData: {},
  error: '',
})

const hasActiveFilter = computed(
  () => Boolean(appliedFilters.search.trim()) || appliedFilters.status !== 'all'
)

function buildVisibleRows(nodes, list = [], ancestorContinues = []) {
  nodes.forEach((node, index) => {
    const isLastSibling = index === nodes.length - 1
    const hasChildren = node.children.length > 0
    const isCollapsed = collapsedIds.value.has(node.id)
    list.push({
      ...node,
      isFirstSibling: index === 0,
      isLastSibling,
      hasChildren,
      childrenCount: node.children.length,
      isCollapsed,
      ancestorContinues,
    })
    if (hasChildren && !isCollapsed) {
      const nextAncestors = node.depth === 0 ? [] : [...ancestorContinues, !isLastSibling]
      buildVisibleRows(node.children, list, nextAncestors)
    }
  })
  return list
}

const visibleRows = computed(() => {
  const allRows = buildVisibleRows(categoryTree.value)
  if (!hasActiveFilter.value) return allRows

  const q = appliedFilters.search.trim().toLowerCase()
  return allRows.filter((cat) => {
    const matchText =
      cat.name.toLowerCase().includes(q) ||
      String(cat.code || '').toLowerCase().includes(q)
    if (q && !matchText) return false
    if (appliedFilters.status === 'active' && !cat.effectivelyActive) return false
    if (appliedFilters.status === 'hidden' && cat.effectivelyActive) return false
    return true
  })
})

const parentOptions = computed(() => {
  const all = allCategoriesState.flatCategories.value
  if (modal.mode !== 'edit' || !modal.editingId) return all
  const blocked = new Set([
    modal.editingId,
    ...allCategoriesState.getDescendantCategoryIds(modal.editingId),
  ])
  return all.filter((c) => !blocked.has(c.id))
})

async function loadCategories() {
  const { error } = await fetchCategories({
    search: appliedFilters.search,
    status: appliedFilters.status,
    page: page.value,
    limit: limit.value,
  })
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  page.value = pagination.value.page
}

async function refreshAll() {
  await loadCategories()
  await allCategoriesState.fetchCategories()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadCategories()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadCategories()
}

onMounted(refreshAll)

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.status = draftFilters.status
  if (hasActiveFilter.value) {
    collapsedIds.value = new Set()
  }
  page.value = 1
  await loadCategories()
}

async function resetFilters() {
  draftFilters.search = ''
  draftFilters.status = 'all'
  await applyFilters()
}

function toggleCollapse(id) {
  const next = new Set(collapsedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  collapsedIds.value = next
}

function expandAll() {
  collapsedIds.value = new Set()
}

function collapseAll() {
  const withChildren = flatCategories.value.filter((c) => c.children.length > 0).map((c) => c.id)
  collapsedIds.value = new Set(withChildren)
}

function openCreateModal(parentId = '') {
  modal.open = true
  modal.mode = 'create'
  modal.editingId = null
  modal.initialData = { name: '', code: '', note: '', parentId: parentId || '', icon: '◈', isActive: true }
  modal.error = ''
}

function openEditModal(category) {
  modal.open = true
  modal.mode = 'edit'
  modal.editingId = category.id
  modal.initialData = {
    name: category.name,
    code: category.code || '',
    note: category.note || '',
    parentId: category.parentId || '',
    icon: category.icon || '◈',
    isActive: category.isActive,
  }
  modal.error = ''
}

async function submitModal(payload) {
  if (submitting.value) return
  modal.error = ''
  const result =
    modal.mode === 'create'
      ? await createCategory(payload)
      : await updateCategory(modal.editingId, payload)

  if (result.error) {
    modal.error = result.error
    return
  }

  if (payload.parentId && collapsedIds.value.has(payload.parentId)) {
    const next = new Set(collapsedIds.value)
    next.delete(payload.parentId)
    collapsedIds.value = next
  }

  modal.open = false
  await refreshAll()
  feedback.value = {
    type: 'success',
    text:
      result.message ||
      (modal.mode === 'create'
        ? `Đã thêm danh mục "${result.data?.name}".`
        : `Đã cập nhật danh mục "${result.data?.name}".`),
  }
}

async function handleToggleActive(category) {
  if (togglingId.value) return
  togglingId.value = category.id
  const { error, message } = await toggleCategoryActive(category.id)
  togglingId.value = null
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await refreshAll()
  feedback.value = {
    type: 'success',
    text:
      message ||
      (!category.isActive
        ? `Đã hiển thị danh mục "${category.name}".`
        : `Đã ẩn danh mục "${category.name}" (các danh mục con và sản phẩm bên trong cũng ẩn theo).`),
  }
}

function requestDelete(category) {
  feedback.value = null
  if (category.children.length > 0) {
    feedback.value = {
      type: 'error',
      text: `Không thể xóa "${category.name}" vì đang có ${category.children.length} danh mục con. Hãy chuyển/xóa danh mục con trước hoặc chọn Ẩn.`,
    }
    return
  }
  if (category.directProductCount > 0) {
    feedback.value = {
      type: 'error',
      text: `Không thể xóa "${category.name}" vì đang có ${category.directProductCount} sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước hoặc chọn Ẩn.`,
    }
    return
  }
  deleteTarget.value = category
}

async function confirmDelete() {
  if (!deleteTarget.value || deleting.value) return
  deleting.value = true
  const name = deleteTarget.value.name
  const { error, message } = await deleteCategory(deleteTarget.value.id)
  deleting.value = false
  deleteTarget.value = null
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await refreshAll()
  feedback.value = { type: 'success', text: message || `Đã xóa danh mục "${name}".` }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-end gap-3">
      <button
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 text-[13px] font-medium text-white transition hover:bg-orange-700"
        @click="openCreateModal()"
      >
        <span aria-hidden="true">+</span>
        Thêm danh mục
      </button>
    </div>

    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <CategoryFilterBar
        v-model:search="draftFilters.search"
        v-model:status="draftFilters.status"
        :has-active-filter="hasActiveFilter"
        :result-count="pagination.total"
        @search-submit="applyFilters"
        @reset="resetFilters"
        @expand-all="expandAll"
        @collapse-all="collapseAll"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải danh sách danh mục...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <CategoryTreeTable
          :rows="visibleRows"
          :is-filtered="hasActiveFilter"
          @toggle-collapse="toggleCollapse"
          @toggle-active="handleToggleActive"
          @add-child="openCreateModal"
          @edit="openEditModal"
          @delete="requestDelete"
        />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          :page-size-options="[5, 10, 20]"
          :unit-label="hasActiveFilter ? 'danh mục' : 'nhánh gốc'"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>

    <CategoryFormModal
      :open="modal.open"
      :mode="modal.mode"
      :initial-data="modal.initialData"
      :parent-options="parentOptions"
      :error="modal.error"
      :submitting="submitting"
      @close="modal.open = false"
      @submit="submitModal"
    />

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Xác nhận xóa danh mục"
      :message="deleteTarget ? `Bạn có chắc muốn xóa danh mục &quot;${deleteTarget.name}&quot;? Thao tác này không thể hoàn tác.` : ''"
      confirm-text="Xóa danh mục"
      variant="danger"
      :loading="deleting"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
