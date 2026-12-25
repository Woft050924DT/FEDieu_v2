<script setup>
import { computed, ref, watch } from 'vue'
import OrderStatusTimeline from '../../../../components/common/OrderStatusTimeline.vue'
import { formatCurrency } from '../../../../stores/catalogStore.js'
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_METHOD_LABELS,
  getOrderPaymentDisplay,
} from '../../composables/useAdminOrders.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  order: { type: Object, default: null },
  error: { type: String, default: '' },
  busy: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'update-status', 'toggle-payment', 'restore-stock'])

const showCancelForm = ref(false)
const cancelReason = ref('')

watch(
  () => [props.open, props.order?.id],
  () => {
    showCancelForm.value = false
    cancelReason.value = ''
  },
)

const statusMeta = computed(() =>
  props.order ? ORDER_STATUS_CONFIG[props.order.status] : null,
)

const canCancel = computed(
  () => props.order && !['completed', 'cancelled'].includes(props.order.status),
)

const isShippingOrder = computed(() => props.order?.status === 'shipping')

const canTogglePayment = computed(
  () => props.order && !['completed', 'cancelled'].includes(props.order.status),
)

const paymentDisplay = computed(() => getOrderPaymentDisplay(props.order))

const canRestoreStock = computed(
  () => props.order && props.order.status === 'cancelled' && props.order.stockRestored === false,
)

function submitCancel() {
  if (!props.order) return
  emit('update-status', {
    orderId: props.order.id,
    nextStatus: 'cancelled',
    note: cancelReason.value.trim(),
  })
}

function advanceStatus() {
  if (!props.order || !statusMeta.value?.nextStatus) return
  emit('update-status', {
    orderId: props.order.id,
    nextStatus: statusMeta.value.nextStatus,
  })
}
</script>

<template>
  <div
    v-if="open && order"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="`Chi tiết đơn hàng #${order.code}`"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>

    <div class="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div class="flex flex-wrap items-center gap-2.5">
          <h3 class="text-lg font-semibold text-slate-900">Đơn hàng #{{ order.code }}</h3>
          <span
            class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
            :class="statusMeta?.badgeClass"
          >
            <span class="size-1.5 rounded-full" :class="statusMeta?.dotClass"></span>
            {{ statusMeta?.label }}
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

        <!-- Thông tin người nhận & thanh toán -->
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Người nhận</p>
            <p class="mt-1.5 font-semibold text-slate-900">{{ order.customerName }}</p>
            <p class="mt-0.5 text-slate-600">{{ order.phone }}</p>
            <p class="mt-1 text-xs leading-relaxed text-slate-500">{{ order.address }}</p>
            <p v-if="order.note" class="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
              Ghi chú: {{ order.note }}
            </p>
          </div>

          <div class="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Thanh toán</p>
            <div class="mt-1.5 flex items-center justify-between">
              <span class="text-slate-600">Phương thức</span>
              <span class="font-medium text-slate-900">{{ PAYMENT_METHOD_LABELS[order.paymentMethod] }}</span>
            </div>
            <div class="mt-1.5 flex items-center justify-between">
              <span class="text-slate-600">Trạng thái</span>
              <span class="font-medium" :class="paymentDisplay.textClass">
                {{ paymentDisplay.label }}
              </span>
            </div>
            <div class="mt-1.5 flex items-center justify-between">
              <span class="text-slate-600">Ngày đặt</span>
              <span class="text-xs text-slate-700">{{ order.createdAt }}</span>
            </div>
            <button
              v-if="canTogglePayment"
              type="button"
              :disabled="busy"
              class="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              @click="$emit('toggle-payment', order)"
            >
              {{ order.paymentStatus === 'paid' ? 'Đánh dấu Chưa thu' : 'Xác nhận đã thanh toán' }}
            </button>
          </div>
        </div>

        <!-- Danh sách sản phẩm -->
        <div class="overflow-hidden rounded-xl border border-slate-200">
          <div class="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold text-slate-600">
            Sản phẩm trong đơn ({{ order.items.length }})
          </div>
          <div class="divide-y divide-slate-100">
            <div
              v-for="(item, idx) in order.items"
              :key="`${item.productId}-${idx}`"
              class="flex items-center gap-3 px-4 py-3"
            >
              <div class="size-11 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-orange-50">
                <img
                  v-if="item.image"
                  :src="item.image"
                  :alt="item.productName"
                  class="size-full object-cover"
                />
                <span v-else class="grid size-full place-items-center text-xs font-bold text-orange-400">
                  SP
                </span>
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium text-slate-900">{{ item.productName }}</p>
                <p v-if="item.variantName" class="text-xs text-slate-500">
                  Phân loại: {{ item.variantName }}
                </p>
                <p v-if="item.promotionName" class="mt-0.5 text-[11px] text-orange-600">
                  CT giảm giá: {{ item.promotionName }}
                </p>
              </div>
              <div class="text-right">
                <p class="font-medium text-slate-900">{{ formatCurrency(item.price * item.quantity) }}</p>
                <p class="text-xs text-slate-400">
                  <span
                    v-if="(item.originalPrice ?? item.price) > item.price"
                    class="mr-1 line-through"
                  >
                    {{ formatCurrency(item.originalPrice) }}
                  </span>
                  {{ formatCurrency(item.price) }} × {{ item.quantity }}
                </p>
              </div>
            </div>
          </div>
          <div class="space-y-1.5 border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs">
            <div class="flex justify-between text-slate-600">
              <span>Tạm tính</span>
              <span>{{ formatCurrency(order.subtotal) }}</span>
            </div>
            <div v-if="(order.discountTotal || 0) > 0" class="flex justify-between text-emerald-700">
              <span>Đã giảm từ chương trình</span>
              <span>−{{ formatCurrency(order.discountTotal) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Phí vận chuyển</span>
              <span>{{ order.shippingFee === 0 ? 'Miễn phí' : formatCurrency(order.shippingFee) }}</span>
            </div>
            <div class="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-900">
              <span>Tổng thanh toán</span>
              <span class="text-orange-600">{{ formatCurrency(order.total) }}</span>
            </div>
          </div>
        </div>

        <!-- Khối xác nhận hoàn kho cho đơn hủy khi đang giao -->
        <div
          v-if="canRestoreStock"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4"
        >
          <div class="min-w-0 flex-1">
            <p class="font-medium text-amber-900">Đơn hủy chưa hoàn tồn kho</p>
            <p class="mt-0.5 text-xs text-amber-700">
              Đơn bị hủy khi đang giao hàng. Khi đã nhận lại hàng hoàn về kho, bấm xác nhận để cộng lại tồn kho.
            </p>
          </div>
          <button
            type="button"
            :disabled="busy"
            class="shrink-0 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            @click="$emit('restore-stock', order)"
          >
            {{ busy ? 'Đang xử lý...' : 'Xác nhận đã nhận hàng hoàn' }}
          </button>
        </div>

        <!-- Khối hủy đơn -->
        <div
          v-if="showCancelForm && canCancel"
          class="rounded-xl border border-rose-200 bg-rose-50/60 p-4"
        >
          <p class="font-medium text-rose-800">Hủy đơn hàng #{{ order.code }}</p>
          <p class="mt-0.5 text-xs text-rose-600">
            {{
              isShippingOrder
                ? 'Đơn đang giao sẽ chưa cộng tồn kho ngay. Khi nhận lại hàng hoàn về kho, bạn cần bấm "Xác nhận đã nhận hàng hoàn" để cộng kho.'
                : 'Hệ thống sẽ tự động hoàn lại số lượng tồn kho cho tất cả sản phẩm trong đơn này.'
            }}
          </p>
          <textarea
            v-model="cancelReason"
            rows="2"
            placeholder="Nhập lý do hủy đơn (bắt buộc)..."
            class="mt-2.5 w-full resize-none rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm outline-none focus:border-rose-400"
          ></textarea>
          <div class="mt-2.5 flex items-center justify-end gap-2">
            <button
              type="button"
              :disabled="busy"
              class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              @click="showCancelForm = false"
            >
              Đóng
            </button>
            <button
              type="button"
              :disabled="busy"
              class="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              @click="submitCancel"
            >
              {{
                busy
                  ? 'Đang hủy...'
                  : isShippingOrder
                    ? 'Xác nhận hủy đơn'
                    : 'Xác nhận hủy & hoàn tồn kho'
              }}
            </button>
          </div>
        </div>

        <!-- Lịch sử trạng thái -->
        <OrderStatusTimeline :history="order.statusHistory" show-actor />
      </div>

      <footer class="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-3.5">
        <div>
          <button
            v-if="canCancel && !showCancelForm"
            type="button"
            class="h-9 rounded-lg border border-rose-200 bg-white px-3.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
            @click="showCancelForm = true"
          >
            Hủy đơn hàng
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            @click="$emit('close')"
          >
            Đóng
          </button>
          <button
            v-if="statusMeta?.nextStatus"
            type="button"
            :disabled="busy"
            class="h-9 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            @click="advanceStatus"
          >
            {{ busy ? 'Đang xử lý...' : statusMeta.nextLabel }}
          </button>
        </div>
      </footer>
    </div>
  </div>
</template>
