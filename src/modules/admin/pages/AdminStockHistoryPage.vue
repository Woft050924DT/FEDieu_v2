<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import BasePagination from '../../../components/common/BasePagination.vue'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import StockMovementFilterBar from '../components/stock/StockMovementFilterBar.vue'
import StockMovementTable from '../components/stock/StockMovementTable.vue'
import { useAdminStockMovements } from '../composables/useAdminStockMovements.js'

const { movements, pagination, loading, error: loadError, fetchMovements } = useAdminStockMovements()

const page = ref(1)
const limit = ref(15)
const feedback = ref(null)

const draftFilters = reactive({ search: '', type: 'all' })
const appliedFilters = reactive({ search: '', type: 'all' })

const hasActiveFilter = computed(
  () => Boolean(appliedFilters.search.trim()) || appliedFilters.type !== 'all',
)

async function loadMovements() {
  const { error } = await fetchMovements({
    search: appliedFilters.search,
    type: appliedFilters.type,
    page: page.value,
    limit: limit.value,
  })
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  page.value = pagination.value.page
}

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.type = draftFilters.type
  page.value = 1
  await loadMovements()
}

async function resetFilters() {
  draftFilters.search = ''
  draftFilters.type = 'all'
  await applyFilters()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadMovements()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadMovements()
}

onMounted(loadMovements)
</script>

<template>
  <div class="space-y-4">
    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <StockMovementFilterBar
        v-model:search="draftFilters.search"
        v-model:type="draftFilters.type"
        :has-active-filter="hasActiveFilter"
        @search-submit="applyFilters"
        @reset="resetFilters"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải sổ lịch sử kho...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <StockMovementTable :movements="movements" />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          unit-label="biến động kho"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>
  </div>
</template>
