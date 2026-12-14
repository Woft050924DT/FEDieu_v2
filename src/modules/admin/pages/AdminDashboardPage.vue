<script setup>
import { computed } from "vue";
import { formatPrice, products } from "../../products/data/products.js";
import { useAuthStore } from "../../../stores/authStore.js";
import AdminKpiCard from "../components/AdminKpiCard.vue";

const { currentUser } = useAuthStore();

// Dữ liệu đơn hàng mẫu cho Phase 2 (sẽ thay bằng orderStore ở Phase 4)
const recentOrders = [
  {
    code: "TV842910",
    customerName: "Nguyễn Minh Tuấn",
    phone: "0912 345 678",
    itemSummary: "Điếu tre chạm đồng Trung Vân (Màu Cafe) × 1",
    total: 250000,
    status: "pending",
    createdAt: "Hôm nay, 14:20",
  },
  {
    code: "TV842874",
    customerName: "Trần Đức Anh",
    phone: "0987 654 321",
    itemSummary: "Điếu cối thủ công × 1",
    total: 520000,
    status: "pending",
    createdAt: "Hôm nay, 11:05",
  },
  {
    code: "TV842815",
    customerName: "Lê Hoàng Nam",
    phone: "0934 222 888",
    itemSummary: "Điếu gỗ chạm khắc × 2",
    total: 900000,
    status: "shipping",
    createdAt: "Hôm qua, 16:40",
  },
  {
    code: "TV842760",
    customerName: "Phạm Văn Hùng",
    phone: "0905 111 999",
    itemSummary: "Điếu bát họa tiết × 1",
    total: 390000,
    status: "completed",
    createdAt: "Hôm qua, 09:15",
  },
  {
    code: "TV842712",
    customerName: "Vũ Quang Huy",
    phone: "0978 444 555",
    itemSummary: "Điếu tre chạm đồng Trung Vân (Màu Đen) × 2",
    total: 500000,
    status: "completed",
    createdAt: "12/12/2026",
  },
];

const statusConfig = {
  pending: {
    label: "Chờ xác nhận",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  confirmed: {
    label: "Đã xác nhận",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  shipping: {
    label: "Đang giao",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  completed: {
    label: "Hoàn thành",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  cancelled: {
    label: "Đã hủy",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

const completedRevenue = computed(() =>
  recentOrders
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + order.total, 0),
);

const pendingCount = computed(
  () => recentOrders.filter((order) => order.status === "pending").length,
);

const activeProductsCount = computed(
  () => products.filter((product) => product.inStock !== false).length,
);

const lowStockCount = computed(
  () => products.filter((product) => product.inStock === false).length,
);
</script>

<template>
  <div class="space-y-6">
    <!-- 4 KPI Cards -->
    <section
      class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Chỉ số tổng quan"
    >
      <AdminKpiCard
        label="Doanh thu thực nhận"
        :value="formatPrice(completedRevenue)"
        hint="Chỉ tính các đơn đã hoàn thành"
        accent="emerald"
      />
      <AdminKpiCard
        label="Đơn chờ xác nhận"
        :value="pendingCount"
        hint="Cần gọi điện chốt đơn với khách"
        accent="amber"
      />
      <AdminKpiCard
        label="Sản phẩm đang bán"
        :value="activeProductsCount"
        hint="Đang hiển thị trên Storefront"
        accent="orange"
      />
      <AdminKpiCard
        label="Tạm hết hàng"
        :value="lowStockCount"
        hint="Sản phẩm cần nhập thêm tồn kho"
        accent="rose"
      />
    </section>

    <!-- Main 2-column content -->
    <div class="grid gap-6 xl:grid-cols-3">
      <!-- Recent Orders -->
      <section
        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs xl:col-span-2"
      >
        <header
          class="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6"
        >
          <div>
            <h3 class="text-base font-extrabold text-slate-900">
              Đơn hàng mới nhất
            </h3>
            <p class="text-xs text-slate-500">
              Ưu tiên xử lý các đơn đang ở trạng thái Chờ xác nhận
            </p>
          </div>
          <RouterLink
            to="/admin/orders"
            class="text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            Xem tất cả →
          </RouterLink>
        </header>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px] text-left text-sm">
            <thead
              class="border-b border-slate-100 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              <tr>
                <th class="px-5 py-3">Mã đơn</th>
                <th class="px-5 py-3">Khách hàng</th>
                <th class="px-5 py-3">Sản phẩm</th>
                <th class="px-5 py-3 text-right">Tổng tiền</th>
                <th class="px-5 py-3 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr
                v-for="order in recentOrders"
                :key="order.code"
                class="transition hover:bg-slate-50/60"
              >
                <td class="px-5 py-3.5 font-bold text-slate-900">
                  #{{ order.code }}
                  <p class="mt-0.5 text-xs font-normal text-slate-400">
                    {{ order.createdAt }}
                  </p>
                </td>
                <td class="px-5 py-3.5">
                  <p class="font-semibold text-slate-800">
                    {{ order.customerName }}
                  </p>
                  <p class="text-xs text-slate-500">{{ order.phone }}</p>
                </td>
                <td
                  class="max-w-[220px] truncate px-5 py-3.5 text-slate-600"
                  :title="order.itemSummary"
                >
                  {{ order.itemSummary }}
                </td>
                <td class="px-5 py-3.5 text-right font-bold text-slate-900">
                  {{ formatPrice(order.total) }}
                </td>
                <td class="px-5 py-3.5 text-right">
                  <span
                    class="inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold"
                    :class="statusConfig[order.status]?.className"
                  >
                    {{ statusConfig[order.status]?.label }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Products Overview -->
      <section
        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <header
          class="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4"
        >
          <div>
            <h3 class="text-base font-extrabold text-slate-900">
              Sản phẩm trên cửa hàng
            </h3>
            <p class="text-xs text-slate-500">
              Tổng {{ products.length }} mẫu hiện có
            </p>
          </div>
          <RouterLink
            to="/admin/products"
            class="text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            Quản lý →
          </RouterLink>
        </header>

        <ul class="divide-y divide-slate-100">
          <li
            v-for="product in products"
            :key="product.id"
            class="flex items-center gap-3.5 px-5 py-3.5"
          >
            <img
              :src="product.images[0]?.src"
              :alt="product.name"
              class="size-12 shrink-0 rounded-xl bg-orange-50 object-cover"
              @error="$event.target.style.display = 'none'"
            />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-bold text-slate-900">
                {{ product.name }}
              </p>
              <p class="mt-0.5 text-xs text-slate-500">
                {{ product.category }}
                <span v-if="product.variants?.length">
                  · {{ product.variants.length }} màu</span
                >
              </p>
            </div>
            <div class="shrink-0 text-right">
              <p class="text-sm font-bold text-orange-600">
                {{ formatPrice(product.price) }}
              </p>
              <span class="text-[11px] font-semibold text-emerald-600">
                {{ product.inStock === false ? "Hết hàng" : "Còn hàng" }}
              </span>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
