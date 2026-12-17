<script setup>
import { computed } from "vue";
import {
  LOW_STOCK_THRESHOLD,
  getCategoryPath as getStoreCategoryPath,
  getProductPriceSummary,
  getProductTotalStock,
  isCategoryEffectivelyActive as isStoreCategoryEffectivelyActive,
} from "../../../../stores/catalogStore.js";

const props = defineProps({
  products: { type: Array, required: true },
  categories: { type: Array, default: () => [] },
});

defineEmits(["quick-stock", "toggle-status", "delete"]);

const categoryMap = computed(
  () => new Map(props.categories.map((cat) => [cat.id, cat])),
);

function resolveCategoryPath(categoryId) {
  if (!props.categories.length) return getStoreCategoryPath(categoryId);
  const parts = [];
  const visited = new Set();
  let current = categoryMap.value.get(categoryId);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    parts.unshift(current.name);
    current = current.parentId ? categoryMap.value.get(current.parentId) : null;
  }
  return parts.join(" / ");
}

function resolveCategoryActive(categoryId) {
  if (!props.categories.length) return isStoreCategoryEffectivelyActive(categoryId);
  const cat = categoryMap.value.get(categoryId);
  if (!cat) return true;
  if (typeof cat.effectivelyActive === "boolean") return cat.effectivelyActive;
  return Boolean(cat.isActive);
}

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
              {{ resolveCategoryPath(product.categoryId) || "Chưa phân loại" }}
            </p>
            <p
              v-if="!resolveCategoryActive(product.categoryId)"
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
                class="cursor-pointer text-sm font-medium text-blue-600 transition hover:text-blue-700 hover:underline"
                title="Bấm để cập nhật nhanh tồn kho"
                @click="$emit('quick-stock', product)"
              >
                {{ getProductTotalStock(product) }} cái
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
                class="grid size-8 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                title="Sửa sản phẩm"
                aria-label="Sửa sản phẩm"
              >
                <svg
                  class="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M16.862 4.487a2.1 2.1 0 1 1 2.97 2.97L8.25 19.04 4 20l.96-4.25L16.862 4.487Z"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </RouterLink>
              <button
                type="button"
                class="grid size-8 place-items-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
                title="Xóa sản phẩm"
                aria-label="Xóa sản phẩm"
                @click="$emit('delete', product)"
              >
                <svg
                  class="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 7h16m-10 4v6m4-6v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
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
