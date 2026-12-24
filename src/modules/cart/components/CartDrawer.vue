<script setup>
import { reactive, ref, watch } from "vue";
import { SHOP_CONFIG } from "../../../config/shopConfig.js";
import { formatPrice } from "../../products/data/products.js";
import { useStoreCart } from "../../store/composables/useStoreCart.js";

const {
  cartItems,
  buyNowItem,
  isBuyNowMode,
  isCartOpen,
  submittingOrder,
  subtotal,
  shippingFee,
  totalAmount,
  checkoutShippingFee,
  checkoutTotalAmount,
  clearBuyNow,
  updateQuantity,
  removeItem,
  submitOrder: submitCartOrder,
} = useStoreCart();

const step = ref("cart"); // 'cart' | 'checkout' | 'success'
const createdOrder = ref(null);
const formError = ref("");

const bankTransfer = SHOP_CONFIG.bankTransfer;
const VN_PHONE_REGEX = /^0[35789]\d{8}$/;

const form = reactive({
  fullName: "",
  phone: "",
  address: "",
  note: "",
  paymentMethod: "cod",
});

watch(isCartOpen, (open) => {
  if (open) {
    formError.value = "";
    createdOrder.value = null;
    step.value = isBuyNowMode.value ? "checkout" : "cart";
  } else {
    step.value = "cart";
    createdOrder.value = null;
    formError.value = "";
    clearBuyNow();
  }
});

function closeDrawer() {
  isCartOpen.value = false;
}

async function handleSubmitOrder() {
  if (submittingOrder.value) return;
  formError.value = "";
  if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
    formError.value =
      "Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng.";
    return;
  }

  const normalizedPhone = form.phone
    .trim()
    .replace(/[\s.-]+/g, "")
    .replace(/^\+84/, "0")
    .replace(/^84(?=\d{9}$)/, "0");
  if (!VN_PHONE_REGEX.test(normalizedPhone)) {
    formError.value =
      "Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09).";
    return;
  }

  const { data, error } = await submitCartOrder({
    ...form,
    phone: normalizedPhone,
    paymentMethod: bankTransfer.enabled ? form.paymentMethod : "cod",
  });
  if (error) {
    formError.value = error;
    return;
  }

  createdOrder.value = data;
  step.value = "success";
}
</script>

<template>
  <div
    v-if="isCartOpen"
    class="fixed inset-0 z-50 flex justify-end"
    role="dialog"
    aria-modal="true"
    aria-label="Giỏ hàng"
  >
    <div
      class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
      @click="closeDrawer"
    ></div>

    <aside
      class="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
    >
      <header
        class="flex items-center justify-between border-b border-slate-100 px-6 py-4"
      >
        <h2 class="text-lg font-extrabold text-slate-900">
          {{
            step === "cart"
              ? "Giỏ hàng của bạn"
              : step === "checkout"
                ? isBuyNowMode
                  ? "Mua ngay"
                  : "Thông tin đặt hàng"
                : "Đặt hàng thành công"
          }}
        </h2>
        <button
          type="button"
          class="grid size-9 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          aria-label="Đóng giỏ hàng"
          @click="closeDrawer"
        >
          ✕
        </button>
      </header>

      <div v-if="step === 'cart'" class="flex flex-1 flex-col overflow-hidden">
        <div
          v-if="cartItems.length"
          class="flex-1 space-y-4 overflow-y-auto p-6"
        >
          <article
            v-for="item in cartItems"
            :key="item.key"
            class="flex gap-4 rounded-2xl border border-slate-100 p-3"
          >
            <img
              :src="item.variantImage"
              :alt="item.productName"
              class="size-20 shrink-0 rounded-xl bg-orange-50 object-cover"
            />
            <div class="flex min-w-0 flex-1 flex-col justify-between">
              <div>
                <h3 class="truncate font-bold text-slate-900">
                  {{ item.productName }}
                </h3>
                <p
                  v-if="item.variant"
                  class="mt-0.5 text-xs font-medium text-slate-500"
                >
                  Phân loại: {{ item.variant }}
                </p>
                <p class="mt-1 text-sm font-bold text-orange-600">
                  {{ formatPrice(item.unitPrice) }}
                </p>
              </div>
              <div class="mt-2 flex items-center justify-between">
                <div
                  class="inline-flex items-center rounded-lg border border-slate-200"
                >
                  <button
                    type="button"
                    class="px-2.5 py-1 text-sm hover:text-orange-600"
                    aria-label="Giảm"
                    @click="updateQuantity(item.key, item.quantity - 1)"
                  >
                    −
                  </button>
                  <span class="min-w-7 text-center text-sm font-semibold">{{
                    item.quantity
                  }}</span>
                  <button
                    type="button"
                    :disabled="item.quantity >= (item.maxStock || 99)"
                    class="px-2.5 py-1 text-sm hover:text-orange-600 disabled:opacity-40"
                    aria-label="Tăng"
                    @click="updateQuantity(item.key, item.quantity + 1)"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  class="text-xs font-semibold text-slate-400 hover:text-red-600"
                  @click="removeItem(item.key)"
                >
                  Xóa
                </button>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="grid flex-1 place-items-center p-8 text-center">
          <div>
            <p class="text-base font-semibold text-slate-700">
              Giỏ hàng đang trống
            </p>
            <p class="mt-1 text-sm text-slate-400">
              Hãy chọn một mẫu điếu ưng ý để thêm vào giỏ nhé.
            </p>
          </div>
        </div>

        <footer v-if="cartItems.length" class="border-t border-slate-100 p-6">
          <div class="space-y-1.5 text-sm">
            <div class="flex justify-between text-slate-600">
              <span>Tạm tính</span>
              <span>{{ formatPrice(subtotal) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Phí vận chuyển</span>
              <span>{{
                shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)
              }}</span>
            </div>
            <div
              class="flex items-center justify-between border-t border-slate-100 pt-2 text-base"
            >
              <span class="font-semibold text-slate-700">Tổng cộng</span>
              <span class="text-xl font-black text-orange-600">{{
                formatPrice(totalAmount)
              }}</span>
            </div>
          </div>
          <p v-if="shippingFee > 0" class="mt-2 text-xs text-slate-400">
            Miễn phí vận chuyển cho đơn từ
            {{ formatPrice(SHOP_CONFIG.shipping.freeThreshold) }}.
          </p>
          <button
            type="button"
            class="mt-4 w-full rounded-xl bg-orange-600 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700"
            @click="step = 'checkout'"
          >
            Tiến hành đặt hàng
          </button>
        </footer>
      </div>

      <form
        v-else-if="step === 'checkout'"
        class="flex flex-1 flex-col overflow-hidden"
        @submit.prevent="handleSubmitOrder"
      >
        <div class="flex-1 space-y-4 overflow-y-auto p-6">
          <button
            v-if="!isBuyNowMode"
            type="button"
            class="text-sm font-semibold text-slate-500 hover:text-orange-600"
            @click="step = 'cart'"
          >
            ← Quay lại giỏ hàng
          </button>

          <div
            v-if="isBuyNowMode && buyNowItem"
            class="flex gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 p-3"
          >
            <img
              :src="buyNowItem.variantImage"
              :alt="buyNowItem.productName"
              class="size-16 shrink-0 rounded-xl bg-white object-cover"
            />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-bold text-slate-900">
                {{ buyNowItem.productName }}
              </p>
              <p v-if="buyNowItem.variant" class="text-xs text-slate-500">
                Phân loại: {{ buyNowItem.variant }}
              </p>
              <p class="mt-1 text-xs font-semibold text-orange-600">
                {{ formatPrice(buyNowItem.unitPrice) }} ×
                {{ buyNowItem.quantity }}
              </p>
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700"
              >Họ và tên *</label
            >
            <input
              v-model="form.fullName"
              type="text"
              required
              placeholder="Nguyễn Văn A"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700"
              >Số điện thoại *</label
            >
            <input
              v-model="form.phone"
              type="tel"
              required
              placeholder="0397491105"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700"
              >Địa chỉ nhận hàng *</label
            >
            <textarea
              v-model="form.address"
              rows="2"
              required
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            ></textarea>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700"
              >Phương thức thanh toán</label
            >
            <div
              class="grid gap-2.5 text-sm"
              :class="bankTransfer.enabled ? 'grid-cols-2' : 'grid-cols-1'"
            >
              <button
                type="button"
                class="rounded-xl border px-3 py-2.5 font-semibold"
                :class="
                  form.paymentMethod === 'cod'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-slate-200 text-slate-600'
                "
                @click="form.paymentMethod = 'cod'"
              >
                Thanh toán COD
              </button>
              <button
                v-if="bankTransfer.enabled"
                type="button"
                class="rounded-xl border px-3 py-2.5 font-semibold"
                :class="
                  form.paymentMethod === 'bank'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-slate-200 text-slate-600'
                "
                @click="form.paymentMethod = 'bank'"
              >
                Chuyển khoản
              </button>
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-semibold text-slate-700"
              >Ghi chú</label
            >
            <input
              v-model="form.note"
              type="text"
              placeholder="Ví dụ: Giao giờ hành chính"
              class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <p
            v-if="formError"
            class="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {{ formError }}
          </p>
        </div>

        <footer class="border-t border-slate-100 p-6">
          <div class="mb-3 space-y-1 text-sm">
            <div class="flex justify-between text-slate-500">
              <span>Phí ship</span>
              <span>{{
                checkoutShippingFee === 0
                  ? "Miễn phí"
                  : formatPrice(checkoutShippingFee)
              }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="font-semibold text-slate-600">Tổng thanh toán</span>
              <span class="text-lg font-black text-orange-600">{{
                formatPrice(checkoutTotalAmount)
              }}</span>
            </div>
          </div>
          <button
            type="submit"
            :disabled="submittingOrder"
            class="w-full rounded-xl bg-orange-600 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ submittingOrder ? "Đang gửi đơn hàng..." : "Xác nhận đặt hàng" }}
          </button>
        </footer>
      </form>

      <div v-else class="grid flex-1 place-items-center p-8 text-center">
        <div class="max-w-xs">
          <span
            class="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-600"
            >✓</span
          >
          <h3 class="mt-4 text-xl font-extrabold text-slate-900">
            Cảm ơn bạn đã đặt hàng!
          </h3>
          <p class="mt-2 text-sm text-slate-600">
            Mã đơn của bạn là
            <span class="font-bold text-slate-900"
              >#{{ createdOrder?.code }}</span
            >. Chúng tôi sẽ gọi xác nhận qua số
            <span class="font-semibold">{{
              createdOrder?.phone || form.phone
            }}</span>
            trong thời gian sớm nhất.
          </p>

          <p v-if="createdOrder?.total" class="mt-2 text-sm font-semibold text-slate-700">
            Tổng thanh toán:
            <span class="text-orange-600">{{ formatPrice(createdOrder.total) }}</span>
          </p>

          <div
            v-if="
              bankTransfer.enabled &&
              (createdOrder?.paymentMethod || form.paymentMethod) === 'bank'
            "
            class="mt-4 rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-left text-xs leading-5 text-slate-700"
          >
            <p class="font-bold text-orange-800">Thông tin chuyển khoản</p>
            <p class="mt-1.5">
              <span class="text-slate-500">Ngân hàng:</span>
              {{ bankTransfer.bankName }}
            </p>
            <p>
              <span class="text-slate-500">Số tài khoản:</span>
              <span class="font-semibold text-slate-900">{{
                bankTransfer.accountNumber
              }}</span>
            </p>
            <p>
              <span class="text-slate-500">Chủ tài khoản:</span>
              {{ bankTransfer.accountHolder }}
            </p>
            <p v-if="createdOrder?.total">
              <span class="text-slate-500">Số tiền:</span>
              <span class="font-bold text-orange-700">{{
                formatPrice(createdOrder.total)
              }}</span>
            </p>
            <p>
              <span class="text-slate-500">Nội dung CK:</span>
              <span class="font-bold text-slate-900"
                >{{ createdOrder?.code }}
                {{ createdOrder?.phone || form.phone }}</span
              >
            </p>
          </div>

          <div class="mt-6 flex flex-col gap-2.5">
            <RouterLink
              v-if="createdOrder?.code"
              :to="{
                name: 'order-lookup',
                query: { code: createdOrder.code, phone: createdOrder.phone },
              }"
              class="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              @click="closeDrawer"
            >
              Theo dõi đơn hàng
            </RouterLink>
            <button
              type="button"
              class="w-full rounded-xl bg-orange-600 py-3 font-bold text-white hover:bg-orange-700"
              @click="closeDrawer"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    </aside>
  </div>
</template>
