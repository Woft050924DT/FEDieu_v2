<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '../api/authApi.js'
import { setAuthSession } from '../../../stores/authStore.js'

const router = useRouter()

const name = ref('')
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''

  const cleanName = name.value.trim()
  const cleanUsername = username.value.trim()

  if (!cleanName) {
    errorMessage.value = 'Vui lòng nhập họ và tên.'
    return
  }
  if (cleanUsername.length < 3) {
    errorMessage.value = 'Tên đăng nhập phải có ít nhất 3 ký tự.'
    return
  }
  if (password.value.length < 8) {
    errorMessage.value = 'Mật khẩu phải có ít nhất 8 ký tự.'
    return
  }
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Mật khẩu xác nhận không khớp.'
    return
  }

  isLoading.value = true
  const { error } = await authApi.register({
    name: cleanName,
    username: cleanUsername,
    password: password.value,
  })

  if (error) {
    isLoading.value = false
    errorMessage.value = error
    return
  }

  // Tự động đăng nhập ngay sau khi tạo tài khoản thành công
  const loginRes = await authApi.login({
    username: cleanUsername,
    password: password.value,
  })
  isLoading.value = false

  if (loginRes.error) {
    router.push('/dang-nhap')
    return
  }

  setAuthSession(loginRes.data)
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
          <p class="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-orange-100">Thành viên Trung Vân</p>
          <h1 class="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">Tạo tài khoản mới</h1>
          <p class="mt-5 max-w-sm leading-7 text-orange-50">Đăng ký để đặt hàng nhanh hơn và theo dõi toàn bộ lịch sử đơn hàng của bạn.</p>
        </div>

        <p class="relative z-10 text-sm text-orange-100">© 2026 Điếu Cày Trung Vân. Chế tác thủ công Việt Nam.</p>
      </section>

      <section class="flex items-center justify-center px-5 py-10 sm:px-12 lg:px-14 xl:px-20">
        <div class="w-full max-w-md">
          <button type="button" class="mb-8 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600 lg:hidden" @click="router.push('/')">
            <span aria-hidden="true">←</span> Về cửa hàng
          </button>

          <div class="mb-8">
            <p class="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-500">Tài khoản khách hàng</p>
            <h2 class="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Đăng ký</h2>
            <p class="mt-2.5 text-slate-500">Điền thông tin bên dưới để tạo tài khoản mua sắm.</p>
          </div>

          <form class="space-y-4" @submit.prevent="handleSubmit">
            <div>
              <label for="name" class="mb-1.5 block text-sm font-semibold text-slate-700">Họ và tên</label>
              <input id="name" v-model="name" type="text" name="name" autocomplete="name" placeholder="Nguyễn Văn A" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
            </div>

            <div>
              <label for="username" class="mb-1.5 block text-sm font-semibold text-slate-700">Tên đăng nhập</label>
              <input id="username" v-model="username" type="text" name="username" autocomplete="username" placeholder="Tối thiểu 3 ký tự" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
            </div>

            <div>
              <label for="password" class="mb-1.5 block text-sm font-semibold text-slate-700">Mật khẩu</label>
              <div class="relative">
                <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" name="password" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-20 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
                <button type="button" class="absolute inset-y-0 right-3 px-2 text-sm font-semibold text-slate-400 hover:text-slate-700" :aria-label="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="showPassword = !showPassword">
                  {{ showPassword ? 'Ẩn' : 'Hiện' }}
                </button>
              </div>
            </div>

            <div>
              <label for="confirmPassword" class="mb-1.5 block text-sm font-semibold text-slate-700">Nhập lại mật khẩu</label>
              <input id="confirmPassword" v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" name="confirmPassword" autocomplete="new-password" placeholder="Nhập lại mật khẩu" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
            </div>

            <button type="submit" :disabled="isLoading" class="mt-2 w-full rounded-xl bg-orange-500 px-5 py-3.5 font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-wait disabled:opacity-70">
              {{ isLoading ? 'Đang tạo tài khoản...' : 'Đăng ký tài khoản' }}
            </button>
            <p v-if="errorMessage" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{{ errorMessage }}</p>
          </form>

          <p class="mt-7 text-center text-sm text-slate-500">
            Bạn đã có tài khoản?
            <RouterLink to="/dang-nhap" class="font-bold text-orange-600 hover:text-orange-700">Đăng nhập</RouterLink>
          </p>
        </div>
      </section>
    </div>
  </main>
</template>
