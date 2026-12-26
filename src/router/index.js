import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '../modules/admin/layouts/AdminLayout.vue'
import AdminCategoriesPage from '../modules/admin/pages/AdminCategoriesPage.vue'
import AdminCustomersPage from '../modules/admin/pages/AdminCustomersPage.vue'
import AdminDashboardPage from '../modules/admin/pages/AdminDashboardPage.vue'
import AdminLoginPage from '../modules/admin/pages/AdminLoginPage.vue'
import AdminOrdersPage from '../modules/admin/pages/AdminOrdersPage.vue'
import AdminProductionPage from '../modules/admin/pages/AdminProductionPage.vue'
import AdminProductsPage from '../modules/admin/pages/AdminProductsPage.vue'
import AdminPromotionsPage from '../modules/admin/pages/AdminPromotionsPage.vue'
import AdminStockHistoryPage from '../modules/admin/pages/AdminStockHistoryPage.vue'
import LoginPage from '../modules/auth/pages/LoginPage.vue'
import RegisterPage from '../modules/auth/pages/RegisterPage.vue'
import ProductDetailRoutePage from '../modules/products/pages/ProductDetailRoutePage.vue'
import AboutPage from '../modules/store/pages/AboutPage.vue'
import NotFoundPage from '../modules/store/pages/NotFoundPage.vue'
import OrderLookupPage from '../modules/store/pages/OrderLookupPage.vue'
import PolicyPage from '../modules/store/pages/PolicyPage.vue'
import StorePage from '../modules/store/pages/StorePage.vue'
import {
  clearAuthSession,
  isAdminUser,
  isAuthenticated,
  isExactAdmin,
  restoreAuthSession,
} from '../stores/authStore.js'
import { setUnauthorizedHandler } from '../services/apiClient.js'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'store', component: StorePage },
    { path: '/san-pham/:slug', name: 'product-detail', component: ProductDetailRoutePage },
    { path: '/gioi-thieu', name: 'about', component: AboutPage },
    { path: '/chinh-sach', name: 'policy', component: PolicyPage },
    { path: '/tra-cuu-don', name: 'order-lookup', component: OrderLookupPage },
    { path: '/dang-nhap', name: 'user-login', component: LoginPage },
    { path: '/dang-ky', name: 'user-register', component: RegisterPage },
    { path: '/admin/login', name: 'admin-login', component: AdminLoginPage },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAdmin: true },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: AdminDashboardPage,
          meta: { title: 'Tổng quan' },
        },
        {
          path: 'orders',
          name: 'admin-orders',
          component: AdminOrdersPage,
          meta: { title: 'Quản lý đơn hàng' },
        },
        {
          path: 'production',
          name: 'admin-production',
          component: AdminProductionPage,
          meta: { title: 'Sản xuất & nhập kho', requiresExactAdmin: true },
        },
        {
          path: 'stock-history',
          name: 'admin-stock-history',
          component: AdminStockHistoryPage,
          meta: { title: 'Sổ lịch sử kho', requiresExactAdmin: true },
        },
        {
          path: 'products',
          name: 'admin-products',
          component: AdminProductsPage,
          meta: { title: 'Quản lý sản phẩm', requiresExactAdmin: true },
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: AdminCategoriesPage,
          meta: { title: 'Quản lý danh mục', requiresExactAdmin: true },
        },
        {
          path: 'promotions',
          name: 'admin-promotions',
          component: AdminPromotionsPage,
          meta: { title: 'Chương trình giảm giá', requiresExactAdmin: true },
        },
        {
          path: 'customers',
          name: 'admin-customers',
          component: AdminCustomersPage,
          meta: { title: 'Quản lý khách hàng' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
  ],
})

router.beforeEach(async (to) => {
  await restoreAuthSession()

  if (to.meta.requiresAdmin) {
    if (!isAuthenticated.value) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    if (!isAdminUser.value) {
      return { name: 'store' }
    }
    if (to.meta.requiresExactAdmin && !isExactAdmin.value) {
      return { name: 'admin-dashboard' }
    }
  }

  if (to.name === 'admin-login' && isAdminUser.value) {
    return { name: 'admin-dashboard' }
  }

  if (['user-login', 'user-register'].includes(to.name) && isAuthenticated.value) {
    return { name: 'store' }
  }
})

setUnauthorizedHandler(() => {
  clearAuthSession()
  const current = router.currentRoute.value
  if (current.meta?.requiresAdmin && current.name !== 'admin-login') {
    router.replace({ name: 'admin-login', query: { redirect: current.fullPath } })
  }
})

export default router
