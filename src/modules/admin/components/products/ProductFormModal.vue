<script setup>
import { watch } from 'vue'
import ConfirmModal from '../../../../components/common/ConfirmModal.vue'
import { useProductForm } from '../../composables/useProductForm.js'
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
      <header class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h3 class="text-base font-semibold text-slate-900">
            {{ isEditMode ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới' }}
          </h3>
          <p class="mt-0.5 text-xs text-slate-500">
            {{
              isEditMode
                ? 'Cập nhật thông tin, hình ảnh và phân loại sản phẩm.'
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
      </header>

      <div class="flex-1 overflow-y-auto p-5 sm:p-6">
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
