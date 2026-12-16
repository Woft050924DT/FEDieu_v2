<script setup>
import { computed, reactive, ref } from 'vue'
import ConfirmModal from '../../../components/common/ConfirmModal.vue'
import { useCatalogStore } from '../../../stores/catalogStore.js'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import CategoryFilterBar from '../components/categories/CategoryFilterBar.vue'
import CategoryFormModal from '../components/categories/CategoryFormModal.vue'
import CategoryTreeTable from '../components/categories/CategoryTreeTable.vue'

const {
  categories,
  categoryTree,
  flatCategories,
  getDescendantCategoryIds,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  deleteCategory,
} = useCatalogStore()

const collapsedIds = ref(new Set())
const feedback = ref(null)
const deleteTarget = ref(null)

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
  if (modal.mode !== 'edit' || !modal.editingId) return flatCategories.value
  const blocked = new Set([modal.editingId, ...getDescendantCategoryIds(modal.editingId)])
  return flatCategories.value.filter((c) => !blocked.has(c.id))
})

function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.status = draftFilters.status
  if (hasActiveFilter.value) {
    collapsedIds.value = new Set()
  }
}

function resetFilters() {
  draftFilters.search = ''
  draftFilters.status = 'all'
  applyFilters()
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

function submitModal(payload) {
  modal.error = ''
  const result =
    modal.mode === 'create'
      ? createCategory(payload)
      : updateCategory(modal.editingId, payload)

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
  feedback.value = {
    type: 'success',
    text:
      modal.mode === 'create'
        ? `Đã thêm danh mục "${result.data.name}".`
        : `Đã cập nhật danh mục "${result.data.name}".`,
  }
}

function handleToggleActive(category) {
  const { error } = toggleCategoryActive(category.id)
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  feedback.value = {
    type: 'success',
    text: category.isActive
      ? `Đã hiển thị danh mục "${category.name}".`
      : `Đã ẩn danh mục "${category.name}" (các danh mục con và sản phẩm bên trong cũng ẩn theo).`,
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

function confirmDelete() {
  if (!deleteTarget.value) return
  const name = deleteTarget.value.name
  const { error } = deleteCategory(deleteTarget.value.id)
  deleteTarget.value = null
  feedback.value = error
    ? { type: 'error', text: error }
    : { type: 'success', text: `Đã xóa danh mục "${name}".` }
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
        :result-count="visibleRows.length"
        @search-submit="applyFilters"
        @reset="resetFilters"
        @expand-all="expandAll"
        @collapse-all="collapseAll"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <CategoryTreeTable
        :rows="visibleRows"
        :is-filtered="hasActiveFilter"
        @toggle-collapse="toggleCollapse"
        @toggle-active="handleToggleActive"
        @add-child="openCreateModal"
        @edit="openEditModal"
        @delete="requestDelete"
      />
    </section>

    <CategoryFormModal
      :open="modal.open"
      :mode="modal.mode"
      :initial-data="modal.initialData"
      :parent-options="parentOptions"
      :error="modal.error"
      @close="modal.open = false"
      @submit="submitModal"
    />

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Xác nhận xóa danh mục"
      :message="deleteTarget ? `Bạn có chắc muốn xóa danh mục &quot;${deleteTarget.name}&quot;? Thao tác này không thể hoàn tác.` : ''"
      confirm-text="Xóa danh mục"
      variant="danger"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
