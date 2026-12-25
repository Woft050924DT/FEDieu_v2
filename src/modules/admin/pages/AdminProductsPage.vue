<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BasePagination from '../../../components/common/BasePagination.vue'
import ConfirmModal from '../../../components/common/ConfirmModal.vue'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import ProductFilterBar from '../components/products/ProductFilterBar.vue'
import ProductFormModal from '../components/products/ProductFormModal.vue'
import ProductListTable from '../components/products/ProductListTable.vue'
import ProductQuickStockModal from '../components/products/ProductQuickStockModal.vue'
import { useAdminCategories } from '../composables/useAdminCategories.js'
import { useAdminProducts } from '../composables/useAdminProducts.js'

const route = useRoute()
const router = useRouter()

const { categories, flatCategories, fetchCategories } = useAdminCategories()

const {
  products,
  pagination,
  loading,
  error: loadError,
  fetchProducts,
  toggleProductStatus,
  updateProductStockQuick,
  deleteProduct,
} = useAdminProducts()

const page = ref(1)
const limit = ref(10)

const initialStock =
  typeof route.query.stock === 'string' && ['all', 'low', 'out'].includes(route.query.stock)
    ? route.query.stock
    : 'all'

const initialCategoryId =
  typeof route.query.categoryId === 'string' ? route.query.categoryId : ''

const draftFilters = reactive({
  search: '',
  categoryId: initialCategoryId,
  status: 'all',
  stock: initialStock,
})

const appliedFilters = reactive({
  search: '',
  categoryId: initialCategoryId,
  status: 'all',
  stock: initialStock,
})

const feedback = ref(null)
const deleteTarget = ref(null)
const deleting = ref(false)
const togglingId = ref(null)
const stockModalProduct = ref(null)
const stockModalError = ref('')
const stockSaving = ref(false)
const productModal = reactive({
  open: false,
  productId: null,
})

function openCreateProductModal() {
  productModal.productId = null
  productModal.open = true
}

function openEditProductModal(productOrId) {
  productModal.productId = typeof productOrId === 'string' ? productOrId : productOrId.id
  productModal.open = true
}

function closeProductModal() {
  productModal.open = false
  productModal.productId = null
  if (route.query.edit) {
    const nextQuery = { ...route.query }
    delete nextQuery.edit
    router.replace({ name: 'admin-products', query: nextQuery })
  }
}

async function handleProductSaved({ mode, data, message }) {
  closeProductModal()
  await loadProducts()
  feedback.value = {
    type: 'success',
    text:
      message ||
      (mode === 'create'
        ? `Đã thêm sản phẩm "${data?.name || ''}".`
        : `Đã cập nhật sản phẩm "${data?.name || ''}".`),
  }
}

async function loadProducts() {
  const { error } = await fetchProducts({
    search: appliedFilters.search,
    categoryId: appliedFilters.categoryId,
    status: appliedFilters.status,
    stock: appliedFilters.stock,
    page: page.value,
    limit: limit.value,
  })
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  page.value = pagination.value.page
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadProducts()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadProducts()
}

onMounted(async () => {
  await fetchCategories()
  await loadProducts()
  if (typeof route.query.edit === 'string' && route.query.edit) {
    openEditProductModal(route.query.edit)
  }
})

watch(
  () => route.query.edit,
  (editId) => {
    if (typeof editId === 'string' && editId) {
      openEditProductModal(editId)
    }
  },
)

watch(
  () => route.query.stock,
  async (val) => {
    if (typeof val === 'string' && ['all', 'low', 'out'].includes(val)) {
      draftFilters.stock = val
      appliedFilters.stock = val
      page.value = 1
      await loadProducts()
    }
  },
)

watch(
  () => route.query.categoryId,
  async (val) => {
    const next = typeof val === 'string' ? val : ''
    draftFilters.categoryId = next
    appliedFilters.categoryId = next
    page.value = 1
    await loadProducts()
  },
)

const hasActiveFilter = computed(
  () =>
    Boolean(appliedFilters.search.trim()) ||
    Boolean(appliedFilters.categoryId) ||
    appliedFilters.status !== 'all' ||
    appliedFilters.stock !== 'all',
)

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.categoryId = draftFilters.categoryId
  appliedFilters.status = draftFilters.status
  appliedFilters.stock = draftFilters.stock
  page.value = 1
  await loadProducts()
}

async function handleToggleStatus(product) {
  if (togglingId.value) return
  togglingId.value = product.id
  const { error, message } = await toggleProductStatus(product.id)
  togglingId.value = null
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await loadProducts()
  feedback.value = {
    type: 'success',
    text:
      message ||
      (product.status === 'hidden'
        ? `Đã bật bán "${product.name}".`
        : `Đã ẩn sản phẩm "${product.name}" khỏi trang bán hàng.`),
  }
}

function openQuickStock(product) {
  stockModalProduct.value = product
  stockModalError.value = ''
}

async function submitQuickStock(payload) {
  if (!stockModalProduct.value || stockSaving.value) return
  stockModalError.value = ''
  stockSaving.value = true
  const target = stockModalProduct.value
  const hasVariants = Boolean(target.variants?.length)
  const { error, message } = await updateProductStockQuick(target.id, payload, hasVariants)
  stockSaving.value = false
  if (error) {
    stockModalError.value = error
    return
  }
  stockModalProduct.value = null
  await loadProducts()
  feedback.value = {
    type: 'success',
    text: message || `Đã cập nhật tồn kho cho "${target.name}".`,
  }
}

function requestDelete(product) {
  feedback.value = null
  if (product.hasOrders) {
    feedback.value = {
      type: 'error',
      text: `Không thể xóa "${product.name}" vì đã phát sinh đơn hàng. Vui lòng chuyển sang trạng thái Ẩn để giữ lịch sử đơn.`,
    }
    return
  }
  deleteTarget.value = product
}

async function confirmDelete() {
  if (!deleteTarget.value || deleting.value) return
  deleting.value = true
  const name = deleteTarget.value.name
  const { error, message } = await deleteProduct(deleteTarget.value.id)
  deleting.value = false
  deleteTarget.value = null
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await loadProducts()
  feedback.value = {
    type: 'success',
    text: message || `Đã xóa sản phẩm "${name}".`,
  }
}

async function resetFilters() {
  draftFilters.search = ''
  draftFilters.categoryId = ''
  draftFilters.status = 'all'
  draftFilters.stock = 'all'
  await applyFilters()
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-end gap-3">
      <button
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 text-[13px] font-medium text-white transition hover:bg-orange-700"
        @click="openCreateProductModal"
      >
        <span aria-hidden="true">+</span>
        Thêm sản phẩm
      </button>
    </div>

    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <ProductFilterBar
        v-model:search="draftFilters.search"
        v-model:category-id="draftFilters.categoryId"
        v-model:status="draftFilters.status"
        v-model:stock="draftFilters.stock"
        :categories="flatCategories"
        :has-active-filter="hasActiveFilter"
        :result-count="pagination.total"
        @search-submit="applyFilters"
        @reset="resetFilters"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải danh sách sản phẩm...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <ProductListTable
          :products="products"
          :categories="categories"
          @quick-stock="openQuickStock"
          @toggle-status="handleToggleStatus"
          @edit="openEditProductModal"
          @delete="requestDelete"
        />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          unit-label="sản phẩm"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>

    <ProductFormModal
      :open="productModal.open"
      :product-id="productModal.productId"
      :categories="flatCategories"
      @close="closeProductModal"
      @saved="handleProductSaved"
    />

    <ProductQuickStockModal
      :open="Boolean(stockModalProduct)"
      :product="stockModalProduct"
      :error="stockModalError"
      :submitting="stockSaving"
      @close="stockModalProduct = null"
      @submit="submitQuickStock"
    />

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Xác nhận xóa sản phẩm"
      :message="
        deleteTarget
          ? `Bạn có chắc muốn xóa &quot;${deleteTarget.name}&quot;? Thao tác này sẽ xóa vĩnh viễn sản phẩm.`
          : ''
      "
      confirm-text="Xóa sản phẩm"
      variant="danger"
      :loading="deleting"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
