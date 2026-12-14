import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '../modules/admin/layouts/AdminLayout.vue'
import AdminDashboardPage from '../modules/admin/pages/AdminDashboardPage.vue'
import AdminLoginPage from '../modules/admin/pages/AdminLoginPage.vue'
import AdminSectionPlaceholder from '../modules/admin/pages/AdminSectionPlaceholder.vue'
import LoginPage from '../modules/auth/pages/LoginPage.vue'
import StorePage from '../modules/store/pages/StorePage.vue'
import { isAdminUser, isAuthenticated, restoreAuthSession } from '../stores/authStore.js'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'store', component: StorePage },
    { path: '/dang-nhap', name: 'user-login', component: LoginPage },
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
          component: AdminSectionPlaceholder,
          meta: {
            title: 'Quản lý đơn hàng',
            phase: 'Phase 4',
            description: 'Danh sách đơn hàng, lọc theo trạng thái, xác nhận thanh toán và tự động hoàn tồn kho khi hủy đơn.',
          },
        },
        {
          path: 'products',
          name: 'admin-products',
          component: AdminSectionPlaceholder,
          meta: {
            title: 'Quản lý sản phẩm',
            phase: 'Phase 3',
            description: 'Thêm/sửa/ẩn sản phẩm, quản lý biến thể màu sắc & tồn kho đồng bộ trực tiếp sang giao diện khách hàng.',
          },
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: AdminSectionPlaceholder,
          meta: {
            title: 'Quản lý danh mục',
            phase: 'Phase 3',
            description: 'Thêm/sửa/sắp xếp thứ tự hiển thị danh mục sản phẩm trên Storefront.',
          },
        },
        {
          path: 'customers',
          name: 'admin-customers',
          component: AdminSectionPlaceholder,
          meta: {
            title: 'Quản lý khách hàng',
            phase: 'Phase 4',
            description: 'Tổng hợp danh sách khách hàng, số đơn đã đặt và tổng chi tiêu từ lịch sử đơn hàng.',
          },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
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
  }

  if (to.name === 'admin-login' && isAdminUser.value) {
    return { name: 'admin-dashboard' }
  }

  if (to.name === 'user-login' && isAuthenticated.value) {
    return { name: 'store' }
  }
})

export default router
