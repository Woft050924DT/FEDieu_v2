<script setup>
import { watch } from 'vue'
import { usePromotionForm } from '../../composables/usePromotionForm.js'
import PromotionConfigCards from './PromotionConfigCards.vue'
import PromotionProductPickerModal from './PromotionProductPickerModal.vue'
import PromotionSelectedProductsCard from './PromotionSelectedProductsCard.vue'
import PromotionSideCards from './PromotionSideCards.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  promotionId: { type: String, default: null },
})

const emit = defineEmits(['close', 'saved'])

const {
  form,
  flatCategories,
  loading,
  submitting,
  isPreviewMode,
  isEditMode,
  loadError,
  formError,
  existingPromotion,
  allProducts,
  otherPromotions,
  pickerOpen,
  promotionDraftForCheck,
  statusPreview,
  selectedProductPreviews,
  invalidSelectedCount,
  initForm,
  applyQuickDuration,
  handlePickerConfirm,
  removeSelectedProduct,
  removeInvalidProducts,
  submitForm,
} = usePromotionForm({ getPromotionId: () => props.promotionId })

watch(
  () => [props.open, props.promotionId],
  ([isOpen]) => {
    if (isOpen) initForm()
  },
)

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
    :aria-label="isEditMode ? 'Chỉnh sửa chương trình giảm giá' : 'Tạo chương trình giảm giá'"
  >
    <div
      class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
      @click="$emit('close')"
    ></div>

    <form
      class="relative z-10 flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl"
      @submit.prevent="handleSubmit"
    >
      <header class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h3 class="text-base font-semibold text-slate-900">
            {{ isEditMode ? 'Chi tiết chương trình giảm giá' : 'Tạo chương trình giảm giá mới' }}
          </h3>
          <p class="mt-0.5 text-xs text-slate-500">
            Cấu hình mức giảm, khung giờ áp dụng và chọn nhiều sản phẩm cùng lúc.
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
      </header>

      <div class="flex-1 overflow-y-auto p-5 sm:p-6">
        <div
          v-if="loading"
          class="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400"
        >
          Đang tải thông tin chương trình giảm giá...
        </div>

        <div
          v-else-if="loadError"
          class="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700"
        >
          {{ loadError }}
        </div>

        <div v-else class="space-y-4">
          <div
            v-if="isPreviewMode"
            class="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-800"
          >
            Chế độ xem trước giao diện quản trị (lưu tạm cục bộ trên trình duyệt; không áp giá lên trang bán hàng khi Backend chưa hỗ trợ).
          </div>

          <div
            v-if="formError"
            class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
          >
            {{ formError }}
          </div>

          <div class="grid gap-5 lg:grid-cols-12">
            <div class="space-y-5 lg:col-span-8">
              <PromotionConfigCards
                :form="form"
                @quick-duration="applyQuickDuration"
              />

              <PromotionSelectedProductsCard
                :rows="selectedProductPreviews"
                :invalid-count="invalidSelectedCount"
                @open-picker="pickerOpen = true"
                @remove-product="removeSelectedProduct"
                @remove-invalid="removeInvalidProducts"
              />
            </div>

            <div class="lg:col-span-4">
              <PromotionSideCards
                :is-active="form.isActive"
                :status-preview="statusPreview"
                :is-edit-mode="isEditMode"
                :stats="existingPromotion?.stats || null"
                @update:is-active="form.isActive = $event"
              />
            </div>
          </div>
        </div>
      </div>

      <footer class="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-white px-6 py-3.5">
        <button
          type="button"
          class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('close')"
        >
          Hủy
        </button>
        <button
          type="submit"
          :disabled="loading || submitting || Boolean(loadError)"
          class="h-9 rounded-lg bg-orange-600 px-5 text-xs font-medium text-white transition hover:bg-orange-700 disabled:opacity-60"
        >
          {{ submitting ? 'Đang lưu...' : isEditMode ? 'Lưu thay đổi' : 'Tạo chương trình' }}
        </button>
      </footer>
    </form>

    <PromotionProductPickerModal
      :open="pickerOpen"
      :products="allProducts"
      :categories="flatCategories"
      :selected-ids="form.productIds"
      :promotion-draft="promotionDraftForCheck"
      :other-promotions="otherPromotions"
      @close="pickerOpen = false"
      @confirm="handlePickerConfirm"
    />
  </div>
</template>
