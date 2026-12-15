<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { formatPrice } from '../../products/data/products.js'

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  items: { type: Array, required: true },
})

const emit = defineEmits(['close', 'update-quantity', 'remove-item', 'clear-cart'])

const step = ref('cart') // 'cart' | 'checkout' | 'success'
const orderCode = ref('')
const formError = ref('')

const form = reactive({
  fullName: '',
  phone: '',
  address: '',
  note: '',
  paymentMethod: 'cod',
})

const totalAmount = computed(() =>
  props.items.reduce((sum, item) => sum + (item.unitPrice ?? item.product.price) * item.quantity, 0)
)

watch(
  () => props.isOpen,
  (open) => {
    if (open && step.value === 'success') step.value = 'cart'
  }
)

function closeDrawer() {
  if (step.value === 'success') step.value = 'cart'
  emit('close')
}

function submitOrder() {
  formError.value = ''
  if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
    formError.value = 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng.'
    return
  }

  orderCode.value = `TV${Date.now().toString().slice(-6)}`
  step.value = 'success'
  emit('clear-cart')
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Giỏ hàng">
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="closeDrawer"></div>

    <aside class="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
      <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <h2 class="text-lg font-extrabold text-slate-900">
          {{ step === 'cart' ? 'Giỏ hàng của bạn' : step === 'checkout' ? 'Thông tin đặt hàng' : 'Đặt hàng thành công' }}
        </h2>
        <button type="button" class="grid size-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Đóng giỏ hàng" @click="closeDrawer">
          ✕
        </button>
      </header>

      <div v-if="step === 'cart'" class="flex flex-1 flex-col overflow-hidden">
        <div v-if="items.length" class="flex-1 space-y-4 overflow-y-auto p-6">
          <article v-for="item in items" :key="item.key" class="flex gap-4 rounded-2xl border border-slate-100 p-3">
            <img :src="item.variantImage || item.product.images[0]?.src" :alt="item.product.name" class="size-20 shrink-0 rounded-xl bg-orange-50 object-cover" />
            <div class="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <h3 class="truncate font-bold text-slate-900">{{ item.product.name }}</h3>
                <p v-if="item.variant" class="mt-0.5 text-xs font-medium text-slate-500">Phân loại: {{ item.variant }}</p>
                <p class="mt-1 text-sm font-bold text-orange-600">{{ formatPrice(item.unitPrice ?? item.product.price) }}</p>
              </div>
              <div class="mt-2 flex items-center justify-between">
                <div class="inline-flex items-center rounded-lg border border-slate-200">
                  <button type="button" class="px-2.5 py-1 text-sm hover:text-orange-600" aria-label="Giảm" @click="emit('update-quantity', item.key, item.quantity - 1)">−</button>
                  <span class="min-w-7 text-center text-sm font-semibold">{{ item.quantity }}</span>
                  <button type="button" class="px-2.5 py-1 text-sm hover:text-orange-600" aria-label="Tăng" @click="emit('update-quantity', item.key, item.quantity + 1)">+</button>
                </div>
                <button type="button" class="text-xs font-semibold text-slate-400 hover:text-red-600" @click="emit('remove-item', item.key)">Xóa</button>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="grid flex-1 place-items-center p-8 text-center">
          <div>
            <p class="text-base font-semibold text-slate-700">Giỏ hàng đang trống</p>
            <p class="mt-1 text-sm text-slate-400">Hãy chọn một mẫu điếu ưng ý để thêm vào giỏ nhé.</p>
          </div>
        </div>

        <footer v-if="items.length" class="border-t border-slate-100 p-6">
          <div class="mb-4 flex items-center justify-between text-base">
            <span class="font-semibold text-slate-600">Tổng cộng</span>
            <span class="text-xl font-black text-orange-600">{{ formatPrice(totalAmount) }}</span>
          </div>
          <button type="button" class="w-full rounded-xl bg-orange-600 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700" @click="step = 'checkout'">
            Tiến hành đặt hàng
          </button>
        </footer>
      </div>

      <form v-else-if="step === 'checkout'" class="flex flex-1 flex-col overflow-hidden" @submit.prevent="submitOrder">
        <div class="flex-1 space-y-4 overflow-y-auto p-6">
          <button type="button" class="text-sm font-semibold text-slate-500 hover:text-orange-600" @click="step = 'cart'">← Quay lại giỏ hàng</button>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700">Họ và tên *</label>
            <input v-model="form.fullName" type="text" required placeholder="Nguyễn Văn A" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700">Số điện thoại *</label>
            <input v-model="form.phone" type="tel" required placeholder="09xx xxx xxx" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700">Địa chỉ nhận hàng *</label>
            <textarea v-model="form.address" rows="2" required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"></textarea>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700">Phương thức thanh toán</label>
            <div class="grid grid-cols-2 gap-2.5 text-sm">
              <button type="button" class="rounded-xl border px-3 py-2.5 font-semibold" :class="form.paymentMethod === 'cod' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-slate-200 text-slate-600'" @click="form.paymentMethod = 'cod'">
                Thanh toán COD
              </button>
              <button type="button" class="rounded-xl border px-3 py-2.5 font-semibold" :class="form.paymentMethod === 'bank' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-slate-200 text-slate-600'" @click="form.paymentMethod = 'bank'">
                Chuyển khoản
              </button>
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700">Ghi chú</label>
            <input v-model="form.note" type="text" placeholder="Ví dụ: Giao giờ hành chính" class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500" />
          </div>
          <p v-if="formError" class="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{{ formError }}</p>
        </div>

        <footer class="border-t border-slate-100 p-6">
          <div class="mb-3 flex items-center justify-between text-sm">
            <span class="text-slate-600">Tổng thanh toán</span>
            <span class="text-lg font-black text-orange-600">{{ formatPrice(totalAmount) }}</span>
          </div>
          <button type="submit" class="w-full rounded-xl bg-orange-600 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700">
            Xác nhận đặt hàng
          </button>
        </footer>
      </form>

      <div v-else class="grid flex-1 place-items-center p-8 text-center">
        <div class="max-w-xs">
          <span class="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-600">✓</span>
          <h3 class="mt-4 text-xl font-extrabold text-slate-900">Cảm ơn bạn đã đặt hàng!</h3>
          <p class="mt-2 text-sm text-slate-600">
            Mã đơn của bạn là <span class="font-bold text-slate-900">#{{ orderCode }}</span>. Chúng tôi sẽ gọi xác nhận qua số <span class="font-semibold">{{ form.phone }}</span> trong thời gian sớm nhất.
          </p>
          <button type="button" class="mt-6 w-full rounded-xl bg-orange-600 py-3 font-bold text-white hover:bg-orange-700" @click="closeDrawer">
            Tiếp tục mua sắm
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>
