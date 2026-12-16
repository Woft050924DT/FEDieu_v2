<script setup>
defineProps({
  rows: { type: Array, required: true },
  isFiltered: { type: Boolean, default: false },
})

defineEmits(['toggle-collapse', 'toggle-active', 'add-child', 'edit', 'delete'])

const tableColumns = [
  { key: 'name', label: 'Tên danh mục', className: 'px-5 py-3 font-medium' },
  { key: 'code', label: 'Mã danh mục', className: 'px-4 py-3 font-medium' },
  { key: 'products', label: 'Sản phẩm', className: 'px-4 py-3 text-center font-medium' },
  { key: 'status', label: 'Trạng thái', className: 'px-4 py-3 text-center font-medium' },
  { key: 'note', label: 'Ghi chú', className: 'px-4 py-3 font-medium' },
  { key: 'actions', label: 'Thao tác', className: 'px-5 py-3 text-right font-medium' },
]
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[760px] text-left text-sm">
      <thead class="border-b border-slate-100 bg-slate-50/70 text-xs tracking-wider text-slate-500">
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
          v-for="cat in rows"
          :key="cat.id"
          class="transition hover:bg-slate-50/60"
          :class="{ 'bg-slate-50/40': !cat.effectivelyActive }"
        >
          <td class="px-5 py-3.5">
            <div
              class="flex items-center gap-1.5"
              :style="!isFiltered && cat.depth > 0 ? { paddingLeft: `${(cat.depth - 1) * 24 + 8}px` } : undefined"
            >
              <span
                v-if="!isFiltered && cat.depth > 0"
                class="inline-block h-3 w-2.5 -translate-y-1 shrink-0 border-b border-l border-slate-300"
                aria-hidden="true"
              ></span>

              <RouterLink
                :to="{ name: 'admin-products', query: { categoryId: cat.id } }"
                class="group inline-flex min-w-0 items-center gap-2 text-blue-700 transition hover:text-blue-800"
                :title="`Xem sản phẩm thuộc ${cat.name}`"
              >
                <svg
                  class="size-4 shrink-0 text-blue-700 transition group-hover:text-blue-800"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M2.25 6.75A2.25 2.25 0 0 1 4.5 4.5h4.379a2.25 2.25 0 0 1 1.591.659l1.371 1.371a.75.75 0 0 0 .53.22H19.5a2.25 2.25 0 0 1 2.25 2.25v8.25A2.25 2.25 0 0 1 19.5 19.5h-15a2.25 2.25 0 0 1-2.25-2.25V6.75Z"
                  />
                </svg>
                <span
                  class="truncate font-medium group-hover:underline"
                  :class="{ 'line-through text-slate-400': !cat.effectivelyActive }"
                >
                  {{ cat.name }}
                </span>
              </RouterLink>

              <button
                v-if="cat.hasChildren"
                type="button"
                class="grid size-6 shrink-0 place-items-center rounded text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                :title="cat.isCollapsed ? 'Mở danh mục con' : 'Thu gọn danh mục con'"
                :aria-label="cat.isCollapsed ? 'Mở danh mục con' : 'Thu gọn danh mục con'"
                @click="$emit('toggle-collapse', cat.id)"
              >
                <svg
                  class="size-3.5 transition-transform"
                  :class="{ 'rotate-90': !cat.isCollapsed }"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m7 4 6 6-6 6"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            </div>
          </td>

          <td class="whitespace-nowrap px-4 py-3.5 text-sm font-medium text-slate-700">
            {{ cat.code }}
          </td>

          <td class="px-4 py-3.5 text-center">
            <span
              class="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
              :title="`Trực tiếp: ${cat.directProductCount} · Gồm cả danh mục con: ${cat.totalProductCount}`"
            >
              {{ cat.totalProductCount }}
            </span>
          </td>

          <td class="px-4 py-3.5 text-center">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition"
              :class="
                !cat.isActive
                  ? 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
                  : !cat.effectivelyActive
                    ? 'border-amber-200 bg-amber-50 text-amber-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              "
              @click="$emit('toggle-active', cat)"
            >
              <span
                class="size-1.5 rounded-full"
                :class="!cat.isActive ? 'bg-slate-400' : !cat.effectivelyActive ? 'bg-amber-500' : 'bg-emerald-500'"
              ></span>
              {{ !cat.isActive ? 'Đang ẩn' : !cat.effectivelyActive ? 'Ẩn theo cha' : 'Đang hiện' }}
            </button>
          </td>

          <td class="max-w-[260px] px-4 py-3.5 text-sm text-slate-600">
            <p class="truncate" :title="cat.note || ''">
              {{ cat.note || '—' }}
            </p>
          </td>

          <td class="px-5 py-3.5 text-right">
            <div class="inline-flex items-center gap-1">
              <button
                type="button"
                class="grid size-8 place-items-center rounded-md text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
                title="Thêm danh mục con"
                aria-label="Thêm danh mục con"
                @click="$emit('add-child', cat.id)"
              >
                <svg
                  class="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                class="grid size-8 place-items-center rounded-md text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
                title="Sửa danh mục"
                aria-label="Sửa danh mục"
                @click="$emit('edit', cat)"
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
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                class="grid size-8 place-items-center rounded-md text-blue-700 transition hover:bg-blue-50 hover:text-blue-900"
                title="Xóa danh mục"
                aria-label="Xóa danh mục"
                @click="$emit('delete', cat)"
              >
                <svg
                  class="size-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fill-rule="evenodd"
                    d="M9 3.75A1.5 1.5 0 0 1 10.5 2.25h3A1.5 1.5 0 0 1 15 3.75V5.25h4.5a.75.75 0 0 1 0 1.5h-.82l-.79 12.14A2.25 2.25 0 0 1 15.645 21H8.355a2.25 2.25 0 0 1-2.245-2.11L5.32 6.75H4.5a.75.75 0 0 1 0-1.5H9V3.75Zm1.5 1.5h3V3.75h-3v1.5Z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="!rows.length">
          <td :colspan="tableColumns.length" class="px-5 py-12 text-center text-slate-400">
            Không có danh mục nào phù hợp.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
