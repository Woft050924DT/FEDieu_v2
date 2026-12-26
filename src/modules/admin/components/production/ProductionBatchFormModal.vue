<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { formatCurrency } from '../../../../stores/catalogStore.js'
import {
  DEFAULT_PRODUCER_NAME,
  getTodayVnDateInput,
  previewWeightedAverageCost,
} from '../../constants/inventory.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  products: { type: Array, default: () => [] },
  prefill: { type: Object, default: null },
  submitting: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['close', 'submit'])

const todayStr = getTodayVnDateInput()
const localError = ref('')

let rowSeq = 0
function createEmptyRow(productId = '', variantId = '') {
  rowSeq += 1
  return {
    key: rowSeq,
    productId,
    variantId,
    quantity: 1,
    materialCost: 0,
    laborCost: 0,
    otherCost: 0,
  }
}

const form = reactive({
  producedAt: todayStr,
  producerType: 'in_house',
  producerName: DEFAULT_PRODUCER_NAME,
  note: '',
  items: [createEmptyRow()],
})

const productMap = computed(() => new Map(props.products.map((p) => [p.id, p])))

watch(
  () => [props.open, props.prefill],
  ([isOpen]) => {
    if (!isOpen) return
    localError.value = ''
    form.producedAt = getTodayVnDateInput()
    form.producerType = 'in_house'
    form.producerName = DEFAULT_PRODUCER_NAME
    form.note = ''
    if (props.prefill?.productId) {
      const prod = productMap.value.get(props.prefill.productId)
      const defaultVariantId =
        props.prefill.variantId ||
        (prod?.variants?.length ? prod.variants[0].id : '')
      form.items = [createEmptyRow(props.prefill.productId, defaultVariantId)]
    } else {
      form.items = [createEmptyRow()]
    }
  },
  { immediate: true },
)

watch(
  () => form.producerType,
  (next) => {
    if (next === 'in_house' && !form.producerName.trim()) {
      form.producerName = DEFAULT_PRODUCER_NAME
    } else if (next === 'outsourced' && form.producerName === DEFAULT_PRODUCER_NAME) {
      form.producerName = ''
    }
  },
)

function handleProductChange(row) {
  const prod = productMap.value.get(row.productId)
  row.variantId = prod?.variants?.length ? prod.variants[0].id : ''
}

function addRow() {
  form.items.push(createEmptyRow())
}

function removeRow(index) {
  if (form.items.length <= 1) return
  form.items.splice(index, 1)
}

function getRowMeta(row) {
  const product = productMap.value.get(row.productId) || null
  const variant = product?.variants?.find((v) => v.id === row.variantId) || null
  const currentStock = variant
    ? Math.max(0, Number(variant.stock) || 0)
    : Math.max(0, Number(product?.stock) || 0)
  const currentAvgCost = variant
    ? Math.max(0, Number(variant.avgCost) || 0)
    : Math.max(0, Number(product?.avgCost) || 0)

  const qty = Math.max(1, Math.floor(Number(row.quantity) || 0))
  const lineTotal =
    Math.max(0, Number(row.materialCost) || 0) +
    Math.max(0, Number(row.laborCost) || 0) +
    Math.max(0, Number(row.otherCost) || 0)
  const unitCost = Math.round(lineTotal / qty)
  const nextAvgCost = previewWeightedAverageCost(currentStock, currentAvgCost, qty, unitCost)

  return { product, variant, currentStock, currentAvgCost, lineTotal, unitCost, nextAvgCost }
}

const totalQuantity = computed(() =>
  form.items.reduce((sum, r) => sum + Math.max(0, Math.floor(Number(r.quantity) || 0)), 0),
)

const totalCost = computed(() =>
  form.items.reduce(
    (sum, r) =>
      sum +
      Math.max(0, Number(r.materialCost) || 0) +
      Math.max(0, Number(r.laborCost) || 0) +
      Math.max(0, Number(r.otherCost) || 0),
    0,
  ),
)

function handleSubmit() {
  localError.value = ''
  if (form.producerType === 'outsourced' && !form.producerName.trim()) {
    localError.value = 'Vui lòng nhập tên thợ hoặc xưởng gia công.'
    return
  }

  const seen = new Set()
  const payloadItems = []
  for (const row of form.items) {
    if (!row.productId) {
      localError.value = 'Vui lòng chọn sản phẩm cho tất cả các dòng.'
      return
    }
    const product = productMap.value.get(row.productId)
    if (product?.variants?.length && !row.variantId) {
      localError.value = `Vui lòng chọn phân loại cho "${product.name}".`
      return
    }
    const qty = Number(row.quantity)
    if (!Number.isInteger(qty) || qty < 1) {
      localError.value = 'Số lượng mỗi dòng phải là số nguyên lớn hơn hoặc bằng 1.'
      return
    }
    const key = `${row.productId}:${row.variantId || ''}`
    if (seen.has(key)) {
      localError.value = 'Không thể chọn trùng cùng một sản phẩm/phân loại trong cùng 1 lô.'
      return
    }
    seen.add(key)

    payloadItems.push({
      productId: row.productId,
      variantId: row.variantId || null,
      quantity: qty,
      materialCost: Math.max(0, Math.round(Number(row.materialCost) || 0)),
      laborCost: Math.max(0, Math.round(Number(row.laborCost) || 0)),
      otherCost: Math.max(0, Math.round(Number(row.otherCost) || 0)),
    })
  }

  emit('submit', {
    producedAt: form.producedAt ? `${form.producedAt}T12:00:00+07:00` : undefined,
    producerType: form.producerType,
    producerName: form.producerName.trim(),
    note: form.note.trim(),
    items: payloadItems,
  })
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Tạo lô sản xuất mới"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>

    <form
      class="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl"
      @submit.prevent="handleSubmit"
    >
      <header class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <div>
          <h3 class="text-base font-semibold text-slate-900">Tạo lô sản xuất &amp; nhập kho</h3>
          <p class="mt-0.5 text-xs text-slate-500">
            Ghi nhận thành phẩm hoàn thành từ xưởng, tự động cộng tồn kho và tính giá vốn bình quân.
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

      <div class="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
        <p
          v-if="localError || error"
          class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
        >
          {{ localError || error }}
        </p>

        <section class="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <h4 class="text-sm font-semibold text-slate-900">1. Thông tin mẻ hàng</h4>
          <div class="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <label class="mb-1 block text-xs text-slate-600">Ngày hoàn thành *</label>
              <input
                v-model="form.producedAt"
                type="date"
                :max="todayStr"
                required
                class="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label class="mb-1 block text-xs text-slate-600">Nguồn sản xuất *</label>
              <select
                v-model="form.producerType"
                class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-500"
              >
                <option value="in_house">Xưởng nhà tự làm</option>
                <option value="outsourced">Thuê thợ / xưởng gia công</option>
              </select>
            </div>

            <div>
              <label class="mb-1 block text-xs text-slate-600">
                Tên thợ / xưởng {{ form.producerType === 'outsourced' ? '*' : '' }}
              </label>
              <input
                v-model="form.producerName"
                type="text"
                maxlength="120"
                :required="form.producerType === 'outsourced'"
                placeholder="VD: Xưởng Trung Vân / Chú Hùng"
                class="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div class="mt-3">
            <label class="mb-1 block text-xs text-slate-600">Ghi chú mẻ hàng</label>
            <input
              v-model="form.note"
              type="text"
              maxlength="500"
              placeholder="VD: Tre già vụ đông, bọc đồng dày..."
              class="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-orange-500"
            />
          </div>
        </section>

        <section class="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-semibold text-slate-900">2. Thành phẩm &amp; chi phí cả dòng</h4>
              <p class="mt-0.5 text-xs text-slate-400">
                Nhập tổng tiền nguyên liệu, tiền công và chi phí khác của cả dòng — hệ thống tự chia ra giá vốn/chiếc.
              </p>
            </div>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-medium text-white transition hover:bg-slate-800"
              @click="addRow"
            >
              + Thêm sản phẩm
            </button>
          </div>

          <div class="mt-4 space-y-3">
            <div
              v-for="(row, idx) in form.items"
              :key="row.key"
              class="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="grid flex-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label class="mb-1 block text-xs text-slate-600">Sản phẩm *</label>
                    <select
                      v-model="row.productId"
                      required
                      class="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm outline-none focus:border-orange-500"
                      @change="handleProductChange(row)"
                    >
                      <option value="">-- Chọn sản phẩm --</option>
                      <option v-for="p in products" :key="p.id" :value="p.id">
                        {{ p.name }}
                      </option>
                    </select>
                  </div>

                  <div v-if="getRowMeta(row).product?.variants?.length">
                    <label class="mb-1 block text-xs text-slate-600">Phân loại *</label>
                    <select
                      v-model="row.variantId"
                      required
                      class="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-sm outline-none focus:border-orange-500"
                    >
                      <option
                        v-for="v in getRowMeta(row).product.variants"
                        :key="v.id"
                        :value="v.id"
                      >
                        {{ v.name }} (tồn {{ v.stock }})
                      </option>
                    </select>
                  </div>
                </div>

                <button
                  v-if="form.items.length > 1"
                  type="button"
                  class="mt-5 grid size-8 shrink-0 place-items-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                  title="Xóa dòng này"
                  aria-label="Xóa dòng này"
                  @click="removeRow(idx)"
                >
                  ✕
                </button>
              </div>

              <div class="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div>
                  <label class="mb-1 block text-xs text-slate-600">Số lượng *</label>
                  <input
                    v-model.number="row.quantity"
                    type="number"
                    min="1"
                    max="10000"
                    step="1"
                    required
                    class="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-right text-sm outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-600">Tiền nguyên liệu (đ)</label>
                  <input
                    v-model.number="row.materialCost"
                    type="number"
                    min="0"
                    step="1000"
                    class="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-right text-sm outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-600">Tiền công thợ (đ)</label>
                  <input
                    v-model.number="row.laborCost"
                    type="number"
                    min="0"
                    step="1000"
                    class="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-right text-sm outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-600">Chi phí khác (đ)</label>
                  <input
                    v-model.number="row.otherCost"
                    type="number"
                    min="0"
                    step="1000"
                    class="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-right text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div
                v-if="row.productId"
                class="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-xs text-slate-500"
              >
                <span>
                  Tồn hiện tại: {{ getRowMeta(row).currentStock }} cái · Giá vốn cũ:
                  {{ formatCurrency(getRowMeta(row).currentAvgCost) }}
                </span>
                <span class="text-slate-700">
                  Vốn lô này: {{ formatCurrency(getRowMeta(row).unitCost) }}/cái · Vốn BQ mới:
                  <span class="text-orange-600">{{ formatCurrency(getRowMeta(row).nextAvgCost) }}/cái</span>
                </span>
              </div>
              <p
                v-if="row.productId && getRowMeta(row).lineTotal === 0"
                class="mt-1.5 text-xs text-amber-700"
              >
                Lưu ý: Chi phí dòng này đang là 0đ (giá vốn lô này sẽ được ghi nhận là 0đ).
              </p>
            </div>
          </div>
        </section>
      </div>

      <footer class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-3.5">
        <div class="text-xs text-slate-600">
          Tổng nhập: <span class="text-slate-900">{{ totalQuantity }} cái</span> · Tổng chi phí:
          <span class="text-orange-600">{{ formatCurrency(totalCost) }}</span>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="submitting"
            class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            @click="$emit('close')"
          >
            Hủy
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="h-9 rounded-lg bg-orange-600 px-5 text-xs font-medium text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ submitting ? 'Đang nhập kho...' : 'Xác nhận nhập kho' }}
          </button>
        </div>
      </footer>
    </form>
  </div>
</template>
