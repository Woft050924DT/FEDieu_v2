<script setup>
import { ref, watch } from 'vue'
import { formatDateTimeVN } from '../../../../helpers/dateTime.js'
import { formatCurrency } from '../../../../stores/catalogStore.js'
import {
  BATCH_STATUS_CONFIG,
  PRODUCER_TYPE_LABELS,
  formatVnDateOnly,
} from '../../constants/inventory.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  batch: { type: Object, default: null },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['close', 'cancel-batch'])

const showCancelForm = ref(false)
const cancelReason = ref('')

watch(
  () => [props.open, props.batch?._id],
  () => {
    showCancelForm.value = false
    cancelReason.value = ''
  },
)

function submitCancel() {
  if (!props.batch) return
  emit('cancel-batch', { id: props.batch._id || props.batch.id, reason: cancelReason.value.trim() })
}
</script>

<template>
  <div
    v-if="open && batch"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="`Chi tiết lô sản xuất ${batch.code}`"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>

    <div class="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div class="flex flex-wrap items-center gap-2.5">
          <h3 class="text-lg font-semibold text-slate-900">Lô sản xuất {{ batch.code }}</h3>
          <span
            class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-normal"
            :class="BATCH_STATUS_CONFIG[batch.status]?.badgeClass"
          >
            {{ BATCH_STATUS_CONFIG[batch.status]?.label || batch.status }}
          </span>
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

      <div class="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm">
        <p v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-rose-700">
          {{ error }}
        </p>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-500">Ngày hoàn thành</span>
              <span class="text-slate-900">{{ formatVnDateOnly(batch.producedAt) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Nguồn sản xuất</span>
              <span class="text-slate-900">{{ PRODUCER_TYPE_LABELS[batch.producerType] }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Thợ / Xưởng</span>
              <span class="text-slate-900">{{ batch.producerName }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Người nhập kho</span>
              <span class="text-slate-900">{{ batch.createdBy }} · {{ formatDateTimeVN(batch.createdAt) }}</span>
            </div>
          </div>

          <div class="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-500">Tổng số lượng</span>
              <span class="text-slate-900">{{ batch.totalQuantity }} cái</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Tiền nguyên liệu</span>
              <span class="text-slate-900">{{ formatCurrency(batch.totalMaterialCost || 0) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Tiền công thợ</span>
              <span class="text-slate-900">{{ formatCurrency(batch.totalLaborCost || 0) }}</span>
            </div>
            <div class="flex justify-between border-t border-slate-200 pt-1.5 text-sm text-slate-900">
              <span>Tổng chi phí lô</span>
              <span class="text-orange-600">{{ formatCurrency(batch.totalCost || 0) }}</span>
            </div>
          </div>
        </div>

        <p v-if="batch.note" class="rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
          Ghi chú: {{ batch.note }}
        </p>

        <div
          v-if="batch.status === 'cancelled'"
          class="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800"
        >
          <p>Đã hủy bởi {{ batch.cancelledBy || 'Admin' }} lúc {{ formatDateTimeVN(batch.cancelledAt) }}</p>
          <p class="mt-1">Lý do: {{ batch.cancelReason }}</p>
        </div>

        <div class="overflow-hidden rounded-xl border border-slate-200">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[600px] text-left text-xs">
              <thead class="border-b border-slate-100 bg-slate-50/70 text-slate-500">
                <tr>
                  <th class="px-4 py-2.5 font-normal">Sản phẩm</th>
                  <th class="px-3 py-2.5 text-center font-normal">SL</th>
                  <th class="px-3 py-2.5 text-right font-normal">Nguyên liệu</th>
                  <th class="px-3 py-2.5 text-right font-normal">Tiền công</th>
                  <th class="px-3 py-2.5 text-right font-normal">Khác</th>
                  <th class="px-4 py-2.5 text-right font-normal">Giá vốn/cái</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="(item, idx) in batch.items" :key="`${item.productId}-${idx}`">
                  <td class="px-4 py-2.5 font-normal text-slate-900">
                    <p>{{ item.productName }}</p>
                    <p v-if="item.variantName" class="text-[11px] text-slate-400">
                      {{ item.variantName }}
                    </p>
                  </td>
                  <td class="px-3 py-2.5 text-center font-normal text-slate-800">{{ item.quantity }}</td>
                  <td class="px-3 py-2.5 text-right font-normal text-slate-600">
                    {{ formatCurrency(item.materialCost || 0) }}
                  </td>
                  <td class="px-3 py-2.5 text-right font-normal text-slate-600">
                    {{ formatCurrency(item.laborCost || 0) }}
                  </td>
                  <td class="px-3 py-2.5 text-right font-normal text-slate-600">
                    {{ formatCurrency(item.otherCost || 0) }}
                  </td>
                  <td class="px-4 py-2.5 text-right font-normal text-orange-600">
                    {{ formatCurrency(item.unitCost || 0) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div
          v-if="showCancelForm && batch.status === 'completed'"
          class="rounded-xl border border-rose-200 bg-rose-50/60 p-4"
        >
          <p class="text-sm font-medium text-rose-800">Hủy lô sản xuất {{ batch.code }}</p>
          <p class="mt-0.5 text-xs text-rose-600">
            Hệ thống sẽ trừ lại đúng số lượng đã nhập của lô này (chỉ hủy được khi tồn kho hiện tại vẫn còn đủ).
          </p>
          <textarea
            v-model="cancelReason"
            rows="2"
            placeholder="Nhập lý do hủy lô (bắt buộc)..."
            class="mt-2.5 w-full resize-none rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm outline-none focus:border-rose-400"
          ></textarea>
          <div class="mt-2.5 flex justify-end gap-2">
            <button
              type="button"
              :disabled="busy"
              class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              @click="showCancelForm = false"
            >
              Đóng
            </button>
            <button
              type="button"
              :disabled="busy || !cancelReason.trim()"
              class="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              @click="submitCancel"
            >
              {{ busy ? 'Đang hủy lô...' : 'Xác nhận hủy lô' }}
            </button>
          </div>
        </div>
      </div>

      <footer class="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
        <div>
          <button
            v-if="batch.status === 'completed' && !showCancelForm"
            type="button"
            class="h-9 rounded-lg border border-rose-200 bg-white px-3.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
            @click="showCancelForm = true"
          >
            Hủy lô sản xuất
          </button>
        </div>
        <button
          type="button"
          class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          @click="$emit('close')"
        >
          Đóng
        </button>
      </footer>
    </div>
  </div>
</template>
