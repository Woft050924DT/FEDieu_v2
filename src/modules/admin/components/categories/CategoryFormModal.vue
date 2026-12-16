<script setup>
import { computed, reactive, watch } from 'vue'
import { generateCategoryCode } from '../../../../stores/catalogStore.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  mode: { type: String, default: 'create' },
  initialData: { type: Object, default: () => ({}) },
  parentOptions: { type: Array, default: () => [] },
  error: { type: String, default: '' },
})

const emit = defineEmits(['close', 'submit'])

const form = reactive({
  name: '',
  code: '',
  note: '',
  parentId: '',
  icon: '◈',
  isActive: true,
})

watch(
  () => [props.open, props.initialData],
  () => {
    if (!props.open) return
    form.name = props.initialData?.name || ''
    form.code = props.initialData?.code || ''
    form.note = props.initialData?.note || ''
    form.parentId = props.initialData?.parentId || ''
    form.icon = props.initialData?.icon || '◈'
    form.isActive = props.initialData?.isActive ?? true
  },
  { immediate: true, deep: true }
)

const codePlaceholder = computed(() =>
  form.name.trim() ? generateCategoryCode(form.name) : 'DM-TRE'
)

const selectedParentDepth = computed(() => {
  if (!form.parentId) return 0
  const found = props.parentOptions.find((c) => c.id === form.parentId)
  return found ? found.depth + 1 : 0
})

function handleSubmit() {
  emit('submit', {
    name: form.name,
    code: form.code,
    note: form.note,
    parentId: form.parentId || null,
    icon: form.icon,
    isActive: form.isActive,
  })
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 grid place-items-center p-4"
    role="dialog"
    aria-modal="true"
    :aria-label="mode === 'create' ? 'Thêm danh mục' : 'Chỉnh sửa danh mục'"
  >
    <div class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]" @click="$emit('close')"></div>

    <form
      class="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
      @submit.prevent="handleSubmit"
    >
      <div class="flex items-center justify-between border-b border-slate-100 pb-4">
        <h3 class="text-lg font-semibold text-slate-900">
          {{ mode === 'create' ? 'Thêm danh mục mới' : 'Chỉnh sửa danh mục' }}
        </h3>
        <button
          type="button"
          class="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Đóng"
          @click="$emit('close')"
        >
          ✕
        </button>
      </div>

      <div class="mt-5 space-y-4">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-slate-700">Tên danh mục *</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="Ví dụ: Điếu tre chạm đồng"
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-slate-700">Mã danh mục</label>
          <input
            v-model="form.code"
            type="text"
            :placeholder="`Ví dụ: ${codePlaceholder} (để trống để tự tạo)`"
            class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-slate-700">Danh mục cha</label>
          <select
            v-model="form.parentId"
            class="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          >
            <option value="">— Không có (Danh mục gốc) —</option>
            <option v-for="opt in parentOptions" :key="opt.id" :value="opt.id">
              {{ '— '.repeat(opt.depth) }}{{ opt.name }}
            </option>
          </select>
          <p v-if="selectedParentDepth >= 3" class="mt-1.5 text-xs text-amber-600">
            Lưu ý: Danh mục này sẽ nằm ở cấp {{ selectedParentDepth + 1 }}. Khuyến nghị ≤ 3 cấp để menu trang bán hàng gọn đẹp nhất.
          </p>
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-slate-700">Ghi chú</label>
          <textarea
            v-model="form.note"
            rows="2"
            placeholder="Mô tả ngắn gọn về danh mục..."
            class="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          ></textarea>
        </div>

        <label class="flex cursor-pointer items-center gap-2.5 pt-1">
          <input
            v-model="form.isActive"
            type="checkbox"
            class="size-4 rounded border-slate-300 accent-orange-500"
          />
          <span class="text-sm text-slate-700">Hiển thị danh mục trên trang bán hàng</span>
        </label>

        <p v-if="error" class="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600">
          {{ error }}
        </p>
      </div>

      <div class="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          @click="$emit('close')"
        >
          Hủy
        </button>
        <button
          type="submit"
          class="rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          {{ mode === 'create' ? 'Tạo danh mục' : 'Lưu thay đổi' }}
        </button>
      </div>
    </form>
  </div>
</template>
