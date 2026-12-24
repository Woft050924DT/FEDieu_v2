// Tập trung khai báo cấu hình hiển thị trạng thái dùng chung trong toàn bộ ứng dụng

export const PROMOTION_STATUS_CONFIG = {
  active: {
    label: 'Đang chạy',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dotClass: 'bg-emerald-500',
  },
  upcoming: {
    label: 'Sắp diễn ra',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
    dotClass: 'bg-sky-500',
  },
  ended: {
    label: 'Đã kết thúc',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-600',
    dotClass: 'bg-slate-400',
  },
  disabled: {
    label: 'Đã tắt',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
    dotClass: 'bg-amber-500',
  },
}
