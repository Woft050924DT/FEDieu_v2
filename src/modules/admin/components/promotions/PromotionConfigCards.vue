<script setup>
import {
  MAX_DISCOUNT_PERCENT,
  PROMOTION_TYPES,
} from '../../../../helpers/promotionPricing.js'

const props = defineProps({
  form: { type: Object, required: true },
})

defineEmits(['quick-duration'])

const QUICK_DURATIONS = [
  { label: '2 giờ', hours: 2 },
  { label: '24 giờ', hours: 24 },
  { label: '7 ngày', hours: 24 * 7 },
  { label: '30 ngày', hours: 24 * 30 },
]

function selectPercentType() {
  props.form.type = PROMOTION_TYPES.percent
  if (props.form.value > MAX_DISCOUNT_PERCENT) props.form.value = 10
}

function selectFixedType() {
  props.form.type = PROMOTION_TYPES.fixed
  if (props.form.value <= MAX_DISCOUNT_PERCENT) props.form.value = 50000
}
</script>

<template>
  <div class="space-y-5">
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <header class="border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Thông tin chương trình</h4>
      </header>
      <div class="space-y-4 p-5">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Tên chương trình *</label>
          <input
            v-model="form.name"
            type="text"
            maxlength="120"
            placeholder="VD: Sale Tết Trung Vân 2027"
            class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Ghi chú nội bộ</label>
          <textarea
            v-model="form.description"
            rows="2"
            placeholder="Mô tả ngắn mục tiêu chương trình..."
            class="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
          ></textarea>
        </div>
      </div>
    </section>

    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <header class="border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Mức giảm giá & Thời gian áp dụng</h4>
      </header>
      <div class="space-y-4 p-5">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">Loại giảm giá *</label>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                class="h-9 rounded-lg border text-xs font-medium transition"
                :class="
                  form.type === PROMOTION_TYPES.percent
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                "
                @click="selectPercentType"
              >
                Theo phần trăm (%)
              </button>
              <button
                type="button"
                class="h-9 rounded-lg border text-xs font-medium transition"
                :class="
                  form.type === PROMOTION_TYPES.fixed
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                "
                @click="selectFixedType"
              >
                Số tiền cố định (đ)
              </button>
            </div>
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
              {{
                form.type === PROMOTION_TYPES.percent
                  ? `Mức giảm (% tối đa ${MAX_DISCOUNT_PERCENT}%) *`
                  : 'Số tiền giảm (VNĐ) *'
              }}
            </label>
            <div class="relative">
              <input
                v-model.number="form.value"
                type="number"
                :min="1"
                :max="form.type === PROMOTION_TYPES.percent ? MAX_DISCOUNT_PERCENT : undefined"
                :step="form.type === PROMOTION_TYPES.percent ? 1 : 1000"
                class="h-9 w-full rounded-lg border border-slate-200 pl-3 pr-10 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
              />
              <span
                class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400"
              >
                {{ form.type === PROMOTION_TYPES.percent ? '%' : 'đ' }}
              </span>
            </div>
          </div>
        </div>

        <p class="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
          Quy tắc: Áp dụng cho toàn bộ phân loại, không vượt quá
          <strong>{{ MAX_DISCOUNT_PERCENT }}%</strong> giá gốc. Giá sau giảm làm tròn
          <strong>lên tới hàng nghìn</strong>.
        </p>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
              Bắt đầu (giờ Việt Nam) *
            </label>
            <input
              v-model="form.startAtLocal"
              type="datetime-local"
              class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
            />
          </div>
          <div>
            <label class="mb-1.5 block text-xs font-medium text-slate-700">
              Kết thúc (giờ Việt Nam) *
            </label>
            <input
              v-model="form.endAtLocal"
              type="datetime-local"
              class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs">
          <span class="text-slate-400">Đặt nhanh thời lượng:</span>
          <button
            v-for="item in QUICK_DURATIONS"
            :key="item.hours"
            type="button"
            class="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-slate-600 transition hover:bg-slate-50"
            @click="$emit('quick-duration', item.hours)"
          >
            {{ item.label }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
