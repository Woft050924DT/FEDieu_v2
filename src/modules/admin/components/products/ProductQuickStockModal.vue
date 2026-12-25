<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  product: { type: Object, default: null },
  error: { type: String, default: '' },
  submitting: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'submit'])

const state = reactive({
  stock: 0,
  variantStocks: {},
})

watch(
  () => [props.open, props.product],
  () => {
    if (!props.open || !props.product) return
    if (props.product.variants?.length) {
      const map = {}
      props.product.variants.forEach((v) => {
        map[v.id] = v.stock
      })
      state.variantStocks = map
    } else {
      state.stock = props.product.stock
      state.variantStocks = {}
    }
  },
  { immediate: true }
)

function handleSubmit() {
  if (!props.product) return
  const payload = props.product.variants?.length
    ? { ...state.variantStocks }
    : { stock: Number(state.stock) }
  emit('submit', payload)
}
</script>

<template>
  <div
    v-if="open && product"
    class="fixed inset-0 z-50 grid place-items-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Cập nhật nhanh tồn kho"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>
    <form
      class="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      @submit.prevent="handleSubmit"
    >
      <h3 class="text-lg font-semibold text-slate-900">Cập nhật nhanh tồn kho</h3>
      <p class="mt-1 text-sm text-slate-500">{{ product.name }}</p>

      <div class="mt-5 space-y-3">
        <template v-if="product.variants?.length">
          <div
            v-for="variant in product.variants"
            :key="variant.id"
            class="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
          >
            <span class="text-sm font-medium text-slate-700">{{ variant.name }}</span>
            <input
              v-model.number="state.variantStocks[variant.id]"
              type="number"
              min="0"
              step="1"
              required
              class="w-24 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-right text-sm font-medium outline-none focus:border-orange-500"
            />
          </div>
        </template>
        <div v-else>
          <label class="mb-1.5 block text-sm font-medium text-slate-700">Số lượng tồn kho *</label>
          <input
            v-model.number="state.stock"
            type="number"
            min="0"
            step="1"
            required
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
          />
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
          class="rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ submitting ? 'Đang lưu...' : 'Lưu tồn kho' }}
        </button>
      </div>
    </form>
  </div>
</template>
