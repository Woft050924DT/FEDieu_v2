// Hiển thị ngày giờ theo múi giờ Việt Nam (dd/MM/yyyy HH:mm)
export function formatDateTimeVN(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

// Chuyển Date / ISO sang chuỗi YYYY-MM-DDTHH:mm theo giờ VN cho input datetime-local
export function toVnDateTimeLocalInput(dateLike) {
  if (!dateLike) return ''
  const date = new Date(dateLike)
  if (Number.isNaN(date.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  const hour = map.hour === '24' ? '00' : map.hour
  return `${map.year}-${map.month}-${map.day}T${hour}:${map.minute}`
}

// Chuyển chuỗi từ input datetime-local (giờ VN) sang ISO có offset +07:00
export function fromVnDateTimeLocalInput(localStr) {
  if (!localStr || typeof localStr !== 'string') return ''
  const trimmed = localStr.trim()
  if (!trimmed) return ''
  const normalized = trimmed.length === 16 ? `${trimmed}:00` : trimmed
  return `${normalized}+07:00`
}
