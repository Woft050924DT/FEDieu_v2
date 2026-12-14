<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '../api/authApi.js'
import { setAuthSession } from '../../../stores/authStore.js'

const router = useRouter()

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

  setAuthSession(data)
  router.push('/')
}
</script>

<template>
  <main class="min-h-screen bg-[#f7f7f5] p-4 sm:p-8">
    <div class="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-slate-200/60 sm:min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <section class="relative hidden overflow-hidden bg-orange-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div class="absolute -right-28 -top-28 size-96 rounded-full border border-white/20"></div>
        <div class="absolute -right-12 -top-12 size-64 rounded-full border border-white/20"></div>
        <div class="absolute -bottom-36 -left-24 size-96 rounded-full bg-orange-400/60"></div>

        <button type="button" class="relative z-10 flex w-fit items-center gap-3" aria-label="Về cửa hàng Điếu Cày Trung Vân" @click="router.push('/')">
          <img src="/image.png" alt="Điếu Cày Trung Vân" class="size-12 rounded-2xl bg-white p-1 object-contain" />
          <span class="text-2xl font-extrabold tracking-tight">Điếu Cày <span class="text-orange-100">Trung Vân</span></span>
        </button>

        <div class="relative z-10 max-w-md pb-10">
          <div class="mb-7 grid size-16 place-items-center rounded-2xl bg-white/15 text-3xl backdrop-blur-sm">✦</div>
          <p class="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-orange-100">Thủ công tinh xảo</p>
          <h1 class="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">Chào bạn quay trở lại!</h1>
          <p class="mt-5 max-w-sm leading-7 text-orange-50">Đăng nhập để khám phá bộ sưu tập Điếu Cày Trung Vân và theo dõi đơn hàng dễ dàng.</p>
        </div>

        <p class="relative z-10 text-sm text-orange-100">© 2026 Điếu Cày Trung Vân. Chế tác thủ công Việt Nam.</p>
      </section>

      <section class="flex items-center justify-center px-5 py-10 sm:px-12 lg:px-14 xl:px-20">
        <div class="w-full max-w-md">
          <button type="button" class="mb-10 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600 lg:hidden" @click="router.push('/')">
            <span aria-hidden="true">←</span> Về cửa hàng
          </button>

          <div class="mb-9">
            <p class="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-500">Tài khoản khách hàng</p>
            <h2 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Đăng nhập</h2>
            <p class="mt-3 text-slate-500">Chào mừng bạn trở lại. Nhập thông tin để tiếp tục.</p>
          </div>

          <form class="space-y-5" @submit.prevent="handleSubmit">
            <div>
              <label for="username" class="mb-2 block text-sm font-semibold text-slate-700">Tên đăng nhập</label>
              <input id="username" v-model="username" type="text" name="username" autocomplete="username" placeholder="Nhập tên đăng nhập" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
            </div>

            <div>
              <div class="mb-2 flex items-center justify-between gap-3">
                <label for="password" class="block text-sm font-semibold text-slate-700">Mật khẩu</label>
                <a href="#quen-mat-khau" class="text-sm font-semibold text-orange-600 hover:text-orange-700">Quên mật khẩu?</a>
              </div>
              <div class="relative">
                <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" name="password" autocomplete="current-password" placeholder="Nhập mật khẩu" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 pr-20 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
                <button type="button" class="absolute inset-y-0 right-3 px-2 text-sm font-semibold text-slate-400 hover:text-slate-700" :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="showPassword = !showPassword">
                  {{ showPassword ? 'Ẩn' : 'Hiện' }}
                </button>
              </div>
            </div>

            <button type="submit" :disabled="isLoading" class="w-full rounded-xl bg-orange-500 px-5 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-wait disabled:opacity-70">
              {{ isLoading ? 'Đang đăng nhập...' : 'Đăng nhập' }}
            </button>
            <p v-if="errorMessage" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{{ errorMessage }}</p>
          </form>

          <p class="mt-8 text-center text-sm text-slate-500">
            Bạn chưa có tài khoản?
            <a href="#dang-ky" class="font-bold text-orange-600 hover:text-orange-700">Đăng ký ngay</a>
          </p>
        </div>
      </section>
    </div>
  </main>
</template>
