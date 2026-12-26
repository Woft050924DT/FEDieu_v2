<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BasePagination from '../../../components/common/BasePagination.vue'
import { fetchAllPages } from '../../../helpers/pagination.js'
import { adminProductApi } from '../api/adminProductApi.js'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import ProductionBatchDetailModal from '../components/production/ProductionBatchDetailModal.vue'
import ProductionBatchFormModal from '../components/production/ProductionBatchFormModal.vue'
import ProductionBatchTable from '../components/production/ProductionBatchTable.vue'
import ProductionFilterBar from '../components/production/ProductionFilterBar.vue'
import { useAdminProduction } from '../composables/useAdminProduction.js'

const route = useRoute()
const router = useRouter()

const {
  batches,
  pagination,
  loading,
  submitting,
  error: loadError,
  fetchBatches,
  createBatch,
  cancelBatch,
} = useAdminProduction()

const allProducts = ref([])
const page = ref(1)
const limit = ref(10)
const feedback = ref(null)

const draftFilters = reactive({ search: '', status: 'all', producerType: 'all' })
const appliedFilters = reactive({ search: '', status: 'all', producerType: 'all' })

const formModalOpen = ref(false)
const formPrefill = ref(null)
const formError = ref('')

const detailBatch = ref(null)
const detailError = ref('')

const hasActiveFilter = computed(
  () =>
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.status !== 'all' ||
    appliedFilters.producerType !== 'all',
)

async function loadBatches() {
  const { error } = await fetchBatches({
    search: appliedFilters.search,
    status: appliedFilters.status,
    producerType: appliedFilters.producerType,
    page: page.value,
    limit: limit.value,
  })
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  page.value = pagination.value.page
}

async function loadAllProducts() {
  const res = await fetchAllPages(adminProductApi.list, { limit: 100 })
  if (!res.error && Array.isArray(res.data)) {
    allProducts.value = res.data
  }
}

function openCreateModal(prefill = null) {
  formError.value = ''
  formPrefill.value = prefill
  formModalOpen.value = true
}

function closeCreateModal() {
  formModalOpen.value = false
  formPrefill.value = null
  if (route.query.productId || route.query.variantId) {
    const nextQuery = { ...route.query }
    delete nextQuery.productId
    delete nextQuery.variantId
    router.replace({ name: 'admin-production', query: nextQuery })
  }
}

async function handleCreateSubmit(payload) {
  formError.value = ''
  const { error, message } = await createBatch(payload)
  if (error) {
    formError.value = error
    return
  }
  closeCreateModal()
  await Promise.all([loadBatches(), loadAllProducts()])
  feedback.value = { type: 'success', text: message || 'Đã nhập kho lô sản xuất thành công.' }
}

async function handleCancelBatch({ id, reason }) {
  detailError.value = ''
  const { data, error, message } = await cancelBatch(id, reason)
  if (error) {
    detailError.value = error
    return
  }
  detailBatch.value = data
  await Promise.all([loadBatches(), loadAllProducts()])
  feedback.value = { type: 'success', text: message || 'Đã hủy lô sản xuất.' }
}

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.status = draftFilters.status
  appliedFilters.producerType = draftFilters.producerType
  page.value = 1
  await loadBatches()
}

async function resetFilters() {
  draftFilters.search = ''
  draftFilters.status = 'all'
  draftFilters.producerType = 'all'
  await applyFilters()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadBatches()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadBatches()
}

onMounted(async () => {
  await Promise.all([loadBatches(), loadAllProducts()])
  if (typeof route.query.productId === 'string' && route.query.productId) {
    openCreateModal({
      productId: route.query.productId,
      variantId: typeof route.query.variantId === 'string' ? route.query.variantId : '',
    })
  }
})

watch(
  () => [route.query.productId, route.query.variantId],
  ([productId, variantId]) => {
    if (typeof productId === 'string' && productId) {
      openCreateModal({
        productId,
        variantId: typeof variantId === 'string' ? variantId : '',
      })
    }
  },
)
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
        Tạo lô sản xuất
      </button>
    </div>

    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <ProductionFilterBar
        v-model:search="draftFilters.search"
        v-model:status="draftFilters.status"
        v-model:producer-type="draftFilters.producerType"
        :has-active-filter="hasActiveFilter"
        @search-submit="applyFilters"
        @reset="resetFilters"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải danh sách lô sản xuất...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <ProductionBatchTable
          :batches="batches"
          @view="
            (b) => {
              detailError = ''
              detailBatch = b
            }
          "
        />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          unit-label="lô sản xuất"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>

    <ProductionBatchFormModal
      :open="formModalOpen"
      :products="allProducts"
      :prefill="formPrefill"
      :submitting="submitting"
      :error="formError"
      @close="closeCreateModal"
      @submit="handleCreateSubmit"
    />

    <ProductionBatchDetailModal
      :open="Boolean(detailBatch)"
      :batch="detailBatch"
      :busy="submitting"
      :error="detailError"
      @close="detailBatch = null"
      @cancel-batch="handleCancelBatch"
    />
  </div>
</template>
