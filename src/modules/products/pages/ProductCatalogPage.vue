<script setup>
import BasePagination from '../../../components/common/BasePagination.vue'
import ProductCard from '../components/ProductCard.vue'

defineProps({
  heading: { type: String, required: true },
  products: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  search: { type: String, default: '' },
  sort: { type: String, default: 'newest' },
  pagination: { type: Object, required: true },
})

defineEmits(['select-product', 'update:sort', 'update:page', 'update:limit', 'clear-search'])
</script>

<template>
  <section id="san-pham" class="mx-auto max-w-[1800px] px-4 py-10 sm:px-8 lg:px-12">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-sm font-bold uppercase tracking-widest text-orange-600">Bộ sưu tập</p>
        <h2 class="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{{ heading }}</h2>
        <div v-if="search" class="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <span>Kết quả cho: <strong class="text-slate-900">"{{ search }}"</strong></span>
          <button
            type="button"
            class="text-xs font-semibold text-orange-600 hover:underline"
            @click="$emit('clear-search')"
          >
            Xóa tìm kiếm
          </button>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <select
          :value="sort"
          class="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-orange-500"
          @change="$emit('update:sort', $event.target.value)"
        >
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="rounded-2xl bg-white p-12 text-center text-sm text-slate-400">
      Đang tải danh sách sản phẩm...
    </div>

    <div v-else-if="error" class="rounded-2xl bg-white p-12 text-center text-sm text-rose-600">
      {{ error }}
    </div>

    <template v-else-if="products.length">
      <div class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
        <ProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
          @select-product="$emit('select-product', $event)"
        />
      </div>

      <div class="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <BasePagination
          :page="pagination.page"
          :limit="pagination.limit"
          :total="pagination.total"
          :total-pages="pagination.totalPages"
          :page-size-options="[12, 24, 36]"
          unit-label="sản phẩm"
          @update:page="$emit('update:page', $event)"
          @update:limit="$emit('update:limit', $event)"
        />
      </div>
    </template>

    <p v-else class="rounded-2xl bg-white p-8 text-center text-slate-500">
      Không tìm thấy sản phẩm nào phù hợp.
    </p>
  </section>
</template>
