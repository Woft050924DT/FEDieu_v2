<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import BasePagination from '../../../components/common/BasePagination.vue'
import CustomerFilterBar from '../components/customers/CustomerFilterBar.vue'
import CustomerListTable from '../components/customers/CustomerListTable.vue'
import CustomerOrdersModal from '../components/customers/CustomerOrdersModal.vue'
import { useAdminCustomers } from '../composables/useAdminCustomers.js'

const {
  customers,
  customerOrders,
  pagination,
  loading,
  ordersLoading,
  error: loadError,
  fetchCustomers,
  fetchCustomerOrders,
} = useAdminCustomers()

const draftFilters = reactive({
  search: '',
  sortBy: 'lastOrderAt',
})

const appliedFilters = reactive({
  search: '',
  sortBy: 'lastOrderAt',
})

const page = ref(1)
const limit = ref(10)
const selectedCustomer = ref(null)
const ordersError = ref('')

const hasActiveFilter = computed(() => Boolean(appliedFilters.search.trim()))

async function openCustomerOrders(customer) {
  selectedCustomer.value = customer
  ordersError.value = ''
  customerOrders.value = []
  const res = await fetchCustomerOrders(customer.phone)
  if (res.error) ordersError.value = res.error
}

async function loadCustomers() {
  await fetchCustomers({
    search: appliedFilters.search,
    sortBy: appliedFilters.sortBy,
    page: page.value,
    limit: limit.value,
  })
  page.value = pagination.value.page
}

onMounted(loadCustomers)

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.sortBy = draftFilters.sortBy
  page.value = 1
  await loadCustomers()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadCustomers()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadCustomers()
}
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-xl border border-slate-200 bg-white">
      <CustomerFilterBar
        v-model:search="draftFilters.search"
        v-model:sort-by="draftFilters.sortBy"
        :has-active-filter="hasActiveFilter"
        :result-count="pagination.total"
        @search-submit="applyFilters"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải danh sách khách hàng...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <CustomerListTable
          :customers="customers"
          @view-orders="openCustomerOrders"
        />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          unit-label="khách hàng"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>

    <CustomerOrdersModal
      :open="Boolean(selectedCustomer)"
      :customer="selectedCustomer"
      :orders="customerOrders"
      :loading="ordersLoading"
      :error="ordersError"
      @close="selectedCustomer = null"
    />
  </div>
</template>
