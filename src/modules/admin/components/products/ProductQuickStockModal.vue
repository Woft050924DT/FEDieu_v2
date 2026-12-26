<script setup>
import { computed, reactive, watch } from 'vue'
import { AUDIT_REASON_PRESETS } from '../../constants/inventory.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  product: { type: Object, default: null },
  error: { type: String, default: '' },
  submitting: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'submit'])

const state = reactive({
  stock: 0,
  avgCost: 0,
  variantRows: [],
  reason: '',
})

watch(
  () => [props.open, props.product],
  () => {
    if (!props.open || !props.product) return
    state.reason = ''
    if (props.product.variants?.length) {
      state.variantRows = props.product.variants.map((v) => ({
        id: v.id,
        name: v.name,
        beforeStock: Math.max(0, Number(v.stock) || 0),
        stock: Math.max(0, Number(v.stock) || 0),
        avgCost: Math.max(0, Number(v.avgCost) || 0),
      }))
    } else {
      state.stock = Math.max(0, Number(props.product.stock) || 0)
      state.avgCost = Math.max(0, Number(props.product.avgCost) || 0)
      state.variantRows = []
    }
  },
  { immediate: true },
)

const hasStockChange = computed(() => {
  if (!props.product) return false
  if (props.product.variants?.length) {
    return state.variantRows.some((v) => Number(v.stock) !== v.beforeStock)
  }
  return Number(state.stock) !== Math.max(0, Number(props.product.stock) || 0)
})

function handleSubmit() {
  if (!props.product) return
  if (props.product.variants?.length) {
    emit('submit', {
      reason: state.reason.trim(),
      variants: state.variantRows.map((v) => ({
        id: v.id,
        stock: Number(v.stock),
        avgCost: Number(v.avgCost),
      })),
    })
  } else {
    emit('submit', {
      stock: Number(state.stock),
      avgCost: Number(state.avgCost),
      reason: state.reason.trim(),
    })
  }
}
</script>

<template>
  <div
    v-if="open && product"
    class="fixed inset-0 z-50 grid place-items-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Điều chỉnh kiểm kê tồn kho"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>
    <form
      class="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      @submit.prevent="handleSubmit"
    >
      <h3 class="text-lg font-semibold text-slate-900">Điều chỉnh kiểm kê tồn kho</h3>
      <p class="mt-1 text-sm text-slate-500">{{ product.name }}</p>

      <div class="mt-5 space-y-3">
        <template v-if="product.variants?.length">
          <div
            v-for="row in state.variantRows"
            :key="row.id"
            class="space-y-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-medium text-slate-800">{{ row.name }}</span>
              <span
                class="text-xs"
                :class="
                  row.stock - row.beforeStock > 0
                    ? 'text-emerald-600'
                    : row.stock - row.beforeStock < 0
                      ? 'text-rose-600'
                      : 'text-slate-400'
                "
              >
                Tồn hiện tại: {{ row.beforeStock }}
                <template v-if="row.stock !== row.beforeStock">
                  ({{ row.stock - row.beforeStock > 0 ? `+${row.stock - row.beforeStock}` : row.stock - row.beforeStock }})
                </template>
              </span>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label class="mb-1 block text-[11px] text-slate-500">Tồn thực tế</label>
                <input
                  v-model.number="row.stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-right text-sm outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label class="mb-1 block text-[11px] text-slate-500">Giá vốn/cái (đ)</label>
                <input
                  v-model.number="row.avgCost"
                  type="number"
                  min="0"
                  step="1000"
                  class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-right text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>
        </template>

        <div v-else class="grid grid-cols-2 gap-3">
          <div>
            <label class="mb-1.5 block text-xs text-slate-600">
              Tồn thực tế (hiện tại: {{ product.stock }})
            </label>
            <input
              v-model.number="state.stock"
              type="number"
              min="0"
              step="1"
              required
              class="h-9 w-full rounded-xl border border-slate-200 px-3 text-right text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs text-slate-600">Giá vốn/cái (VNĐ)</label>
            <input
              v-model.number="state.avgCost"
              type="number"
              min="0"
              step="1000"
              class="h-9 w-full rounded-xl border border-slate-200 px-3 text-right text-sm outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div v-if="hasStockChange" class="space-y-2 pt-1">
          <label class="block text-xs font-medium text-slate-700">Lý do điều chỉnh kiểm kê *</label>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="preset in AUDIT_REASON_PRESETS"
              :key="preset"
              type="button"
              class="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
              @click="state.reason = preset"
            >
              {{ preset }}
            </button>
          </div>
          <textarea
            v-model="state.reason"
            rows="2"
            required
            placeholder="Nhập lý do chênh lệch tồn kho..."
            class="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-500"
          ></textarea>
        </div>

        <p v-if="error" class="rounded-xl bg-rose-50 px-3.5 py-2 text-sm text-rose-600">
          {{ error }}
        </p>
      </div>

      <div class="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          :disabled="submitting"
          class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          @click="$emit('close')"
        >
          Hủy
        </button>
        <button
          type="submit"
          :disabled="submitting"
          class="rounded-xl bg-orange-500 px-5 py-2 text-sm font-medium text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ submitting ? 'Đang lưu...' : 'Lưu điều chỉnh' }}
        </button>
      </div>
    </form>
  </div>
</template>
