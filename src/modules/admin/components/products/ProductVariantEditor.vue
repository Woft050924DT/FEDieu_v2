<script setup>
import {
  LOW_STOCK_THRESHOLD,
  formatUnitPrice,
} from '../../../../stores/catalogStore.js'

defineProps({
  hasVariants: { type: Boolean, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, required: true },
  variants: { type: Array, required: true },
  images: { type: Array, required: true },
  errors: { type: Object, default: () => ({}) },
})

defineEmits(['update:hasVariants', 'update:price', 'update:stock', 'add-variant', 'remove-variant'])
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
      <h2 class="text-sm font-semibold text-slate-900">Giá bán & Tồn kho</h2>

      <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
        <input
          :checked="hasVariants"
          type="checkbox"
          class="size-4 rounded border-slate-300 accent-orange-600"
          @change="$emit('update:hasVariants', $event.target.checked)"
        />
        Sản phẩm có nhiều phân loại
      </label>
    </header>

    <div class="p-5">
      <!-- Simple product -->
      <div v-if="!hasVariants" class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Giá bán (VNĐ) *</label>
          <div class="relative">
            <input
              :value="price"
              type="number"
              min="0"
              step="1000"
              class="h-9 w-full rounded-lg border pl-3 pr-16 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
              :class="errors.price ? 'border-rose-400' : 'border-slate-200'"
              @input="$emit('update:price', Number($event.target.value))"
            />
            <span
              class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs"
              :class="Number(price) === 0 ? 'font-medium text-orange-600' : 'text-slate-400'"
            >
              {{ Number(price) === 0 ? 'Liên hệ' : 'VNĐ' }}
            </span>
          </div>
          <p v-if="errors.price" class="mt-1 text-xs text-rose-600">{{ errors.price }}</p>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Tồn kho *</label>
          <input
            :value="stock"
            type="number"
            min="0"
            step="1"
            class="h-9 w-full rounded-lg border px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
            :class="errors.stock ? 'border-rose-400' : 'border-slate-200'"
            @input="$emit('update:stock', Number($event.target.value))"
          />
          <p v-if="errors.stock" class="mt-1 text-xs text-rose-600">{{ errors.stock }}</p>
        </div>
      </div>

      <!-- Variants table -->
      <div v-else class="space-y-3">
        <div class="overflow-x-auto rounded-lg border border-slate-200">
          <table class="w-full min-w-[560px] text-left text-[13px]">
            <thead class="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
              <tr>
                <th class="px-3 py-2.5 font-medium">Tên phân loại *</th>
                <th class="w-28 px-3 py-2.5 font-medium">Ảnh</th>
                <th class="w-40 px-3 py-2.5 font-medium">Giá bán (VNĐ) *</th>
                <th class="w-28 px-3 py-2.5 font-medium">Tồn kho *</th>
                <th class="w-12 px-2 py-2.5"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="(variant, index) in variants" :key="variant.id || index">
                <td class="px-3 py-2">
                  <input
                    v-model="variant.name"
                    type="text"
                    placeholder="VD: Màu Cafe"
                    class="h-8 w-full rounded-md border border-slate-200 px-2.5 text-[13px] outline-none focus:border-slate-400"
                  />
                </td>
                <td class="px-3 py-2">
                  <select
                    v-model.number="variant.imageIndex"
                    class="h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-[13px] outline-none focus:border-slate-400"
                  >
                    <option v-if="!images.length" :value="0">Chưa có</option>
                    <option v-for="(img, imgIdx) in images" :key="imgIdx" :value="imgIdx">
                      Ảnh #{{ imgIdx + 1 }}
                    </option>
                  </select>
                </td>
                <td class="px-3 py-2">
                  <div class="relative">
                    <input
                      v-model.number="variant.price"
                      type="number"
                      min="0"
                      step="1000"
                      class="h-8 w-full rounded-md border border-slate-200 pl-2.5 pr-12 text-right text-[13px] outline-none focus:border-slate-400"
                    />
                    <span
                      class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px]"
                      :class="Number(variant.price) === 0 ? 'font-medium text-orange-600' : 'text-slate-400'"
                    >
                      {{ Number(variant.price) === 0 ? 'Liên hệ' : 'đ' }}
                    </span>
                  </div>
                </td>
                <td class="px-3 py-2">
                  <input
                    v-model.number="variant.stock"
                    type="number"
                    min="0"
                    step="1"
                    class="h-8 w-full rounded-md border px-2.5 text-right text-[13px] outline-none focus:border-slate-400"
                    :class="
                      Number(variant.stock) === 0
                        ? 'border-rose-300 text-rose-700'
                        : Number(variant.stock) <= LOW_STOCK_THRESHOLD
                          ? 'border-amber-300 text-amber-700'
                          : 'border-slate-200 text-slate-900'
                    "
                  />
                </td>
                <td class="px-2 py-2 text-center">
                  <button
                    type="button"
                    class="grid size-7 place-items-center rounded text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Xóa dòng"
                    @click="$emit('remove-variant', index)"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="errors.variants" class="text-xs text-rose-600">{{ errors.variants }}</p>

        <div class="flex items-center justify-between pt-0.5">
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            @click="$emit('add-variant')"
          >
            + Thêm phân loại
          </button>
          <span class="text-xs text-slate-400">Nhập giá 0 sẽ hiển thị "Liên hệ"</span>
        </div>
      </div>
    </div>
  </section>
</template>
