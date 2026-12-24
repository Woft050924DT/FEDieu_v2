<script setup>
import { computed, ref, watch } from 'vue'
import CategoryTreeSelect from '../../../../components/common/CategoryTreeSelect.vue'
import { buildCategoryDescendantsMap } from '../../../../helpers/categoryTree.js'
import { validateProductForPromotion } from '../../../../helpers/promotionPricing.js'
import { getProductPriceSummary } from '../../../../stores/catalogStore.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  products: { type: Array, required: true },
  categories: { type: Array, default: () => [] },
  selectedIds: { type: Array, default: () => [] },
  promotionDraft: { type: Object, required: true },
  otherPromotions: { type: Array, default: () => [] },
})

const emit = defineEmits(['close', 'confirm'])

const search = ref('')
const categoryId = ref('')
const draftSelected = ref(new Set())

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      draftSelected.value = new Set(props.selectedIds)
      search.value = ''
      categoryId.value = ''
    }
  },
)

const categoryDescendantsMap = computed(() => buildCategoryDescendantsMap(props.categories))
const categoryNameMap = computed(() => new Map(props.categories.map((cat) => [cat.id, cat.name])))

const productRows = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  const allowedCats = categoryId.value
    ? categoryDescendantsMap.value.get(categoryId.value) || new Set([categoryId.value])
    : null

  return props.products
    .filter((product) => {
      if (allowedCats && !allowedCats.has(product.categoryId)) return false
      if (keyword && !product.name.toLowerCase().includes(keyword)) return false
      return true
    })
    .map((product) => {
      const check = validateProductForPromotion(
        product,
        props.promotionDraft,
        props.otherPromotions,
      )
      const priceSummary = getProductPriceSummary(product)
      return {
        product,
        categoryName: categoryNameMap.value.get(product.categoryId) || 'Chưa phân loại',
        check,
        priceSummary,
      }
    })
})

const validFilteredRows = computed(() => productRows.value.filter((row) => row.check.valid))

const allValidChecked = computed(
  () =>
    validFilteredRows.value.length > 0 &&
    validFilteredRows.value.every((row) => draftSelected.value.has(row.product.id)),
)

function toggleRow(row) {
  const id = row.product.id
  const isSelected = draftSelected.value.has(id)
  if (!isSelected && !row.check.valid) return

  const next = new Set(draftSelected.value)
  if (isSelected) next.delete(id)
  else next.add(id)
  draftSelected.value = next
}

function toggleSelectAllFiltered() {
  const next = new Set(draftSelected.value)
  if (allValidChecked.value) {
    for (const row of validFilteredRows.value) {
      next.delete(row.product.id)
    }
  } else {
    for (const row of validFilteredRows.value) {
      next.add(row.product.id)
    }
  }
  draftSelected.value = next
}

function handleConfirm() {
  emit('confirm', [...draftSelected.value])
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-[60] flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Chọn sản phẩm áp dụng giảm giá"
  >
    <div
      class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
      @click="$emit('close')"
    ></div>

    <div class="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div>
          <h3 class="text-base font-semibold text-slate-900">Chọn sản phẩm áp dụng</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            Tick chọn một hoặc nhiều sản phẩm hợp lệ để gán vào chương trình giảm giá này.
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

      <div class="border-b border-slate-100 bg-slate-50/70 px-6 py-3.5">
        <div class="grid gap-2.5 sm:grid-cols-2">
          <div class="relative">
            <svg
              class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8" />
              <path
                d="m16.5 16.5 4 4"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>
            <input
              v-model="search"
              type="search"
              placeholder="Tìm tên sản phẩm..."
              class="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-800 outline-none focus:border-slate-400"
            />
          </div>

          <CategoryTreeSelect
            v-model="categoryId"
            :categories="categories"
            empty-label="Tất cả danh mục"
          />
        </div>

        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <label class="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700">
            <input
              type="checkbox"
              :checked="allValidChecked"
              :disabled="!validFilteredRows.length"
              class="size-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
              @change="toggleSelectAllFiltered"
            />
            Chọn tất cả theo bộ lọc ({{ validFilteredRows.length }} SP hợp lệ)
          </label>
          <span class="text-slate-500">
            Đang chọn: <strong class="text-slate-900">{{ draftSelected.size }}</strong> sản phẩm
          </span>
        </div>
      </div>

      <div class="flex-1 divide-y divide-slate-100 overflow-y-auto px-6">
        <label
          v-for="row in productRows"
          :key="row.product.id"
          class="flex items-center gap-3.5 py-3 transition"
          :class="
            !row.check.valid && !draftSelected.has(row.product.id)
              ? 'cursor-not-allowed opacity-60'
              : 'cursor-pointer hover:bg-slate-50/70'
          "
        >
          <input
            type="checkbox"
            :checked="draftSelected.has(row.product.id)"
            :disabled="!row.check.valid && !draftSelected.has(row.product.id)"
            class="size-4 shrink-0 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
            @change="toggleRow(row)"
          />

          <div class="size-11 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-orange-50">
            <img
              v-if="row.product.images?.[0]?.src"
              :src="row.product.images[0].src"
              :alt="row.product.name"
              class="size-full object-cover"
            />
            <span v-else class="grid size-full place-items-center text-xs font-bold text-orange-400">
              SP
            </span>
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <p class="truncate text-sm font-medium text-slate-900">{{ row.product.name }}</p>
              <span
                v-if="row.product.status === 'hidden'"
                class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500"
              >
                Đang ẩn
              </span>
            </div>
            <p class="mt-0.5 text-xs text-slate-400">
              {{ row.categoryName }}
              <span v-if="row.product.variants?.length">
                · {{ row.product.variants.length }} phân loại
              </span>
            </p>
            <p v-if="!row.check.valid" class="mt-1 text-[11px] font-medium text-rose-600">
              {{ row.check.reason }}
            </p>
          </div>

          <div class="shrink-0 text-right text-xs">
            <p
              class="font-semibold"
              :class="row.priceSummary.isContact ? 'text-orange-600' : 'text-slate-800'"
            >
              {{ row.priceSummary.label }}
            </p>
          </div>
        </label>

        <div v-if="!productRows.length" class="py-12 text-center text-sm text-slate-400">
          Không tìm thấy sản phẩm nào khớp với bộ lọc.
        </div>
      </div>

      <footer class="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-3.5">
        <button
          type="button"
          class="text-xs font-medium text-slate-500 hover:text-rose-600"
          :disabled="!draftSelected.size"
          @click="draftSelected = new Set()"
        >
          Bỏ chọn tất cả
        </button>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            @click="$emit('close')"
          >
            Hủy
          </button>
          <button
            type="button"
            class="h-9 rounded-lg bg-orange-600 px-4 text-xs font-medium text-white transition hover:bg-orange-700"
            @click="handleConfirm"
          >
            Áp dụng ({{ draftSelected.size }} SP)
          </button>
        </div>
      </footer>
    </div>
  </div>
</template>
