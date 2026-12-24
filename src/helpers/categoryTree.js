// Dựng bảng tra tập ID danh mục con (bao gồm chính nó) cho từng danh mục
export function buildCategoryDescendantsMap(categories = []) {
  const byParent = new Map()
  for (const cat of categories) {
    const key = cat.parentId || null
    if (!byParent.has(key)) byParent.set(key, [])
    byParent.get(key).push(cat.id)
  }

  function collect(rootId) {
    const result = new Set([rootId])
    const queue = [rootId]
    while (queue.length) {
      const current = queue.shift()
      for (const childId of byParent.get(current) || []) {
        if (!result.has(childId)) {
          result.add(childId)
          queue.push(childId)
        }
      }
    }
    return result
  }

  const map = new Map()
  for (const cat of categories) {
    map.set(cat.id, collect(cat.id))
  }
  return map
}

// Trả về đường dẫn tên đầy đủ từ danh mục gốc xuống danh mục hiện tại
export function buildCategoryPath(categoryMap, categoryId) {
  const parts = []
  const visited = new Set()
  let current = categoryMap.get(categoryId)
  while (current && !visited.has(current.id)) {
    visited.add(current.id)
    parts.unshift(current.name)
    current = current.parentId ? categoryMap.get(current.parentId) : null
  }
  return parts.join(' / ')
}
