<script setup>
defineProps({
  form: { type: Object, required: true },
})
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <header class="border-b border-slate-100 px-5 py-3">
      <h4 class="text-sm font-semibold text-slate-900">Thông tin sản phẩm</h4>
    </header>
    <div class="space-y-4 p-5">
      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">Tên sản phẩm *</label>
        <input
          v-model="form.name"
          type="text"
          placeholder="VD: Điếu tre chạm đồng Trung Vân"
          class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs font-medium text-slate-700">Mô tả</label>
        <textarea
          v-model="form.description"
          rows="3"
          placeholder="Mô tả chất liệu, kiểu dáng, lưu ý sử dụng..."
          class="w-full rounded-lg border border-slate-200 px-3 py-2 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
        ></textarea>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Chất liệu</label>
          <input
            v-model="form.material"
            type="text"
            placeholder="VD: Tre tự nhiên và đồng"
            class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
          />
        </div>
        <div>
          <label class="mb-1.5 block text-xs font-medium text-slate-700">Thương hiệu / Xuất xứ</label>
          <input
            v-model="form.origin"
            type="text"
            placeholder="Điếu Cày Trung Vân"
            class="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-900 outline-none transition focus:border-slate-400"
          />
        </div>
      </div>
    </div>
  </section>
</template>
