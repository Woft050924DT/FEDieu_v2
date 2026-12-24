<script setup>
import CategoryTreeSelect from '../../../../components/common/CategoryTreeSelect.vue'
import { PROMOTION_STATUS_CONFIG } from '../../../../constants/status.js'
import { formatDateTimeVN } from '../../../../helpers/dateTime.js'
import {
  formatPromotionValue,
  getPromotionStatus,
} from '../../../../helpers/promotionPricing.js'

defineProps({
  form: { type: Object, required: true },
  categories: { type: Array, default: () => [] },
  isEditMode: { type: Boolean, default: false },
  existingProduct: { type: Object, default: null },
  productPromotions: { type: Array, default: () => [] },
})

defineEmits(['navigate-away'])
</script>

<template>
  <div class="space-y-5">
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <header class="border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Trạng thái</h4>
      </header>
      <div class="p-5">
        <select
          v-model="form.status"
          class="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400"
        >
          <option value="active">Đang bán</option>
          <option value="hidden">Đang ẩn</option>
        </select>
      </div>
    </section>

    <section class="rounded-xl border border-slate-200 bg-white">
      <header class="border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Phân loại sản phẩm</h4>
      </header>
      <div class="space-y-4 p-5">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Danh mục *</label>
          <CategoryTreeSelect
            v-model="form.categoryId"
            :categories="categories"
            :allow-empty="false"
            placeholder="Chọn danh mục..."
            :show-hidden-tag="true"
          />
        </div>

        <div>
          <div class="mb-1.5 flex items-center justify-between">
            <label class="text-xs font-medium text-slate-700">Nhãn nổi bật</label>
            <span class="text-[11px] text-slate-400">{{ form.badge.length }}/30</span>
          </div>
          <input
            v-model="form.badge"
            type="text"
            maxlength="30"
            placeholder="VD: Bán chạy, Mới về..."
            class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none focus:border-slate-400"
          />
        </div>
      </div>
    </section>

    <section
      v-if="isEditMode && existingProduct"
      class="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <header class="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <h4 class="text-sm font-semibold text-slate-900">Chương trình giảm giá</h4>
        <RouterLink
          to="/admin/promotions"
          class="text-xs font-medium text-orange-600 hover:underline"
          @click="$emit('navigate-away')"
        >
          Quản lý →
        </RouterLink>
      </header>
      <div class="p-5">
        <div v-if="productPromotions.length" class="space-y-2.5">
          <RouterLink
            v-for="promo in productPromotions"
            :key="promo.id"
            :to="{ name: 'admin-promotions', query: { edit: promo.id } }"
            class="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-orange-300 hover:bg-orange-50/40"
            @click="$emit('navigate-away')"
          >
            <div class="flex items-start justify-between gap-2">
              <p class="text-xs font-semibold text-slate-900">{{ promo.name }}</p>
              <span
                class="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium"
                :class="PROMOTION_STATUS_CONFIG[getPromotionStatus(promo)]?.badgeClass"
              >
                {{ PROMOTION_STATUS_CONFIG[getPromotionStatus(promo)]?.label }}
              </span>
            </div>
            <p class="mt-1 text-xs font-medium text-orange-600">
              {{ formatPromotionValue(promo) }}
            </p>
            <p class="mt-1 text-[11px] text-slate-500">
              {{ formatDateTimeVN(promo.startAt) }} → {{ formatDateTimeVN(promo.endAt) }}
            </p>
          </RouterLink>
        </div>
        <p v-else class="text-xs text-slate-400">
          Sản phẩm hiện chưa thuộc chương trình giảm giá đang chạy hoặc sắp diễn ra nào.
        </p>
      </div>
    </section>
  </div>
</template>
