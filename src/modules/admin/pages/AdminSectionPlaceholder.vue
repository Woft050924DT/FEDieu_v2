<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="mx-auto max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
    <span class="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-600">
      {{ route.meta.phase || 'Sắp triển khai' }}
    </span>
    <h2 class="mt-4 text-2xl font-extrabold text-slate-900">{{ route.meta.title || 'Đang phát triển' }}</h2>
    <p class="mt-2 text-sm leading-6 text-slate-500">
      {{ route.meta.description || 'Màn hình này đã được gắn sẵn route và khung AdminLayout, sẵn sàng hoàn thiện ở Phase tiếp theo.' }}
    </p>
    <RouterLink
      to="/admin"
      class="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
    >
      ← Quay lại Tổng quan
    </RouterLink>
  </section>
</template>
