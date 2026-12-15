<script setup>
import { computed, onUnmounted, watch } from 'vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Xác nhận' },
  cancelText: { type: String, default: 'Hủy' },
  variant: {
    type: String,
    default: 'danger',
    validator: (value) => ['danger', 'warning', 'primary'].includes(value),
  },
  loading: { type: Boolean, default: false },
  closeOnBackdrop: { type: Boolean, default: true },
})

const emit = defineEmits(['confirm', 'cancel'])

const variantStyles = {
  danger: {
    iconBg: 'bg-rose-50 text-rose-600',
    icon: '!',
    button: 'bg-rose-600 hover:bg-rose-700',
  },
  warning: {
    iconBg: 'bg-amber-50 text-amber-600',
    icon: '!',
    button: 'bg-amber-500 hover:bg-amber-600',
  },
  primary: {
    iconBg: 'bg-orange-50 text-orange-600',
    icon: '?',
    button: 'bg-orange-500 hover:bg-orange-600',
  },
}

const activeStyle = computed(() => variantStyles[props.variant] || variantStyles.danger)

function handleCancel() {
  if (props.loading) return
  emit('cancel')
}

function handleBackdropClick() {
  if (!props.closeOnBackdrop) return
  handleCancel()
}

function handleKeydown(event) {
  if (event.key === 'Escape' && props.open) {
    handleCancel()
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeydown)
    } else {
      window.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 grid place-items-center p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
    >
      <div
        class="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
        @click="handleBackdropClick"
      ></div>

      <div class="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div class="flex items-start gap-3.5">
          <span
            class="grid size-10 shrink-0 place-items-center rounded-xl text-base font-bold"
            :class="activeStyle.iconBg"
            aria-hidden="true"
          >
            {{ activeStyle.icon }}
          </span>
          <div class="min-w-0 flex-1">
            <h3 class="text-lg font-semibold text-slate-900">{{ title }}</h3>
            <p v-if="message" class="mt-1.5 text-sm leading-relaxed text-slate-600">
              {{ message }}
            </p>
            <slot />
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            :disabled="loading"
            class="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            @click="handleCancel"
          >
            {{ cancelText }}
          </button>
          <button
            type="button"
            :disabled="loading"
            class="rounded-xl px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            :class="activeStyle.button"
            @click="$emit('confirm')"
          >
            {{ loading ? 'Đang xử lý...' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
