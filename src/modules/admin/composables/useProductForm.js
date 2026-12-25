import { computed, reactive, ref } from 'vue'
import { useAdminProducts } from './useAdminProducts.js'

export function useProductForm({ getProductId, getCategories }) {
  const { loading, submitting, fetchProductDetail, createProduct, updateProduct } =
    useAdminProducts()

  const isEditMode = computed(() => Boolean(getProductId()))
  const existingProduct = ref(null)
  const loadError = ref('')
  const errors = ref({})
  const removeImagePrompt = ref(null)
  let requestSeq = 0

  const form = reactive({
    name: '',
    categoryId: '',
    description: '',
    material: '',
    origin: 'Điếu Cày Trung Vân',
    badge: '',
    status: 'active',
    images: [],
    hasVariants: false,
    price: 0,
    stock: 10,
    variants: [],
  })

  const productPromotions = computed(() =>
    Array.isArray(existingProduct.value?.promotions) ? existingProduct.value.promotions : [],
  )

  function resetForm() {
    errors.value = {}
    loadError.value = ''
    existingProduct.value = null
    form.name = ''
    form.categoryId = getCategories()[0]?.id || ''
    form.description = ''
    form.material = ''
    form.origin = 'Điếu Cày Trung Vân'
    form.badge = ''
    form.status = 'active'
    form.images = []
    form.hasVariants = false
    form.price = 0
    form.stock = 10
    form.variants = []
  }

  async function initForm() {
    const seq = ++requestSeq
    resetForm()

    const productId = getProductId()
    if (!productId) return

    const { data, error } = await fetchProductDetail(productId)
    if (seq !== requestSeq) return

    if (!data) {
      loadError.value = error || 'Không tìm thấy sản phẩm này.'
      return
    }

    existingProduct.value = data
    form.name = data.name
    form.categoryId = data.categoryId
    form.description = data.description || ''
    form.material = data.material || ''
    form.origin = data.origin || 'Điếu Cày Trung Vân'
    form.badge = data.badge || ''
    form.status = data.status || 'active'
    form.images = (data.images || []).map((img) => ({ ...img }))
    form.hasVariants = Boolean(data.variants?.length)
    form.price = data.price || 0
    form.stock = data.stock || 0
    form.variants = (data.variants || []).map((v) => ({ ...v }))
  }

  function handleToggleVariants(enabled) {
    form.hasVariants = enabled
    if (enabled && form.variants.length === 0) {
      form.variants.push({
        id: '',
        name: '',
        imageIndex: 0,
        price: Math.max(0, Number(form.price) || 0),
        stock: Math.max(0, Number(form.stock) || 0),
      })
    }
  }

  function addVariantRow() {
    form.variants.push({
      id: '',
      name: '',
      imageIndex: Math.min(form.variants.length, Math.max(0, form.images.length - 1)),
      price: 0,
      stock: 0,
    })
  }

  function removeVariantRow(index) {
    form.variants.splice(index, 1)
  }

  function addImages(newImages) {
    form.images.push(...newImages)
    if (errors.value.images) delete errors.value.images
  }

  function moveImage(index, direction) {
    const targetIndex = direction === 'left' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= form.images.length) return
    const swapped = [...form.images]
    const temp = swapped[index]
    swapped[index] = swapped[targetIndex]
    swapped[targetIndex] = temp
    form.images = swapped

    form.variants.forEach((v) => {
      if (v.imageIndex === index) v.imageIndex = targetIndex
      else if (v.imageIndex === targetIndex) v.imageIndex = index
    })
  }

  function requestRemoveImage(index) {
    const affected = form.hasVariants
      ? form.variants
          .filter((v) => v.imageIndex === index)
          .map((v) => v.name || 'Phân loại chưa đặt tên')
      : []

    if (affected.length > 0) {
      removeImagePrompt.value = { index, affectedVariants: affected }
      return
    }
    performRemoveImage(index)
  }

  function performRemoveImage(index) {
    form.images.splice(index, 1)
    form.variants.forEach((v) => {
      if (v.imageIndex === index) v.imageIndex = 0
      else if (v.imageIndex > index) v.imageIndex -= 1
    })
    removeImagePrompt.value = null
  }

  function validateForm() {
    const nextErrors = {}
    if (!String(form.name || '').trim()) {
      nextErrors.form = 'Vui lòng nhập tên sản phẩm.'
      return nextErrors
    }
    if (!form.categoryId) {
      nextErrors.form = 'Vui lòng chọn danh mục cho sản phẩm.'
      return nextErrors
    }
    if (form.status === 'active' && form.images.length === 0) {
      nextErrors.images = 'Sản phẩm đang bán phải có ít nhất 1 hình ảnh.'
    }

    if (!form.hasVariants) {
      const price = Number(form.price)
      const stock = Number(form.stock)
      if (!Number.isInteger(price) || price < 0) {
        nextErrors.price = 'Giá bán phải là số nguyên không âm (≥ 0).'
      }
      if (!Number.isInteger(stock) || stock < 0) {
        nextErrors.stock = 'Tồn kho phải là số nguyên không âm (≥ 0).'
      }
    } else if (form.variants.length === 0) {
      nextErrors.variants = 'Vui lòng thêm ít nhất 1 phân loại hoặc tắt chế độ phân loại.'
    } else {
      const seen = new Set()
      for (let i = 0; i < form.variants.length; i += 1) {
        const v = form.variants[i]
        const vName = String(v.name || '').trim()
        const vPrice = Number(v.price)
        const vStock = Number(v.stock)
        if (!vName) {
          nextErrors.variants = `Phân loại #${i + 1}: vui lòng nhập tên.`
          break
        }
        const key = vName.toLowerCase()
        if (seen.has(key)) {
          nextErrors.variants = `Phân loại "${vName}" bị trùng tên.`
          break
        }
        seen.add(key)
        if (!Number.isInteger(vPrice) || vPrice < 0) {
          nextErrors.variants = `Phân loại "${vName}": giá bán phải là số nguyên ≥ 0.`
          break
        }
        if (!Number.isInteger(vStock) || vStock < 0) {
          nextErrors.variants = `Phân loại "${vName}": tồn kho phải là số nguyên ≥ 0.`
          break
        }
      }
    }

    return nextErrors
  }

  async function submitForm() {
    if (submitting.value) return null
    errors.value = validateForm()
    if (Object.keys(errors.value).length > 0) return null

    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description,
      material: form.material,
      origin: form.origin,
      badge: form.badge,
      status: form.status,
      images: form.images,
      hasVariants: form.hasVariants,
      price: Number(form.price),
      stock: Number(form.stock),
      variants: form.variants.map((v) => ({
        ...v,
        name: String(v.name || '').trim(),
        price: Number(v.price),
        stock: Number(v.stock),
      })),
    }

    const productId = getProductId()
    const result = productId
      ? await updateProduct(productId, payload)
      : await createProduct(payload)

    if (result.error) {
      errors.value = { form: result.error }
      return null
    }

    return {
      mode: productId ? 'edit' : 'create',
      data: result.data,
      message: result.message,
    }
  }

  return {
    form,
    loading,
    submitting,
    isEditMode,
    existingProduct,
    productPromotions,
    loadError,
    errors,
    removeImagePrompt,
    initForm,
    handleToggleVariants,
    addVariantRow,
    removeVariantRow,
    addImages,
    moveImage,
    requestRemoveImage,
    performRemoveImage,
    submitForm,
  }
}
