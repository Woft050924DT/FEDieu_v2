<script setup>
import { ref } from 'vue'
import { authApi } from './modules/auth/api/authApi.js'
import LoginPage from './modules/auth/pages/LoginPage.vue'
import StorePage from './modules/store/pages/StorePage.vue'
import { setAccessToken } from './services/apiClient.js'

const currentPage = ref('store')
const currentUser = ref(null)

function handleLoginSuccess(session) {
  setAccessToken(session.accessToken)
  currentUser.value = session.user
  currentPage.value = 'store'
}

async function handleLogout() {
  const { error } = await authApi.logout()
  if (error) return

  setAccessToken(null)
  currentUser.value = null
  currentPage.value = 'login'
}
</script>

<template>
  <LoginPage
    v-if="currentPage === 'login'"
    @go-to-store="currentPage = 'store'"
    @login-success="handleLoginSuccess"
  />
  <StorePage
    v-else
    :user="currentUser"
    @open-login="currentPage = 'login'"
    @logout="handleLogout"
  />
</template>
