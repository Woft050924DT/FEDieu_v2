<script setup>
defineProps({
  rows: { type: Array, required: true },
})

defineEmits(['toggle-collapse', 'toggle-active', 'move', 'add-child', 'edit', 'delete'])

const tableColumns = [
  { key: 'name', label: 'Danh mục', className: 'px-5 py-3 font-medium' },
  { key: 'slug', label: 'Đường dẫn', className: 'px-4 py-3 font-medium' },
  { key: 'products', label: 'Sản phẩm', className: 'px-4 py-3 text-center font-medium' },
  { key: 'status', label: 'Trạng thái', className: 'px-4 py-3 text-center font-medium' },
  { key: 'order', label: 'Thứ tự', className: 'px-4 py-3 text-center font-medium' },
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
            <div class="flex items-center gap-2" :style="{ paddingLeft: `${cat.depth * 24}px` }">
              <button
                v-if="cat.hasChildren"
                type="button"
                class="grid size-6 shrink-0 place-items-center rounded-md border border-slate-200 text-xs text-slate-500 hover:bg-slate-100"
                :aria-label="cat.isCollapsed ? 'Mở nhánh con' : 'Thu gọn nhánh con'"
                @click="$emit('toggle-collapse', cat.id)"
              >
                {{ cat.isCollapsed ? '+' : '−' }}
              </button>
              <span v-else class="inline-block w-6 shrink-0 text-center text-slate-300" aria-hidden="true">
                {{ cat.depth > 0 ? '└' : '•' }}
              </span>

              <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-orange-50 text-base">
                {{ cat.icon }}
              </span>

              <div class="min-w-0">
                <p class="truncate font-medium text-slate-900" :class="{ 'line-through text-slate-400': !cat.effectivelyActive }">
                  {{ cat.name }}
                </p>
                <p v-if="cat.depth > 0" class="text-[11px] text-slate-400">
                  Cấp {{ cat.depth + 1 }}
                </p>
              </div>
            </div>
          </td>

          <td class="px-4 py-3.5 font-mono text-xs text-slate-500">
            /{{ cat.slug }}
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

          <td class="px-4 py-3.5 text-center">
            <div class="inline-flex items-center gap-1">
              <button
                type="button"
                :disabled="cat.isFirstSibling"
                class="grid size-7 place-items-center rounded-lg border border-slate-200 text-xs text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                title="Đưa lên trên"
                aria-label="Đưa lên trên"
                @click="$emit('move', cat.id, 'up')"
              >
                ↑
              </button>
              <button
                type="button"
                :disabled="cat.isLastSibling"
                class="grid size-7 place-items-center rounded-lg border border-slate-200 text-xs text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                title="Đưa xuống dưới"
                aria-label="Đưa xuống dưới"
                @click="$emit('move', cat.id, 'down')"
              >
                ↓
              </button>
            </div>
          </td>

          <td class="px-5 py-3.5 text-right">
            <div class="inline-flex items-center gap-1.5">
              <button
                type="button"
                class="rounded-lg border border-orange-200 bg-orange-50/70 px-2.5 py-1.5 text-xs font-medium text-orange-700 transition hover:bg-orange-100"
                @click="$emit('add-child', cat.id)"
              >
                + Con
              </button>
              <button
                type="button"
                class="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                @click="$emit('edit', cat)"
              >
                Sửa
              </button>
              <button
                type="button"
                class="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                @click="$emit('delete', cat)"
              >
                Xóa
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
