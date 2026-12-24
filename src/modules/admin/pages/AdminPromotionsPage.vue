<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BasePagination from '../../../components/common/BasePagination.vue'
import ConfirmModal from '../../../components/common/ConfirmModal.vue'
import AdminFeedbackBanner from '../components/AdminFeedbackBanner.vue'
import PromotionFilterBar from '../components/promotions/PromotionFilterBar.vue'
import PromotionFormModal from '../components/promotions/PromotionFormModal.vue'
import PromotionListTable from '../components/promotions/PromotionListTable.vue'
import { useAdminPromotions } from '../composables/useAdminPromotions.js'

const route = useRoute()
const router = useRouter()

const {
  promotions,
  pagination,
  loading,
  error: loadError,
  isPreviewMode,
  fetchPromotions,
  togglePromotion,
  deletePromotion,
} = useAdminPromotions()

const page = ref(1)
const limit = ref(10)

const draftFilters = reactive({
  search: '',
  status: 'all',
  type: 'all',
})

const appliedFilters = reactive({
  search: '',
  status: 'all',
  type: 'all',
})

const feedback = ref(null)
const deleteTarget = ref(null)
const promotionModal = reactive({
  open: false,
  promotionId: null,
})

function openCreatePromotionModal() {
  promotionModal.promotionId = null
  promotionModal.open = true
}

function openEditPromotionModal(promo) {
  promotionModal.promotionId = typeof promo === 'string' ? promo : promo.id
  promotionModal.open = true
}

function closePromotionModal() {
  promotionModal.open = false
  promotionModal.promotionId = null
  if (route.query.edit) {
    router.replace({ name: 'admin-promotions' })
  }
}

async function handlePromotionSaved({ mode, data, message }) {
  closePromotionModal()
  await loadPromotions()
  feedback.value = {
    type: 'success',
    text:
      message ||
      (mode === 'create'
        ? `Đã tạo chương trình "${data?.name || ''}".`
        : `Đã cập nhật chương trình "${data?.name || ''}".`),
  }
}

const hasActiveFilter = computed(
  () =>
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.status !== 'all' ||
    appliedFilters.type !== 'all',
)

async function loadPromotions() {
  const { error } = await fetchPromotions({
    search: appliedFilters.search,
    status: appliedFilters.status,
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

onMounted(async () => {
  await loadPromotions()
  if (typeof route.query.edit === 'string' && route.query.edit) {
    openEditPromotionModal(route.query.edit)
  }
})

watch(
  () => route.query.edit,
  (editId) => {
    if (typeof editId === 'string' && editId) {
      openEditPromotionModal(editId)
    }
  },
)

async function applyFilters() {
  appliedFilters.search = draftFilters.search
  appliedFilters.status = draftFilters.status
  appliedFilters.type = draftFilters.type
  page.value = 1
  await loadPromotions()
}

async function resetFilters() {
  draftFilters.search = ''
  draftFilters.status = 'all'
  draftFilters.type = 'all'
  await applyFilters()
}

async function handlePageChange(nextPage) {
  page.value = nextPage
  await loadPromotions()
}

async function handleLimitChange(nextLimit) {
  limit.value = nextLimit
  page.value = 1
  await loadPromotions()
}

async function handleToggle(promo) {
  feedback.value = null
  const { error, message } = await togglePromotion(promo.id)
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await loadPromotions()
  feedback.value = {
    type: 'success',
    text: message || 'Đã cập nhật trạng thái chương trình.',
  }
}

function requestDelete(promo) {
  feedback.value = null
  if ((promo.stats?.orderCount || 0) > 0) {
    feedback.value = {
      type: 'error',
      text: `Không thể xóa "${promo.name}" vì đã phát sinh ${promo.stats.orderCount} đơn hàng. Vui lòng tắt chương trình thay vì xóa.`,
    }
    return
  }
  deleteTarget.value = promo
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  const name = deleteTarget.value.name
  const { error, message } = await deletePromotion(deleteTarget.value.id)
  deleteTarget.value = null
  if (error) {
    feedback.value = { type: 'error', text: error }
    return
  }
  await loadPromotions()
  feedback.value = {
    type: 'success',
    text: message || `Đã xóa chương trình "${name}".`,
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-end gap-3">
      <button
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 text-[13px] font-medium text-white transition hover:bg-orange-700"
        @click="openCreatePromotionModal"
      >
        <span aria-hidden="true">+</span>
        Tạo chương trình
      </button>
    </div>

    <div
      v-if="isPreviewMode"
      class="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800"
    >
      Đang hiển thị dữ liệu xem trước giao diện quản trị (lưu cục bộ do Backend chưa có API khuyến mãi; chưa áp giá lên trang bán hàng).
    </div>

    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <PromotionFilterBar
        v-model:search="draftFilters.search"
        v-model:status="draftFilters.status"
        v-model:type="draftFilters.type"
        :has-active-filter="hasActiveFilter"
        @search-submit="applyFilters"
        @reset="resetFilters"
      />
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div v-if="loading" class="px-5 py-12 text-center text-sm text-slate-400">
        Đang tải danh sách chương trình giảm giá...
      </div>
      <div v-else-if="loadError" class="px-5 py-12 text-center text-sm text-rose-600">
        {{ loadError }}
      </div>
      <template v-else>
        <PromotionListTable
          :promotions="promotions"
          @edit="openEditPromotionModal"
          @toggle="handleToggle"
          @delete="requestDelete"
        />
        <BasePagination
          v-if="pagination.total > 0"
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          unit-label="chương trình"
          @update:page="handlePageChange"
          @update:limit="handleLimitChange"
        />
      </template>
    </section>

    <PromotionFormModal
      :open="promotionModal.open"
      :promotion-id="promotionModal.promotionId"
      @close="closePromotionModal"
      @saved="handlePromotionSaved"
    />

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Xác nhận xóa chương trình"
      :message="
        deleteTarget
          ? `Bạn có chắc muốn xóa chương trình &quot;${deleteTarget.name}&quot;? Thao tác này không thể hoàn tác.`
          : ''
      "
      confirm-text="Xóa chương trình"
      variant="danger"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
