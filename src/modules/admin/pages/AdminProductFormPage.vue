<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ConfirmModal from '../../../components/common/ConfirmModal.vue'
import ProductImageUploader from '../components/products/ProductImageUploader.vue'
import ProductVariantEditor from '../components/products/ProductVariantEditor.vue'
import { useAdminCategories } from '../composables/useAdminCategories.js'
import { useAdminProducts } from '../composables/useAdminProducts.js'

const route = useRoute()
const router = useRouter()

const { flatCategories, fetchCategories } = useAdminCategories()
const { loading, submitting, fetchProductDetail, createProduct, updateProduct } = useAdminProducts()

const isEditMode = computed(() => Boolean(route.params.id))
const existingProduct = ref(null)
const notFound = ref(false)

const form = reactive({
  name: '',
  categoryId: '',
  description: '',
  material: '',
  origin: 'Điếu Cày Trung Vân',
  badge: '',
  status: 'active',
  images: [],
  hasVariants: false,
  price: 0,
  stock: 0,
  variants: [],
})

const errors = ref({})
const removeImagePrompt = ref(null)

async function initForm() {
  errors.value = {}
  notFound.value = false
  existingProduct.value = null

  if (!flatCategories.value.length) {
    await fetchCategories()
  }

  if (isEditMode.value) {
    const { data } = await fetchProductDetail(String(route.params.id))
    if (!data) {
      notFound.value = true
      return
    }
    existingProduct.value = data
    form.name = data.name
    form.categoryId = data.categoryId
    form.description = data.description || ''
    form.material = data.material || ''
    form.origin = data.origin || 'Điếu Cày Trung Vân'
    form.badge = data.badge || ''
    form.status = data.status || 'active'
    form.images = (data.images || []).map((img) => ({ ...img }))
    form.hasVariants = Boolean(data.variants?.length)
    form.price = data.price || 0
    form.stock = data.stock || 0
    form.variants = (data.variants || []).map((v) => ({ ...v }))
  } else {
    form.name = ''
    form.categoryId = flatCategories.value[0]?.id || ''
    form.description = ''
    form.material = ''
    form.origin = 'Điếu Cày Trung Vân'
    form.badge = ''
    form.status = 'active'
    form.images = []
    form.hasVariants = false
    form.price = 0
    form.stock = 10
    form.variants = []
  }
}

watch(() => route.params.id, initForm, { immediate: true })

function handleToggleVariants(enabled) {
  form.hasVariants = enabled
  if (enabled && form.variants.length === 0) {
    form.variants.push({
      id: '',
      name: '',
      imageIndex: 0,
      price: Math.max(0, Number(form.price) || 0),
      stock: Math.max(0, Number(form.stock) || 0),
    })
  }
}

function addVariantRow() {
  form.variants.push({
    id: '',
    name: '',
    imageIndex: Math.min(form.variants.length, Math.max(0, form.images.length - 1)),
    price: 0,
    stock: 0,
  })
}

function removeVariantRow(index) {
  form.variants.splice(index, 1)
}

function addImages(newImages) {
  form.images.push(...newImages)
  if (errors.value.images) delete errors.value.images
}

function moveImage(index, direction) {
  const targetIndex = direction === 'left' ? index - 1 : index + 1
  if (targetIndex < 0 || targetIndex >= form.images.length) return
  const swapped = [...form.images]
  const temp = swapped[index]
  swapped[index] = swapped[targetIndex]
  swapped[targetIndex] = temp
  form.images = swapped

  form.variants.forEach((v) => {
    if (v.imageIndex === index) v.imageIndex = targetIndex
    else if (v.imageIndex === targetIndex) v.imageIndex = index
  })
}

function requestRemoveImage(index) {
  const affected = form.hasVariants
    ? form.variants.filter((v) => v.imageIndex === index).map((v) => v.name || 'Phân loại chưa đặt tên')
    : []

  if (affected.length > 0) {
    removeImagePrompt.value = { index, affectedVariants: affected }
    return
  }
  performRemoveImage(index)
}

function performRemoveImage(index) {
  form.images.splice(index, 1)
  form.variants.forEach((v) => {
    if (v.imageIndex === index) v.imageIndex = 0
    else if (v.imageIndex > index) v.imageIndex -= 1
  })
  removeImagePrompt.value = null
}

async function handleSubmit() {
  if (submitting.value) return
  errors.value = {}
  const payload = {
    name: form.name,
    categoryId: form.categoryId,
    description: form.description,
    material: form.material,
    origin: form.origin,
    badge: form.badge,
    status: form.status,
    images: form.images,
    hasVariants: form.hasVariants,
    price: Number(form.price),
    stock: Number(form.stock),
    variants: form.variants.map((v) => ({
      ...v,
      price: Number(v.price),
      stock: Number(v.stock),
    })),
  }

  const result = isEditMode.value
    ? await updateProduct(String(route.params.id), payload)
    : await createProduct(payload)

  if (result.error) {
    errors.value = { form: result.error }
    return
  }

  router.push({ name: 'admin-products' })
}
</script>

<template>
  <div v-if="loading" class="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
    Đang tải thông tin sản phẩm...
  </div>

  <div v-else-if="isEditMode && notFound" class="rounded-xl border border-slate-200 bg-white p-8 text-center">
    <p class="text-sm font-medium text-slate-900">Không tìm thấy sản phẩm này.</p>
    <RouterLink
      to="/admin/products"
      class="mt-4 inline-flex h-9 items-center rounded-lg bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800"
    >
      ← Quay lại danh sách
    </RouterLink>
  </div>

  <form v-else class="mx-auto max-w-6xl space-y-5" @submit.prevent="handleSubmit">
    <!-- Action Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <RouterLink
        to="/admin/products"
        class="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 transition hover:text-slate-900"
      >
        <span aria-hidden="true">←</span>
        Sản phẩm
      </RouterLink>

      <div class="flex items-center gap-2">
        <RouterLink
          to="/admin/products"
          class="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Hủy
        </RouterLink>
        <button
          type="submit"
          class="inline-flex h-9 items-center rounded-lg bg-orange-600 px-4 text-[13px] font-medium text-white transition hover:bg-orange-700"
        >
          {{ isEditMode ? 'Lưu thay đổi' : 'Lưu sản phẩm' }}
        </button>
      </div>
    </div>

    <div v-if="errors.form" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
      {{ errors.form }}
    </div>

    <div class="grid gap-5 lg:grid-cols-12">
      <!-- Main Column -->
      <div class="space-y-5 lg:col-span-8">
        <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <header class="border-b border-slate-100 px-5 py-3.5">
            <h2 class="text-sm font-semibold text-slate-900">Thông tin sản phẩm</h2>
          </header>

          <div class="space-y-4 p-5">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-700">Tên sản phẩm *</label>
              <input
                v-model="form.name"
                type="text"
                placeholder="VD: Điếu tre chạm đồng Trung Vân"
                class="h-9 w-full rounded-lg border px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
                :class="errors.name ? 'border-rose-400' : 'border-slate-200'"
              />
              <p v-if="errors.name" class="mt-1 text-xs text-rose-600">{{ errors.name }}</p>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-700">Mô tả</label>
              <textarea
                v-model="form.description"
                rows="4"
                placeholder="Mô tả chất liệu, kiểu dáng, lưu ý sử dụng..."
                class="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
              ></textarea>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-xs font-medium text-slate-700">Chất liệu</label>
                <input
                  v-model="form.material"
                  type="text"
                  placeholder="VD: Tre tự nhiên và đồng"
                  class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
                />
              </div>
              <div>
                <label class="mb-1.5 block text-xs font-medium text-slate-700">Thương hiệu / Xuất xứ</label>
                <input
                  v-model="form.origin"
                  type="text"
                  placeholder="Điếu Cày Trung Vân"
                  class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
                />
              </div>
            </div>
          </div>
        </section>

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

      <!-- Side Column -->
      <div class="space-y-5 lg:col-span-4">
        <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <header class="border-b border-slate-100 px-5 py-3.5">
            <h2 class="text-sm font-semibold text-slate-900">Trạng thái</h2>
          </header>
          <div class="p-5">
            <select
              v-model="form.status"
              class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400"
            >
              <option value="active">Đang bán</option>
              <option value="hidden">Đang ẩn</option>
            </select>
          </div>
        </section>

        <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <header class="border-b border-slate-100 px-5 py-3.5">
            <h2 class="text-sm font-semibold text-slate-900">Phân loại sản phẩm</h2>
          </header>
          <div class="space-y-4 p-5">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-slate-700">Danh mục *</label>
              <select
                v-model="form.categoryId"
                class="h-9 w-full rounded-lg border bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400"
                :class="errors.categoryId ? 'border-rose-400' : 'border-slate-200'"
              >
                <option value="" disabled>Chọn danh mục...</option>
                <option v-for="cat in flatCategories" :key="cat.id" :value="cat.id">
                  {{ '— '.repeat(cat.depth) }}{{ cat.name }}{{ !cat.effectivelyActive ? ' (Ẩn)' : '' }}
                </option>
              </select>
              <p v-if="errors.categoryId" class="mt-1 text-xs text-rose-600">{{ errors.categoryId }}</p>
            </div>

            <div>
              <div class="mb-1.5 flex items-center justify-between">
                <label class="text-xs font-medium text-slate-700">Nhãn nổi bật</label>
                <span class="text-[11px] text-slate-400">{{ form.badge.length }}/30</span>
              </div>
              <input
                v-model="form.badge"
                type="text"
                maxlength="30"
                placeholder="VD: Bán chạy, Mới về..."
                class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none focus:border-slate-400"
              />
              <p v-if="errors.badge" class="mt-1 text-xs text-rose-600">{{ errors.badge }}</p>
            </div>
          </div>
        </section>
      </div>
    </div>

    <ConfirmModal
      :open="Boolean(removeImagePrompt)"
      title="Ảnh đang gắn với phân loại"
      :message="removeImagePrompt ? `Ảnh này đang được chọn cho: ${removeImagePrompt.affectedVariants.join(', ')}. Nếu xóa, các phân loại này sẽ chuyển về dùng ảnh bìa.` : ''"
      confirm-text="Vẫn xóa ảnh"
      cancel-text="Giữ lại"
      variant="warning"
      @cancel="removeImagePrompt = null"
      @confirm="performRemoveImage(removeImagePrompt.index)"
    />
  </form>
</template>
