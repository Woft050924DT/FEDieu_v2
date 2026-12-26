<script setup>
import { ref, watch } from 'vue'
import BasePagination from '../../../../components/common/BasePagination.vue'
import ConfirmModal from '../../../../components/common/ConfirmModal.vue'
import { useAdminStockMovements } from '../../composables/useAdminStockMovements.js'
import { useProductForm } from '../../composables/useProductForm.js'
import StockMovementTable from '../stock/StockMovementTable.vue'
import ProductBasicInfoCard from './ProductBasicInfoCard.vue'
import ProductImageUploader from './ProductImageUploader.vue'
import ProductSideSettingsCards from './ProductSideSettingsCards.vue'
import ProductVariantEditor from './ProductVariantEditor.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  productId: { type: String, default: null },
  categories: { type: Array, default: () => [] },
})

const emit = defineEmits(['close', 'saved'])

const activeTab = ref('info')
const historyPage = ref(1)

const {
  movements: stockHistory,
  pagination: historyPagination,
  loading: historyLoading,
  error: historyError,
  fetchProductHistory,
} = useAdminStockMovements()

const {
  form,
  loading,
  submitting,
  isEditMode,
  existingProduct,
  productPromotions,
  loadError,
  errors,
  removeImagePrompt,
  initForm,
  handleToggleVariants,
  addVariantRow,
  removeVariantRow,
  addImages,
  moveImage,
  requestRemoveImage,
  performRemoveImage,
  submitForm,
} = useProductForm({
  getProductId: () => props.productId,
  getCategories: () => props.categories,
})

watch(
  () => [props.open, props.productId],
  ([isOpen]) => {
    if (isOpen) {
      activeTab.value = 'info'
      historyPage.value = 1
      initForm()
    }
  },
)

async function loadHistory(page = 1) {
  if (!props.productId) return
  historyPage.value = page
  await fetchProductHistory(props.productId, { page, limit: 10 })
}

function switchTab(tab) {
  activeTab.value = tab
  if (tab === 'history' && props.productId) {
    loadHistory(1)
  }
}

async function handleSubmit() {
  const saved = await submitForm()
  if (saved) emit('saved', saved)
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'"
  >
    <div
      class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
      @click="$emit('close')"
    ></div>

    <form
      class="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl"
      @submit.prevent="handleSubmit"
    >
      <header class="border-b border-slate-200 bg-white px-6 py-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-base font-semibold text-slate-900">
              {{ isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới' }}
            </h3>
            <p class="mt-0.5 text-xs text-slate-500">
              {{
                isEditMode
                  ? 'Cập nhật thông tin, hình ảnh, phân loại và xem lịch sử biến động kho.'
                  : 'Điền đầy đủ thông tin để đăng bán sản phẩm mới.'
              }}
            </p>
          </div>
          <button
            type="button"
            class="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Đóng"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>

        <div v-if="isEditMode" class="mt-3 flex gap-2">
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
            :class="
              activeTab === 'info'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            "
            @click="switchTab('info')"
          >
            Thông tin sản phẩm
          </button>
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-medium transition"
            :class="
              activeTab === 'history'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            "
            @click="switchTab('history')"
          >
            Lịch sử kho
          </button>
        </div>
      </header>

      <div class="flex-1 overflow-y-auto p-5 sm:p-6">
        <template v-if="activeTab === 'history' && isEditMode">
          <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div v-if="historyLoading" class="px-5 py-10 text-center text-sm text-slate-400">
              Đang tải lịch sử kho...
            </div>
            <div v-else-if="historyError" class="px-5 py-10 text-center text-sm text-rose-600">
              {{ historyError }}
            </div>
            <template v-else>
              <StockMovementTable :movements="stockHistory" hide-product-column />
              <BasePagination
                v-if="historyPagination.total > 0"
                :page="historyPagination.page"
                :limit="historyPagination.limit"
                :total="historyPagination.total"
                :total-pages="historyPagination.totalPages"
                unit-label="biến động"
                @update:page="loadHistory"
              />
            </template>
          </div>
        </template>

        <template v-else>
          <div
            v-if="loading"
            class="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400"
          >
            Đang tải thông tin sản phẩm...
          </div>

          <div
            v-else-if="loadError"
            class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700"
          >
            {{ loadError }}
          </div>

          <div v-else class="space-y-4">
            <div
              v-if="errors.form"
              class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
            >
              {{ errors.form }}
            </div>

            <div class="grid gap-5 lg:grid-cols-12">
              <div class="space-y-5 lg:col-span-8">
                <ProductBasicInfoCard :form="form" />

                <ProductImageUploader
                  :images="form.images"
                  :product-name="form.name"
                  :error="errors.images"
                  @add-images="addImages"
                  @move-image="moveImage"
                  @remove-image="requestRemoveImage"
                />

                <ProductVariantEditor
                  :has-variants="form.hasVariants"
                  :price="form.price"
                  :stock="form.stock"
                  :variants="form.variants"
                  :images="form.images"
                  :errors="errors"
                  @update:has-variants="handleToggleVariants"
                  @update:price="form.price = $event"
                  @update:stock="form.stock = $event"
                  @add-variant="addVariantRow"
                  @remove-variant="removeVariantRow"
                />
              </div>

              <div class="lg:col-span-4">
                <ProductSideSettingsCards
                  :form="form"
                  :categories="categories"
                  :is-edit-mode="isEditMode"
                  :existing-product="existingProduct"
                  :product-promotions="productPromotions"
                  @navigate-away="$emit('close')"
                />
              </div>
            </div>
          </div>
        </template>
      </div>

      <footer class="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-6 py-3.5">
        <button
          type="button"
          class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('close')"
        >
          {{ activeTab === 'history' ? 'Đóng' : 'Hủy' }}
        </button>
        <button
          v-if="activeTab === 'info'"
          type="submit"
          :disabled="loading || submitting || Boolean(loadError)"
          class="h-9 rounded-lg bg-orange-600 px-5 text-xs font-medium text-white transition hover:bg-orange-700 disabled:opacity-60"
        >
          {{ submitting ? 'Đang lưu...' : isEditMode ? 'Lưu thay đổi' : 'Lưu sản phẩm' }}
        </button>
      </footer>
    </form>

    <ConfirmModal
      :open="Boolean(removeImagePrompt)"
      title="Ảnh đang gắn với phân loại"
      :message="
        removeImagePrompt
          ? `Ảnh này đang được chọn cho: ${removeImagePrompt.affectedVariants.join(', ')}. Nếu xóa, các phân loại này sẽ chuyển về dùng ảnh bìa.`
          : ''
      "
      confirm-text="Vẫn xóa ảnh"
      cancel-text="Giữ lại"
      variant="warning"
      @cancel="removeImagePrompt = null"
      @confirm="performRemoveImage(removeImagePrompt.index)"
    />
  </div>
</template>
