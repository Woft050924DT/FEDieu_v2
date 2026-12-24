// Tải toàn bộ trang từ API phân trang (tương thích giới hạn maxLimit = 100 của BE)
export async function fetchAllPages(fetchPage, { params = {}, limit = 100, maxPages = 10 } = {}) {
  const items = []
  let page = 1

  while (page <= maxPages) {
    const res = await fetchPage({ ...params, page, limit })
    if (res.error) {
      return { data: null, error: res.error, status: res.status }
    }
    const batch = Array.isArray(res.data?.data) ? res.data.data : []
    items.push(...batch)

    const totalPages = Number(res.data?.pagination?.totalPages) || 1
    if (page >= totalPages || batch.length === 0) break
    page += 1
  }

  return { data: items, error: null, status: 200 }
}
