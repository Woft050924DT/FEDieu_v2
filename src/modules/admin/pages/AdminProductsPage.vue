<script setup>
import { computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ConfirmModal from "../../../components/common/ConfirmModal.vue";
import {
  LOW_STOCK_THRESHOLD,
  useCatalogStore,
} from "../../../stores/catalogStore.js";
import AdminFeedbackBanner from "../components/AdminFeedbackBanner.vue";
import ProductFilterBar from "../components/products/ProductFilterBar.vue";
import ProductListTable from "../components/products/ProductListTable.vue";
import ProductQuickStockModal from "../components/products/ProductQuickStockModal.vue";

const route = useRoute();
const router = useRouter();

const {
  products,
  flatCategories,
  getDescendantCategoryIds,
  toggleProductStatus,
  updateProductStockQuick,
  deleteProduct,
} = useCatalogStore();

const initialStock =
  typeof route.query.stock === "string" &&
  ["all", "low", "out"].includes(route.query.stock)
    ? route.query.stock
    : "all";

const initialCategoryId =
  typeof route.query.categoryId === "string" ? route.query.categoryId : "";

const draftFilters = reactive({
  search: "",
  categoryId: initialCategoryId,
  status: "all",
  stock: initialStock,
});

const appliedFilters = reactive({
  search: "",
  categoryId: initialCategoryId,
  status: "all",
  stock: initialStock,
});

const feedback = ref(null);
const deleteTarget = ref(null);
const stockModalProduct = ref(null);
const stockModalError = ref("");

watch(
  () => route.query.stock,
  (val) => {
    if (typeof val === "string" && ["all", "low", "out"].includes(val)) {
      draftFilters.stock = val;
      appliedFilters.stock = val;
    }
  },
);

watch(
  () => route.query.categoryId,
  (val) => {
    const next = typeof val === "string" ? val : "";
    draftFilters.categoryId = next;
    appliedFilters.categoryId = next;
  },
);

const hasActiveFilter = computed(
  () =>
    Boolean(appliedFilters.search.trim()) ||
    Boolean(appliedFilters.categoryId) ||
    appliedFilters.status !== "all" ||
    appliedFilters.stock !== "all",
);

function hasLowStock(product) {
  if (product.variants?.length) {
    return product.variants.some(
      (v) => (Number(v.stock) || 0) <= LOW_STOCK_THRESHOLD,
    );
  }
  return (Number(product.stock) || 0) <= LOW_STOCK_THRESHOLD;
}

function hasOutOfStock(product) {
  if (product.variants?.length) {
    return product.variants.some((v) => (Number(v.stock) || 0) === 0);
  }
  return (Number(product.stock) || 0) === 0;
}

const filteredProducts = computed(() => {
  const q = appliedFilters.search.trim().toLowerCase();
  const allowedCategoryIds = appliedFilters.categoryId
    ? new Set([
        appliedFilters.categoryId,
        ...getDescendantCategoryIds(appliedFilters.categoryId),
      ])
    : null;

  return products.value.filter((product) => {
    if (q && !product.name.toLowerCase().includes(q)) return false;
    if (allowedCategoryIds && !allowedCategoryIds.has(product.categoryId))
      return false;
    if (
      appliedFilters.status !== "all" &&
      product.status !== appliedFilters.status
    )
      return false;
    if (appliedFilters.stock === "low" && !hasLowStock(product)) return false;
    if (appliedFilters.stock === "out" && !hasOutOfStock(product)) return false;
    return true;
  });
});

function applyFilters() {
  appliedFilters.search = draftFilters.search;
  appliedFilters.categoryId = draftFilters.categoryId;
  appliedFilters.status = draftFilters.status;
  appliedFilters.stock = draftFilters.stock;
}

function handleToggleStatus(product) {
  const { error } = toggleProductStatus(product.id);
  if (error) {
    feedback.value = { type: "error", text: error };
    return;
  }
  feedback.value = {
    type: "success",
    text:
      product.status === "active"
        ? `Đã bật bán "${product.name}".`
        : `Đã ẩn sản phẩm "${product.name}" khỏi trang bán hàng.`,
  };
}

function openQuickStock(product) {
  stockModalProduct.value = product;
  stockModalError.value = "";
}

function submitQuickStock(payload) {
  if (!stockModalProduct.value) return;
  stockModalError.value = "";
  const { error } = updateProductStockQuick(
    stockModalProduct.value.id,
    payload,
  );
  if (error) {
    stockModalError.value = error;
    return;
  }
  const name = stockModalProduct.value.name;
  stockModalProduct.value = null;
  feedback.value = {
    type: "success",
    text: `Đã cập nhật tồn kho cho "${name}".`,
  };
}

function requestDelete(product) {
  feedback.value = null;
  if (product.hasOrders) {
    feedback.value = {
      type: "error",
      text: `Không thể xóa "${product.name}" vì đã phát sinh đơn hàng. Vui lòng chuyển sang trạng thái Ẩn để giữ lịch sử đơn.`,
    };
    return;
  }
  deleteTarget.value = product;
}

function confirmDelete() {
  if (!deleteTarget.value) return;
  const name = deleteTarget.value.name;
  const { error } = deleteProduct(deleteTarget.value.id);
  deleteTarget.value = null;
  feedback.value = error
    ? { type: "error", text: error }
    : { type: "success", text: `Đã xóa sản phẩm "${name}".` };
}

function resetFilters() {
  draftFilters.search = "";
  draftFilters.categoryId = "";
  draftFilters.status = "all";
  draftFilters.stock = "all";
  applyFilters();
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-end gap-3">
      <button
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 text-[13px] font-medium text-white transition hover:bg-orange-700"
        @click="router.push({ name: 'admin-product-new' })"
      >
        <span aria-hidden="true">+</span>
        Thêm sản phẩm
      </button>
    </div>

    <AdminFeedbackBanner :feedback="feedback" @close="feedback = null" />

    <section class="rounded-xl border border-slate-200 bg-white">
      <ProductFilterBar
        v-model:search="draftFilters.search"
        v-model:category-id="draftFilters.categoryId"
        v-model:status="draftFilters.status"
        v-model:stock="draftFilters.stock"
        :categories="flatCategories"
        :has-active-filter="hasActiveFilter"
        :result-count="filteredProducts.length"
        @search-submit="applyFilters"
        @reset="resetFilters"
      />
    </section>

    <section
      class="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <ProductListTable
        :products="filteredProducts"
        @quick-stock="openQuickStock"
        @toggle-status="handleToggleStatus"
        @delete="requestDelete"
      />
    </section>

    <ProductQuickStockModal
      :open="Boolean(stockModalProduct)"
      :product="stockModalProduct"
      :error="stockModalError"
      @close="stockModalProduct = null"
      @submit="submitQuickStock"
    />

    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Xác nhận xóa sản phẩm"
      :message="
        deleteTarget
          ? `Bạn có chắc muốn xóa &quot;${deleteTarget.name}&quot;? Thao tác này sẽ xóa vĩnh viễn sản phẩm.`
          : ''
      "
      confirm-text="Xóa sản phẩm"
      variant="danger"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>
