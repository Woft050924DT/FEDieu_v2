export const PRODUCER_TYPE_LABELS = {
  in_house: 'Xưởng nhà tự làm',
  outsourced: 'Thuê thợ / gia công',
}

export const DEFAULT_PRODUCER_NAME = 'Xưởng Trung Vân'

export const BATCH_STATUS_CONFIG = {
  completed: {
    label: 'Đã nhập kho',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  cancelled: {
    label: 'Đã hủy',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
}

export const STOCK_MOVEMENT_TYPE_CONFIG = {
  production: {
    label: 'Nhập từ xưởng',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  production_cancel: {
    label: 'Hủy lô sản xuất',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  sale: {
    label: 'Xuất bán đơn hàng',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  order_cancel_return: {
    label: 'Hoàn kho hủy đơn',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  order_return_stock: {
    label: 'Nhận hàng hoàn',
    badgeClass: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  audit_adjust: {
    label: 'Điều chỉnh kiểm kê',
    badgeClass: 'border-purple-200 bg-purple-50 text-purple-700',
  },
  initial_stock: {
    label: 'Tồn kho khởi tạo',
    badgeClass: 'border-slate-200 bg-slate-100 text-slate-600',
  },
}

export const AUDIT_REASON_PRESETS = [
  'Kiểm kê thực tế chênh lệch',
  'Hàng lỗi / nứt vỡ khi bảo quản',
  'Hàng tặng khách / mẫu trưng bày',
  'Điều chỉnh nhập nhầm trước đó',
]

export function getTodayVnDateInput() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  return `${map.year}-${map.month}-${map.day}`
}

export function formatVnDateOnly(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export function previewWeightedAverageCost(oldStock, oldAvgCost, addedQty, addedUnitCost) {
  const qOld = Math.max(0, Number(oldStock) || 0)
  const cOld = Math.max(0, Number(oldAvgCost) || 0)
  const qNew = Math.max(0, Number(addedQty) || 0)
  const cNew = Math.max(0, Number(addedUnitCost) || 0)
  if (qNew <= 0) return Math.round(cOld)
  if (qOld <= 0 || cOld <= 0) return Math.round(cNew)
  return Math.round((qOld * cOld + qNew * cNew) / (qOld + qNew))
}
