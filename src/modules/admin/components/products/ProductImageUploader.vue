<script setup>
import { computed, ref } from 'vue'
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_PRODUCT_IMAGES,
} from '../../../../stores/catalogStore.js'

const MAX_IMAGE_DIMENSION = 1200
const IMAGE_QUALITY = 0.82
const MAX_TOTAL_DATA_BYTES = 3.5 * 1024 * 1024

const props = defineProps({
  images: { type: Array, required: true },
  productName: { type: String, default: '' },
  error: { type: String, default: '' },
})

const emit = defineEmits(['add-images', 'move-image', 'remove-image'])

const uploadError = ref('')
const isDragging = ref(false)
const processing = ref(false)
const remainingSlots = computed(() => Math.max(0, MAX_PRODUCT_IMAGES - props.images.length))

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh.'))
    reader.readAsDataURL(file)
  })
}

// Thu nhỏ và nén ảnh trước khi mã hóa Base64 để không vượt giới hạn 5MB JSON của BE
function compressImageDataUrl(dataUrl, mimeType) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img
      const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(w, h, 1))
      const targetW = Math.max(1, Math.round(w * scale))
      const targetH = Math.max(1, Math.round(h * scale))

      const canvas = document.createElement('canvas')
      canvas.width = targetW
      canvas.height = targetH
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, targetW, targetH)
      const outputMime = mimeType === 'image/png' ? 'image/webp' : 'image/jpeg'
      const compressed = canvas.toDataURL(outputMime, IMAGE_QUALITY)
      resolve(compressed.length < dataUrl.length ? compressed : dataUrl)
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

async function handleFiles(fileList) {
  uploadError.value = ''
  const files = Array.from(fileList || [])
  if (!files.length) return

  if (props.images.length + files.length > MAX_PRODUCT_IMAGES) {
    uploadError.value = `Chỉ được tải tối đa ${MAX_PRODUCT_IMAGES} ảnh (còn ${remainingSlots.value} vị trí).`
    return
  }

  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      uploadError.value = `File "${file.name}" không đúng định dạng JPG, PNG hoặc WEBP.`
      return
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      uploadError.value = `File "${file.name}" vượt quá 5MB.`
      return
    }
  }

  processing.value = true
  try {
    const added = []
    for (const file of files) {
      const rawUrl = await readFileAsDataUrl(file)
      const compressedUrl = await compressImageDataUrl(rawUrl, file.type)
      added.push({
        src: compressedUrl,
        alt: props.productName.trim() || file.name.replace(/\.[^.]+$/, ''),
      })
    }

    const existingSize = props.images.reduce((sum, img) => sum + String(img.src || '').length, 0)
    const addedSize = added.reduce((sum, img) => sum + img.src.length, 0)
    if (existingSize + addedSize > MAX_TOTAL_DATA_BYTES) {
      uploadError.value =
        'Tổng dung lượng ảnh sau khi nén vẫn vượt ngưỡng cho phép. Vui lòng chọn ảnh nhẹ hơn.'
      return
    }

    emit('add-images', added)
  } catch (err) {
    uploadError.value = err.message || 'Không thể tải ảnh lên.'
  } finally {
    processing.value = false
  }
}

function onFileInputChange(event) {
  handleFiles(event.target.files)
  event.target.value = ''
}

function onDropFiles(event) {
  isDragging.value = false
  handleFiles(event.dataTransfer?.files)
}
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <header class="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
      <h2 class="text-sm font-semibold text-slate-900">Hình ảnh</h2>
      <span class="text-xs text-slate-500">
        {{ images.length }}/{{ MAX_PRODUCT_IMAGES }} ảnh · JPG, PNG, WEBP ≤ 5MB
      </span>
    </header>

    <div class="p-5">
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        <div
          v-for="(image, index) in images"
          :key="`${index}-${image.src.slice(0, 32)}`"
          class="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
        >
          <div class="aspect-square overflow-hidden">
            <img :src="image.src" :alt="image.alt" class="size-full object-cover" />
          </div>

          <span
            v-if="index === 0"
            class="absolute left-1.5 top-1.5 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-medium text-white"
          >
            Ảnh bìa
          </span>

          <div class="flex items-center justify-between border-t border-slate-200/80 bg-white px-1.5 py-1">
            <div class="flex gap-0.5">
              <button
                type="button"
                :disabled="index === 0"
                class="grid size-6 place-items-center rounded text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-25"
                title="Chuyển trái"
                @click="$emit('move-image', index, 'left')"
              >
                ←
              </button>
              <button
                type="button"
                :disabled="index === images.length - 1"
                class="grid size-6 place-items-center rounded text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-25"
                title="Chuyển phải"
                @click="$emit('move-image', index, 'right')"
              >
                →
              </button>
            </div>
            <button
              type="button"
              class="grid size-6 place-items-center rounded text-xs text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              title="Xóa ảnh"
              @click="$emit('remove-image', index)"
            >
              ✕
            </button>
          </div>
        </div>

        <label
          v-if="remainingSlots > 0"
          class="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed text-center transition"
          :class="
            processing
              ? 'cursor-wait border-slate-200 bg-slate-100 text-slate-400'
              : isDragging
                ? 'border-orange-500 bg-orange-50/70 text-orange-700'
                : 'border-slate-300 bg-slate-50/50 text-slate-500 hover:border-slate-400 hover:bg-slate-50'
          "
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDropFiles"
        >
          <span class="text-xl leading-none font-light text-slate-400">+</span>
          <span class="mt-1.5 text-xs font-medium">{{ processing ? 'Đang nén...' : 'Thêm ảnh' }}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            :disabled="processing"
            class="hidden"
            @change="onFileInputChange"
          />
        </label>
      </div>

      <p v-if="uploadError" class="mt-3 text-xs text-rose-600">{{ uploadError }}</p>
      <p v-if="error" class="mt-2 text-xs text-rose-600">{{ error }}</p>
    </div>
  </section>
</template>
