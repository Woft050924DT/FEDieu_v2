<script setup>
const currentYear = new Date().getFullYear();

const quickLinks = [
  { label: "Trang chủ", to: "/" },
  { label: "Tra cứu đơn hàng", to: "/tra-cuu-don" },
  { label: "Giới thiệu", to: "/gioi-thieu" },
  { label: "Chính sách cửa hàng", to: "/chinh-sach" },
];

const supportItems = [
  "Miễn phí vận chuyển cho đơn từ 500.000đ",
  "Kiểm tra hàng trước khi thanh toán (COD)",
  "Hỗ trợ đổi trả nếu sản phẩm nứt vỡ khi vận chuyển",
  "Tư vấn chọn điếu & phụ kiện qua Fanpage / Group",
];

const socialChannels = [
  {
    label: "Fanpage Facebook",
    href: "https://www.facebook.com/dieucaytrungvan/",
  },
  {
    label: "Group Facebook",
    href: "https://www.facebook.com/share/19HmDtMRvB/?mibextid=wwXIfr",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/dieucaytrungvan/",
  },
];
</script>

<template>
  <footer
    id="lien-he"
    class="border-t border-slate-200 bg-white text-slate-700"
  >
    <div class="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div class="space-y-3">
          <RouterLink to="/" class="inline-flex items-center gap-3">
            <img
              src="/image.png"
              alt="Điếu Cày Trung Vân"
              class="size-12 object-contain"
            />
            <span class="text-base font-bold text-slate-950"
              >Điếu Cày Trung Vân</span
            >
          </RouterLink>
          <p class="text-sm leading-6 text-slate-600">
            Chuyên điếu cày thủ công truyền thống: điếu tre, điếu nứa, điếu bát,
            điếu cối, điếu gỗ và phụ kiện chuẩn nghệ nhân.
          </p>
          <ul class="space-y-1.5 text-sm text-slate-600">
            <li>
              <span class="font-medium text-slate-800">Địa chỉ:</span> Hà Nội,
              Việt Nam
            </li>
            <li>
              <span class="font-medium text-slate-800">Hotline:</span>
              0397491105
            </li>
            <li>
              <span class="font-medium text-slate-800">Email:</span>
              <a
                href="mailto:dieucaytrungvan@gmail.com"
                class="ml-1 transition hover:text-orange-600 hover:underline"
              >
                htdat2711@gmail.com
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2
            class="text-sm font-semibold uppercase tracking-wide text-slate-950"
          >
            Liên kết nhanh
          </h2>
          <ul class="mt-4 space-y-2.5 text-sm">
            <li v-for="item in quickLinks" :key="item.to">
              <RouterLink
                :to="item.to"
                class="text-slate-600 transition hover:text-orange-600"
              >
                {{ item.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h2
            class="text-sm font-semibold uppercase tracking-wide text-slate-950"
          >
            Hỗ trợ khách hàng
          </h2>
          <ul class="mt-4 space-y-2.5 text-sm leading-6 text-slate-600">
            <li v-for="text in supportItems" :key="text">
              {{ text }}
            </li>
          </ul>
        </div>

        <div>
          <h2
            class="text-sm font-semibold uppercase tracking-wide text-slate-950"
          >
            Kênh chính thức
          </h2>
          <ul class="mt-4 space-y-2.5 text-sm">
            <li v-for="channel in socialChannels" :key="channel.label">
              <a
                :href="channel.href"
                target="_blank"
                rel="noopener noreferrer"
                class="text-slate-600 transition hover:text-orange-600 hover:underline"
              >
                {{ channel.label }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row"
      >
        <p>
          © {{ currentYear }} Điếu Cày Trung Vân. Tất cả các quyền được bảo lưu.
        </p>
        <p>Hộ kinh doanh Điếu Cày Trung Vân</p>
      </div>
    </div>
  </footer>
</template>
