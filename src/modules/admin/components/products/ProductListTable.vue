<script setup>
import {
  LOW_STOCK_THRESHOLD,
  getCategoryPath,
  getProductPriceSummary,
  getProductTotalStock,
  isCategoryEffectivelyActive,
} from "../../../../stores/catalogStore.js";

defineProps({
  products: { type: Array, required: true },
});

defineEmits(["quick-stock", "toggle-status", "delete"]);

function hasLowStock(product) {
  if (product.variants?.length) {
    return product.variants.some(
      (v) => (Number(v.stock) || 0) <= LOW_STOCK_THRESHOLD,
    );
  }
  return (Number(product.stock) || 0) <= LOW_STOCK_THRESHOLD;
}

const tableColumns = [
  { key: 'product', label: 'Sản phẩm', className: 'px-5 py-3 font-medium' },
  { key: 'category', label: 'Danh mục', className: 'px-4 py-3 font-medium' },
  { key: 'price', label: 'Giá bán', className: 'px-4 py-3 text-right font-medium' },
  { key: 'stock', label: 'Tồn kho', className: 'px-4 py-3 text-center font-medium' },
  { key: 'status', label: 'Trạng thái', className: 'px-4 py-3 text-center font-medium' },
  { key: 'actions', label: 'Thao tác', className: 'px-5 py-3 text-right font-medium' },
]

function hasOutOfStock(product) {
  if (product.variants?.length) {
    return product.variants.some((v) => (Number(v.stock) || 0) === 0);
  }
  return (Number(product.stock) || 0) === 0;
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[840px] text-left text-sm">
      <thead
        class="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wider text-slate-500"
      >
        <tr>
          <th
            v-for="column in tableColumns"
            :key="column.key"
            :class="column.className"
          >
            {{ column.label }}
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100">
        <tr
          v-for="product in products"
          :key="product.id"
          class="transition hover:bg-slate-50/60"
        >
          <td class="px-5 py-3.5">
            <div class="flex items-center gap-3">
              <div
                class="size-12 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-orange-50"
              >
                <img
                  v-if="product.images?.[0]?.src"
                  :src="product.images[0].src"
                  :alt="product.name"
                  class="size-full object-cover"
                />
                <span
                  v-else
                  class="grid size-full place-items-center text-sm font-bold text-orange-400"
                  >SP</span
                >
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-1.5">
                  <p class="truncate font-medium text-slate-900">
                    {{ product.name }}
                  </p>
                  <span
                    v-if="product.badge"
                    class="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-600"
                  >
                    {{ product.badge }}
                  </span>
                </div>
                <p class="mt-0.5 text-xs text-slate-400">
                  <template v-if="product.variants?.length">
                    {{ product.variants.length }} phân loại
                  </template>
                  <template v-else>Sản phẩm đơn</template>
                  <span v-if="product.hasOrders" class="ml-2 text-slate-400"
                    >· Đã có đơn</span
                  >
                </p>
              </div>
            </div>
          </td>

          <td class="px-4 py-3.5">
            <p class="text-slate-700">
              {{ getCategoryPath(product.categoryId) || "Chưa phân loại" }}
            </p>
            <p
              v-if="!isCategoryEffectivelyActive(product.categoryId)"
              class="mt-0.5 text-[11px] text-amber-600"
            >
              Danh mục đang ẩn
            </p>
          </td>

          <td class="px-4 py-3.5 text-right font-medium">
            <span
              :class="
                getProductPriceSummary(product).isContact
                  ? 'text-orange-600'
                  : 'text-slate-900'
              "
            >
              {{ getProductPriceSummary(product).label }}
            </span>
          </td>

          <td class="px-4 py-3.5 text-center">
            <div class="inline-flex flex-col items-center gap-1">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition hover:shadow-xs"
                :class="
                  getProductTotalStock(product) === 0
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : hasLowStock(product)
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                "
                title="Bấm để cập nhật nhanh tồn kho"
                @click="$emit('quick-stock', product)"
              >
                <span>{{ getProductTotalStock(product) }} cái</span>
                <span class="text-[10px] opacity-70">✎</span>
              </button>
              <span
                v-if="
                  product.variants?.length &&
                  hasOutOfStock(product) &&
                  getProductTotalStock(product) > 0
                "
                class="text-[11px] text-rose-600"
              >
                Có phân loại hết hàng
              </span>
            </div>
          </td>

          <td class="px-4 py-3.5 text-center">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition"
              :class="
                product.status === 'active'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
              "
              @click="$emit('toggle-status', product)"
            >
              <span
                class="size-1.5 rounded-full"
                :class="
                  product.status === 'active'
                    ? 'bg-emerald-500'
                    : 'bg-slate-400'
                "
              ></span>
              {{ product.status === "active" ? "Đang bán" : "Đang ẩn" }}
            </button>
          </td>

          <td class="px-5 py-3.5 text-right">
            <div class="inline-flex items-center gap-1.5">
              <RouterLink
                :to="{ name: 'admin-product-edit', params: { id: product.id } }"
                class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Sửa
              </RouterLink>
              <button
                type="button"
                class="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                @click="$emit('delete', product)"
              >
                Xóa
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="!products.length">
          <td colspan="6" class="px-5 py-12 text-center text-slate-400">
            Không có sản phẩm nào phù hợp với bộ lọc hiện tại.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
