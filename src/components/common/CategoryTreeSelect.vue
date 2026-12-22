<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  categories: { type: Array, required: true },
  placeholder: { type: String, default: 'Tất cả danh mục' },
  allowEmpty: { type: Boolean, default: true },
  emptyLabel: { type: String, default: 'Tất cả danh mục' },
  showHiddenTag: { type: Boolean, default: false },
  hasError: { type: Boolean, default: false },
  triggerClass: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const isOpen = ref(false)
const collapsedIds = ref(new Set())

// Xây cây từ danh sách phẳng (hỗ trợ cả flatCategories có hoặc chưa có children)
const treeNodes = computed(() => {
  const byId = new Map(props.categories.map((c) => [c.id, c]))
  const byParent = new Map()

  for (const cat of props.categories) {
    const parentKey = cat.parentId && byId.has(cat.parentId) ? cat.parentId : null
    if (!byParent.has(parentKey)) byParent.set(parentKey, [])
    byParent.get(parentKey).push(cat)
  }

  function build(parentId = null, depth = 0) {
    const list = byParent.get(parentId) || []
    return list.map((cat) => {
      const children = build(cat.id, depth + 1)
      return {
        ...cat,
        depth,
        hasChildren: children.length > 0,
        children,
      }
    })
  }

  return build(null, 0)
})

const visibleNodes = computed(() => {
  const rows = []
  function walk(nodes) {
    for (const node of nodes) {
      const isCollapsed = collapsedIds.value.has(node.id)
      rows.push({ ...node, isCollapsed })
      if (node.children.length && !isCollapsed) {
        walk(node.children)
      }
    }
  }
  walk(treeNodes.value)
  return rows
})

const selectedCategory = computed(
  () => props.categories.find((c) => c.id === props.modelValue) || null,
)

const displayLabel = computed(() => {
  if (selectedCategory.value) {
    const suffix =
      props.showHiddenTag && selectedCategory.value.effectivelyActive === false ? ' (Ẩn)' : ''
    return `${selectedCategory.value.name}${suffix}`
  }
  return props.allowEmpty ? props.emptyLabel : props.placeholder
})

function toggleOpen() {
  isOpen.value = !isOpen.value
}

function selectValue(val) {
  emit('update:modelValue', val)
  isOpen.value = false
}

function toggleCollapse(id) {
  const next = new Set(collapsedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  collapsedIds.value = next
}

function handleClickOutside(event) {
  if (!isOpen.value) return
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div ref="rootRef" class="relative w-full">
    <button
      type="button"
      class="flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-[13px] outline-none transition focus:border-slate-400"
      :class="[
        hasError ? 'border-rose-400' : isOpen ? 'border-slate-400' : 'border-slate-200',
        selectedCategory ? 'text-slate-800' : 'text-slate-700',
        triggerClass,
      ]"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      @click="toggleOpen"
    >
      <span class="truncate">{{ displayLabel }}</span>
      <svg
        class="size-4 shrink-0 text-slate-400 transition-transform"
        :class="{ 'rotate-180': isOpen }"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="m5 7.5 5 5 5-5"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <div
      v-if="isOpen"
      class="absolute left-0 top-full z-50 mt-1.5 max-h-72 w-full min-w-[240px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
      role="listbox"
    >
      <button
        v-if="allowEmpty"
        type="button"
        class="flex w-full items-center rounded-lg px-2.5 py-2 text-left text-[13px] transition"
        :class="
          !modelValue
            ? 'bg-blue-50 font-semibold text-blue-700'
            : 'text-slate-700 hover:bg-slate-50'
        "
        @click="selectValue('')"
      >
        {{ emptyLabel }}
      </button>

      <div
        v-for="cat in visibleNodes"
        :key="cat.id"
        class="flex items-center rounded-lg transition"
        :class="
          modelValue === cat.id
            ? 'bg-blue-50 text-blue-700'
            : 'text-slate-700 hover:bg-slate-50'
        "
        :style="cat.depth > 0 ? { paddingLeft: `${(cat.depth - 1) * 18 + 8}px` } : undefined"
      >
        <span
          v-if="cat.depth > 0"
          class="ml-1 inline-block h-3 w-2.5 -translate-y-1 shrink-0 border-b border-l border-slate-300"
          aria-hidden="true"
        ></span>

        <button
          type="button"
          class="flex min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left text-[13px]"
          :class="modelValue === cat.id ? 'font-semibold text-blue-700' : 'text-slate-700'"
          @click="selectValue(cat.id)"
        >
          <svg
            class="size-3.5 shrink-0 text-blue-700"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M2.25 6.75A2.25 2.25 0 0 1 4.5 4.5h4.379a2.25 2.25 0 0 1 1.591.659l1.371 1.371a.75.75 0 0 0 .53.22H19.5a2.25 2.25 0 0 1 2.25 2.25v8.25A2.25 2.25 0 0 1 19.5 19.5h-15a2.25 2.25 0 0 1-2.25-2.25V6.75Z"
            />
          </svg>
          <span class="truncate">{{ cat.name }}</span>
          <span
            v-if="showHiddenTag && cat.effectivelyActive === false"
            class="shrink-0 text-[11px] text-slate-400"
          >
            (Ẩn)
          </span>
        </button>

        <button
          v-if="cat.hasChildren"
          type="button"
          class="mr-1 grid size-6 shrink-0 place-items-center rounded text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
          :aria-label="cat.isCollapsed ? 'Mở danh mục con' : 'Thu gọn danh mục con'"
          @click.stop="toggleCollapse(cat.id)"
        >
          <svg
            class="size-3.5 transition-transform"
            :class="{ 'rotate-90': !cat.isCollapsed }"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m7 4 6 6-6 6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>

      <p v-if="!visibleNodes.length" class="px-3 py-4 text-center text-xs text-slate-400">
        Chưa có danh mục nào.
      </p>
    </div>
  </div>
</template>
