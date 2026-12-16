import { computed, ref } from 'vue'
import { products as initialProducts } from '../modules/products/data/products.js'

const STORAGE_CATEGORIES_KEY = 'dieu_catalog_categories_v1'
const STORAGE_PRODUCTS_KEY = 'dieu_catalog_products_v1'
export const LOW_STOCK_THRESHOLD = 5
export const MAX_PRODUCT_IMAGES = 5
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALL_CATEGORY_ID = '__all__'

export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function formatCurrency(price) {
  return `${new Intl.NumberFormat('vi-VN').format(price)}đ`
}

export function generateCategoryCode(name) {
  const slug = slugify(name)
  if (!slug) return 'DM'
  return `DM-${slug.toUpperCase()}`
}

function createSeedCategories() {
  return [
    {
      id: 'cat-1',
      name: 'Điếu tre',
      code: 'DM-TRE',
      note: 'Các dòng điếu cày làm từ tre già, tre gai tuyển chọn',
      slug: 'dieu-tre',
      parentId: null,
      icon: '♙',
      sortOrder: 0,
      isActive: true,
    },
    {
      id: 'cat-2',
      name: 'Điếu bát',
      code: 'DM-BAT',
      note: 'Điếu bát gốm sứ, men rạn cổ truyền thống',
      slug: 'dieu-bat',
      parentId: null,
      icon: '♘',
      sortOrder: 1,
      isActive: true,
    },
    {
      id: 'cat-3',
      name: 'Điếu cối',
      code: 'DM-COI',
      note: 'Điếu cối gọn nhẹ, tiện mang theo',
      slug: 'dieu-coi',
      parentId: null,
      icon: '♗',
      sortOrder: 2,
      isActive: true,
    },
    {
      id: 'cat-4',
      name: 'Điếu gỗ',
      code: 'DM-GO',
      note: 'Điếu gỗ quý chạm khắc thủ công',
      slug: 'dieu-go',
      parentId: null,
      icon: '♖',
      sortOrder: 3,
      isActive: true,
    },
    {
      id: 'cat-5',
      name: 'Điếu nứa',
      code: 'DM-NUA',
      note: 'Điếu nứa ống dài, kêu giòn, hút êm',
      slug: 'dieu-nua',
      parentId: null,
      icon: '♔',
      sortOrder: 4,
      isActive: true,
    },
  ]
}

function createSeedProducts(seedCategories) {
  const byName = new Map(seedCategories.map((c) => [c.name, c.id]))
  const sampleStocks = {
    1: [5, 0, 8, 3],
    2: 4,
    3: 12,
    4: 2,
    5: 15,
  }
  const sampleVariantPrices = {
    1: [250000, 250000, 280000, 300000],
  }

  return initialProducts.map((item) => {
    const hasVariants = Array.isArray(item.variants) && item.variants.length > 0
    const variants = hasVariants
      ? item.variants.map((v, idx) => ({
          id: `var-${item.id}-${idx + 1}`,
          name: v.name,
          imageIndex: typeof v.imageIndex === 'number' ? v.imageIndex : 0,
          price: sampleVariantPrices[item.id]?.[idx] ?? item.price,
          stock: sampleStocks[item.id]?.[idx] ?? 5,
        }))
      : []

    return {
      id: `prod-${item.id}`,
      name: item.name,
      slug: slugify(item.name),
      categoryId: byName.get(item.category) || seedCategories[0].id,
      price: item.price,
      stock: hasVariants ? 0 : (sampleStocks[item.id] ?? 10),
      variants,
      images: (item.images || []).slice(0, MAX_PRODUCT_IMAGES).map((img) => ({
        src: img.src,
        alt: img.alt || item.name,
      })),
      badge: item.badge || '',
      status: 'active',
      description: item.description || '',
      material: item.material || '',
      origin: item.origin || 'Điếu Cày Trung Vân',
      // Sản phẩm mẫu id 1 & 3 giả lập đã có đơn hàng để test quy tắc chặn xóa
      hasOrders: item.id === 1 || item.id === 3,
      updatedAt: new Date().toISOString(),
    }
  })
}

function loadFromStorage(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Bỏ qua dữ liệu localStorage hỏng và dùng dữ liệu mẫu
  }
  return fallbackFactory()
}

const seedCats = createSeedCategories()
const seedById = new Map(seedCats.map((c) => [c.id, c]))
const loadedCategories = loadFromStorage(STORAGE_CATEGORIES_KEY, () => seedCats).map((cat) => {
  const fallback = seedById.get(cat.id)
  return {
    ...cat,
    code: cat.code || fallback?.code || generateCategoryCode(cat.name),
    note: typeof cat.note === 'string' ? cat.note : (fallback?.note || ''),
  }
})
const categories = ref(loadedCategories)
const products = ref(loadFromStorage(STORAGE_PRODUCTS_KEY, () => createSeedProducts(seedCats)))

function persistCategories() {
  try {
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(categories.value))
  } catch {
    // Bỏ qua nếu vượt quota trình duyệt
  }
}

function persistProducts() {
  try {
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products.value))
  } catch {
    // Bỏ qua nếu vượt quota trình duyệt
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

// --- Category helpers ---

export function getCategoryById(id) {
  return categories.value.find((c) => c.id === id) || null
}

export function getDescendantCategoryIds(categoryId) {
  const result = []
  const queue = [categoryId]
  while (queue.length) {
    const current = queue.shift()
    for (const cat of categories.value) {
      if (cat.parentId === current) {
        result.push(cat.id)
        queue.push(cat.id)
      }
    }
  }
  return result
}

export function isCategoryEffectivelyActive(categoryId) {
  let current = getCategoryById(categoryId)
  const visited = new Set()
  while (current) {
    if (visited.has(current.id)) return false
    visited.add(current.id)
    if (!current.isActive) return false
    current = current.parentId ? getCategoryById(current.parentId) : null
  }
  return true
}

export function getCategoryPath(categoryId) {
  const names = []
  let current = getCategoryById(categoryId)
  const visited = new Set()
  while (current && !visited.has(current.id)) {
    visited.add(current.id)
    names.unshift(current.name)
    current = current.parentId ? getCategoryById(current.parentId) : null
  }
  return names.join(' / ')
}

export function countProductsInCategory(categoryId, includeDescendants = true) {
  const ids = new Set(includeDescendants ? [categoryId, ...getDescendantCategoryIds(categoryId)] : [categoryId])
  return products.value.filter((p) => ids.has(p.categoryId)).length
}

function buildTreeNodes(parentId = null, onlyActive = false, depth = 0) {
  return categories.value
    .filter((c) => (c.parentId || null) === parentId && (!onlyActive || c.isActive))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((cat) => {
      const children = buildTreeNodes(cat.id, onlyActive, depth + 1)
      return {
        ...cat,
        depth,
        effectivelyActive: isCategoryEffectivelyActive(cat.id),
        directProductCount: countProductsInCategory(cat.id, false),
        totalProductCount: countProductsInCategory(cat.id, true),
        children,
      }
    })
}

export function flattenCategoryTree(nodes, list = []) {
  for (const node of nodes) {
    list.push(node)
    if (node.children?.length) {
      flattenCategoryTree(node.children, list)
    }
  }
  return list
}

export const categoryTree = computed(() => buildTreeNodes(null, false))
export const activeCategoryTree = computed(() => buildTreeNodes(null, true))
export const flatCategories = computed(() => flattenCategoryTree(categoryTree.value))
export const flatActiveCategories = computed(() => flattenCategoryTree(activeCategoryTree.value))

// --- Product helpers ---

export function getProductTotalStock(product) {
  if (product.variants?.length) {
    return product.variants.reduce((sum, v) => sum + Math.max(0, Number(v.stock) || 0), 0)
  }
  return Math.max(0, Number(product.stock) || 0)
}

export function isProductOutOfStock(product) {
  return getProductTotalStock(product) <= 0
}

export function getProductPriceSummary(product) {
  if (product.variants?.length) {
    const prices = product.variants.map((v) => Math.max(0, Number(v.price) || 0))
    const positivePrices = prices.filter((p) => p > 0)
    if (!positivePrices.length) {
      return { isContact: true, min: 0, max: 0, label: 'Liên hệ' }
    }
    const min = Math.min(...positivePrices)
    const max = Math.max(...positivePrices)
    return {
      isContact: false,
      min,
      max,
      label: min === max ? formatCurrency(min) : `${formatCurrency(min)} – ${formatCurrency(max)}`,
    }
  }

  const price = Math.max(0, Number(product.price) || 0)
  if (price === 0) {
    return { isContact: true, min: 0, max: 0, label: 'Liên hệ' }
  }
  return { isContact: false, min: price, max: price, label: formatCurrency(price) }
}

export function formatUnitPrice(price) {
  const num = Math.max(0, Number(price) || 0)
  return num === 0 ? 'Liên hệ' : formatCurrency(num)
}

export const visibleStoreProducts = computed(() =>
  products.value.filter(
    (p) => p.status === 'active' && isCategoryEffectivelyActive(p.categoryId)
  )
)

export function getStoreProductsByCategory(categoryId) {
  if (!categoryId || categoryId === ALL_CATEGORY_ID) {
    return visibleStoreProducts.value
  }
  const allowedIds = new Set([categoryId, ...getDescendantCategoryIds(categoryId)])
  return visibleStoreProducts.value.filter((p) => allowedIds.has(p.categoryId))
}

export const lowStockItems = computed(() => {
  const alerts = []
  for (const product of products.value) {
    if (product.status !== 'active') continue
    if (product.variants?.length) {
      for (const variant of product.variants) {
        const stock = Math.max(0, Number(variant.stock) || 0)
        if (stock <= LOW_STOCK_THRESHOLD) {
          alerts.push({
            key: `${product.id}::${variant.id}`,
            productId: product.id,
            productName: product.name,
            variantId: variant.id,
            variantName: variant.name,
            image: product.images?.[variant.imageIndex]?.src || product.images?.[0]?.src || '',
            stock,
            severity: stock === 0 ? 'out' : 'low',
          })
        }
      }
    } else {
      const stock = Math.max(0, Number(product.stock) || 0)
      if (stock <= LOW_STOCK_THRESHOLD) {
        alerts.push({
          key: product.id,
          productId: product.id,
          productName: product.name,
          variantId: null,
          variantName: '',
          image: product.images?.[0]?.src || '',
          stock,
          severity: stock === 0 ? 'out' : 'low',
        })
      }
    }
  }
  return alerts.sort((a, b) => a.stock - b.stock)
})

// --- Category mutations ---

function ensureUniqueCategorySlug(name, excludeId = null) {
  const base = slugify(name) || 'danh-muc'
  let candidate = base
  let counter = 2
  while (categories.value.some((c) => c.slug === candidate && c.id !== excludeId)) {
    candidate = `${base}-${counter}`
    counter += 1
  }
  return candidate
}

function getSiblings(parentId) {
  return categories.value
    .filter((c) => (c.parentId || null) === (parentId || null))
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

function normalizeSiblingOrder(parentId) {
  const siblings = getSiblings(parentId)
  siblings.forEach((cat, idx) => {
    cat.sortOrder = idx
  })
}

export function createCategory({ name, code = '', note = '', parentId = null, icon = '◈', isActive = true }) {
  const trimmed = String(name || '').trim()
  if (!trimmed) return { error: 'Vui lòng nhập tên danh mục.' }

  const normalizedParent = parentId || null
  if (normalizedParent && !getCategoryById(normalizedParent)) {
    return { error: 'Danh mục cha không tồn tại.' }
  }

  const duplicate = categories.value.some(
    (c) => (c.parentId || null) === normalizedParent && c.name.toLowerCase() === trimmed.toLowerCase()
  )
  if (duplicate) {
    return { error: 'Tên danh mục đã tồn tại trong cùng cấp danh mục cha.' }
  }

  const normalizedCode = String(code || '').trim().toUpperCase() || generateCategoryCode(trimmed)
  const siblings = getSiblings(normalizedParent)
  const newCat = {
    id: generateId('cat'),
    name: trimmed,
    code: normalizedCode,
    note: String(note || '').trim(),
    slug: ensureUniqueCategorySlug(trimmed),
    parentId: normalizedParent,
    icon: String(icon || '◈').trim() || '◈',
    sortOrder: siblings.length,
    isActive: Boolean(isActive),
  }

  categories.value.push(newCat)
  persistCategories()
  return { data: newCat, error: null }
}

export function updateCategory(id, { name, code, note, parentId = null, icon, isActive }) {
  const target = getCategoryById(id)
  if (!target) return { error: 'Không tìm thấy danh mục.' }

  const trimmed = String(name || '').trim()
  if (!trimmed) return { error: 'Vui lòng nhập tên danh mục.' }

  const normalizedParent = parentId || null
  if (normalizedParent === id) {
    return { error: 'Không thể chọn chính danh mục này làm danh mục cha.' }
  }
  if (normalizedParent) {
    const descendants = getDescendantCategoryIds(id)
    if (descendants.includes(normalizedParent)) {
      return { error: 'Không thể chọn danh mục con làm danh mục cha (tránh vòng lặp).' }
    }
    if (!getCategoryById(normalizedParent)) {
      return { error: 'Danh mục cha không tồn tại.' }
    }
  }

  const duplicate = categories.value.some(
    (c) =>
      c.id !== id &&
      (c.parentId || null) === normalizedParent &&
      c.name.toLowerCase() === trimmed.toLowerCase()
  )
  if (duplicate) {
    return { error: 'Tên danh mục đã tồn tại trong cùng cấp danh mục cha.' }
  }

  const oldParent = target.parentId || null
  target.name = trimmed
  target.code = String(code || '').trim().toUpperCase() || target.code || generateCategoryCode(trimmed)
  if (typeof note === 'string') target.note = note.trim()
  target.slug = ensureUniqueCategorySlug(trimmed, id)
  target.icon = String(icon || target.icon || '◈').trim() || '◈'
  if (typeof isActive === 'boolean') target.isActive = isActive

  if (oldParent !== normalizedParent) {
    target.parentId = normalizedParent
    const newSiblings = getSiblings(normalizedParent).filter((c) => c.id !== id)
    target.sortOrder = newSiblings.length
    normalizeSiblingOrder(oldParent)
    normalizeSiblingOrder(normalizedParent)
  }

  persistCategories()
  return { data: target, error: null }
}

export function toggleCategoryActive(id) {
  const target = getCategoryById(id)
  if (!target) return { error: 'Không tìm thấy danh mục.' }
  target.isActive = !target.isActive
  persistCategories()
  return { data: target, error: null }
}

export function moveCategoryOrder(id, direction) {
  const target = getCategoryById(id)
  if (!target) return
  const siblings = getSiblings(target.parentId)
  const index = siblings.findIndex((c) => c.id === id)
  const swapIndex = direction === 'up' ? index - 1 : index + 1
  if (index === -1 || swapIndex < 0 || swapIndex >= siblings.length) return

  const tempOrder = siblings[index].sortOrder
  siblings[index].sortOrder = siblings[swapIndex].sortOrder
  siblings[swapIndex].sortOrder = tempOrder
  normalizeSiblingOrder(target.parentId)
  persistCategories()
}

export function deleteCategory(id) {
  const target = getCategoryById(id)
  if (!target) return { error: 'Không tìm thấy danh mục.' }

  const childCount = categories.value.filter((c) => c.parentId === id).length
  if (childCount > 0) {
    return {
      error: `Danh mục đang chứa ${childCount} danh mục con. Hãy chuyển hoặc xóa danh mục con trước, hoặc chọn Ẩn.`,
    }
  }

  const productCount = countProductsInCategory(id, false)
  if (productCount > 0) {
    return {
      error: `Danh mục đang có ${productCount} sản phẩm. Hãy chuyển sản phẩm sang danh mục khác trước, hoặc chọn Ẩn.`,
    }
  }

  const oldParent = target.parentId || null
  categories.value = categories.value.filter((c) => c.id !== id)
  normalizeSiblingOrder(oldParent)
  persistCategories()
  return { error: null }
}

// --- Product mutations ---

export function getProductById(id) {
  return products.value.find((p) => p.id === id) || null
}

function ensureUniqueProductSlug(name, excludeId = null) {
  const base = slugify(name) || 'san-pham'
  let candidate = base
  let counter = 2
  while (products.value.some((p) => p.slug === candidate && p.id !== excludeId)) {
    candidate = `${base}-${counter}`
    counter += 1
  }
  return candidate
}

function validateProductPayload(payload) {
  const errors = {}
  const name = String(payload.name || '').trim()
  if (!name) errors.name = 'Vui lòng nhập tên sản phẩm.'

  if (!payload.categoryId || !getCategoryById(payload.categoryId)) {
    errors.categoryId = 'Vui lòng chọn danh mục hợp lệ.'
  }

  const badge = String(payload.badge || '').trim()
  if (badge.length > 30) {
    errors.badge = 'Nhãn sản phẩm tối đa 30 ký tự.'
  }

  const images = Array.isArray(payload.images) ? payload.images : []
  if (images.length > MAX_PRODUCT_IMAGES) {
    errors.images = `Tối đa ${MAX_PRODUCT_IMAGES} ảnh cho mỗi sản phẩm.`
  }
  if (payload.status === 'active' && images.length === 0) {
    errors.images = 'Sản phẩm đang bán phải có ít nhất 1 hình ảnh.'
  }

  const hasVariants = Boolean(payload.hasVariants)
  if (!hasVariants) {
    const price = Number(payload.price)
    const stock = Number(payload.stock)
    if (!Number.isInteger(price) || price < 0) {
      errors.price = 'Giá bán phải là số nguyên không âm (≥ 0).'
    }
    if (!Number.isInteger(stock) || stock < 0) {
      errors.stock = 'Tồn kho phải là số nguyên không âm (≥ 0).'
    }
  } else {
    const variants = Array.isArray(payload.variants) ? payload.variants : []
    if (variants.length === 0) {
      errors.variants = 'Vui lòng thêm ít nhất 1 phân loại hoặc tắt chế độ phân loại.'
    } else {
      const seenNames = new Set()
      const variantErrors = []
      variants.forEach((v, idx) => {
        const vName = String(v.name || '').trim()
        const vPrice = Number(v.price)
        const vStock = Number(v.stock)
        if (!vName) {
          variantErrors.push(`Phân loại #${idx + 1}: chưa nhập tên.`)
        } else if (seenNames.has(vName.toLowerCase())) {
          variantErrors.push(`Phân loại "${vName}" bị trùng tên.`)
        } else {
          seenNames.add(vName.toLowerCase())
        }
        if (!Number.isInteger(vPrice) || vPrice < 0) {
          variantErrors.push(`Phân loại "${vName || `#${idx + 1}`}": giá phải là số nguyên ≥ 0.`)
        }
        if (!Number.isInteger(vStock) || vStock < 0) {
          variantErrors.push(`Phân loại "${vName || `#${idx + 1}`}": tồn kho phải là số nguyên ≥ 0.`)
        }
      })
      if (variantErrors.length) {
        errors.variants = variantErrors[0]
      }
    }
  }

  return errors
}

function normalizeProductData(payload, existingId = null) {
  const images = (payload.images || []).slice(0, MAX_PRODUCT_IMAGES).map((img) => ({
    src: img.src,
    alt: String(img.alt || payload.name || '').trim(),
  }))

  const hasVariants = Boolean(payload.hasVariants)
  const variants = hasVariants
    ? (payload.variants || []).map((v) => ({
        id: v.id || generateId('var'),
        name: String(v.name || '').trim(),
        imageIndex:
          typeof v.imageIndex === 'number' && v.imageIndex >= 0 && v.imageIndex < images.length
            ? v.imageIndex
            : 0,
        price: Math.max(0, Math.trunc(Number(v.price) || 0)),
        stock: Math.max(0, Math.trunc(Number(v.stock) || 0)),
      }))
    : []

  return {
    name: String(payload.name || '').trim(),
    slug: ensureUniqueProductSlug(payload.name, existingId),
    categoryId: payload.categoryId,
    price: hasVariants ? 0 : Math.max(0, Math.trunc(Number(payload.price) || 0)),
    stock: hasVariants ? 0 : Math.max(0, Math.trunc(Number(payload.stock) || 0)),
    variants,
    images,
    badge: String(payload.badge || '').trim().slice(0, 30),
    status: payload.status === 'hidden' ? 'hidden' : 'active',
    description: String(payload.description || '').trim(),
    material: String(payload.material || '').trim(),
    origin: String(payload.origin || '').trim() || 'Điếu Cày Trung Vân',
    updatedAt: new Date().toISOString(),
  }
}

export function createProduct(payload) {
  const errors = validateProductPayload(payload)
  if (Object.keys(errors).length) return { errors }

  const product = {
    id: generateId('prod'),
    hasOrders: false,
    ...normalizeProductData(payload),
  }
  products.value.unshift(product)
  persistProducts()
  return { data: product, errors: null }
}

export function updateProduct(id, payload) {
  const index = products.value.findIndex((p) => p.id === id)
  if (index === -1) return { errors: { form: 'Không tìm thấy sản phẩm.' } }

  const errors = validateProductPayload(payload)
  if (Object.keys(errors).length) return { errors }

  const existing = products.value[index]
  const updated = {
    ...existing,
    ...normalizeProductData(payload, id),
  }
  products.value[index] = updated
  persistProducts()
  return { data: updated, errors: null }
}

export function toggleProductStatus(id) {
  const target = getProductById(id)
  if (!target) return { error: 'Không tìm thấy sản phẩm.' }

  if (target.status === 'hidden' && (!target.images || target.images.length === 0)) {
    return { error: 'Không thể chuyển sang Đang bán vì sản phẩm chưa có hình ảnh.' }
  }

  target.status = target.status === 'active' ? 'hidden' : 'active'
  target.updatedAt = new Date().toISOString()
  persistProducts()
  return { data: target, error: null }
}

export function updateProductStockQuick(id, stockPayload) {
  const target = getProductById(id)
  if (!target) return { error: 'Không tìm thấy sản phẩm.' }

  if (target.variants?.length) {
    for (const variant of target.variants) {
      if (variant.id in stockPayload) {
        const nextStock = Number(stockPayload[variant.id])
        if (!Number.isInteger(nextStock) || nextStock < 0) {
          return { error: `Tồn kho của "${variant.name}" phải là số nguyên ≥ 0.` }
        }
        variant.stock = nextStock
      }
    }
  } else {
    const nextStock = Number(stockPayload.stock)
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      return { error: 'Tồn kho phải là số nguyên ≥ 0.' }
    }
    target.stock = nextStock
  }

  target.updatedAt = new Date().toISOString()
  persistProducts()
  return { data: target, error: null }
}

export function deleteProduct(id) {
  const target = getProductById(id)
  if (!target) return { error: 'Không tìm thấy sản phẩm.' }

  if (target.hasOrders) {
    return {
      error: 'Sản phẩm đã phát sinh đơn hàng nên không thể xóa hẳn. Vui lòng chuyển sang trạng thái Ẩn.',
    }
  }

  products.value = products.value.filter((p) => p.id !== id)
  persistProducts()
  return { error: null }
}

export function resetCatalogDemoData() {
  const freshCats = createSeedCategories()
  categories.value = freshCats
  products.value = createSeedProducts(freshCats)
  persistCategories()
  persistProducts()
}

export function useCatalogStore() {
  return {
    categories,
    products,
    categoryTree,
    activeCategoryTree,
    flatCategories,
    flatActiveCategories,
    visibleStoreProducts,
    lowStockItems,
    getCategoryById,
    getDescendantCategoryIds,
    isCategoryEffectivelyActive,
    getCategoryPath,
    countProductsInCategory,
    getProductById,
    getProductTotalStock,
    isProductOutOfStock,
    getProductPriceSummary,
    getStoreProductsByCategory,
    createCategory,
    updateCategory,
    toggleCategoryActive,
    moveCategoryOrder,
    deleteCategory,
    createProduct,
    updateProduct,
    toggleProductStatus,
    updateProductStockQuick,
    deleteProduct,
    resetCatalogDemoData,
  }
}
