<script setup>
defineProps({
  search: { type: String, required: true },
  status: { type: String, required: true },
  paymentStatus: { type: String, required: true },
  paymentMethod: { type: String, required: true },
  hasActiveFilter: { type: Boolean, default: false },
  resultCount: { type: Number, required: true },
})

defineEmits([
  'update:search',
  'update:status',
  'update:paymentStatus',
  'update:paymentMethod',
  'search-submit',
])
</script>

<template>
  <form class="px-4 py-3 sm:px-5" @submit.prevent="$emit('search-submit')">
    <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center">
      <div class="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <select
          :value="status"
          class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400"
          @change="$emit('update:status', $event.target.value)"
        >
          <option value="all">Trạng thái: Tất cả</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="shipping">Đang giao</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Đã hủy</option>
        </select>

        <select
          :value="paymentStatus"
          class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400"
          @change="$emit('update:paymentStatus', $event.target.value)"
        >
          <option value="all">Thanh toán: Tất cả</option>
          <option value="paid">Đã thanh toán</option>
          <option value="unpaid">Chưa thu</option>
        </select>

        <select
          :value="paymentMethod"
          class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-slate-400"
          @change="$emit('update:paymentMethod', $event.target.value)"
        >
          <option value="all">Phương thức: Tất cả</option>
          <option value="cod">COD (Nhận hàng trả tiền)</option>
          <option value="bank">Chuyển khoản</option>
        </select>

        <div class="relative w-full">
          <svg
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8" />
            <path d="m16.5 16.5 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <input
            :value="search"
            type="search"
            placeholder="Tìm mã đơn, tên khách, SĐT..."
            class="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-slate-400"
            @input="$emit('update:search', $event.target.value)"
          />
        </div>
      </div>

      <div class="flex items-center lg:shrink-0">
        <button
          type="submit"
          class="h-9 shrink-0 rounded-lg bg-slate-900 px-4 text-[13px] font-medium text-white transition hover:bg-slate-800"
        >
          Tìm kiếm
        </button>
      </div>
    </div>

    <p v-if="hasActiveFilter" class="mt-2 text-xs text-slate-500">
      Hiển thị <span class="font-medium text-slate-800">{{ resultCount }}</span> đơn hàng phù hợp
    </p>
  </form>
</template>
