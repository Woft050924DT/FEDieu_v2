<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '../../auth/api/authApi.js'
import { clearAuthSession, setAuthSession } from '../../../stores/authStore.js'

const router = useRouter()
const route = useRoute()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  isLoading.value = true

  const { data, error } = await authApi.login({
    username: username.value,
    password: password.value,
  })

  isLoading.value = false

  if (error) {
    errorMessage.value = error
    return
  }

  if (!['admin', 'staff'].includes(data?.user?.role)) {
    await authApi.logout()
    clearAuthSession()
    errorMessage.value = 'Tài khoản này không có quyền truy cập trang quản trị.'
    return
  }

  setAuthSession(data)
  const rawRedirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  const redirectPath =
    rawRedirect.startsWith('/admin') && !rawRedirect.startsWith('//') ? rawRedirect : '/admin'
  router.replace(redirectPath)
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-slate-950 p-4 text-slate-100">
    <section class="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
      <div class="mb-8 text-center">
        <img src="/image.png" alt="Điếu Cày Trung Vân" class="mx-auto size-16 object-contain" />
        <p class="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-orange-400">Admin Portal</p>
        <h1 class="mt-2 text-2xl font-extrabold text-white">Đăng nhập quản trị</h1>
        <p class="mt-2 text-sm text-slate-400">Chỉ dành cho quản trị viên và nhân viên Điếu Cày Trung Vân.</p>
      </div>

      <form class="space-y-5" @submit.prevent="handleSubmit">
        <div>
          <label for="admin-username" class="mb-2 block text-sm font-semibold text-slate-200">Tài khoản quản trị</label>
          <input
            id="admin-username"
            v-model="username"
            type="text"
            autocomplete="username"
            required
            placeholder="Nhập tên đăng nhập"
            class="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30"
          />
        </div>

        <div>
          <label for="admin-password" class="mb-2 block text-sm font-semibold text-slate-200">Mật khẩu</label>
          <div class="relative">
            <input
              id="admin-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              required
              placeholder="Nhập mật khẩu"
              class="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 pr-16 text-white outline-none transition placeholder:text-slate-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30"
            />
            <button
              type="button"
              class="absolute inset-y-0 right-3 px-2 text-xs font-semibold text-slate-400 hover:text-white"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Ẩn' : 'Hiện' }}
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full rounded-xl bg-orange-500 px-5 py-3.5 font-bold text-white transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-60"
        >
          {{ isLoading ? 'Đang xác thực...' : 'Đăng nhập Admin' }}
        </button>

        <p v-if="errorMessage" role="alert" class="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {{ errorMessage }}
        </p>
      </form>
    </section>
  </main>
</template>
