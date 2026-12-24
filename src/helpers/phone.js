export const VN_PHONE_REGEX = /^0[35789]\d{8}$/

export function normalizeVnPhone(raw) {
  return String(raw || '')
    .trim()
    .replace(/[\s.-]+/g, '')
    .replace(/^\+84/, '0')
    .replace(/^84(?=\d{9}$)/, '0')
}

export function isValidVnPhone(raw) {
  return VN_PHONE_REGEX.test(normalizeVnPhone(raw))
}
