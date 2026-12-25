<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { formatPrice } from '../../products/data/products.js'
import { useAdminOrders } from '../composables/useAdminOrders.js'

const { fetchRevenue } = useAdminOrders()

const selectedRange = ref('7d')
const hoveredIndex = ref(null)
const chartContainerRef = ref(null)
const width = ref(1000)
const loading = ref(false)
const error = ref('')
const growthText = ref('')
const points = ref([])

let resizeObserver = null
let requestSeq = 0

async function loadRevenue(range) {
  const seq = ++requestSeq
  loading.value = true
  error.value = ''
  hoveredIndex.value = null
  const res = await fetchRevenue(range)
  if (seq !== requestSeq) return
  loading.value = false
  if (res.error || !res.data) {
    error.value = res.error || 'Không thể tải dữ liệu biểu đồ doanh thu.'
    points.value = []
    growthText.value = ''
    return
  }
  points.value = Array.isArray(res.data.points) ? res.data.points : []
  growthText.value = res.data.growth || ''
}

onMounted(() => {
  loadRevenue(selectedRange.value)
  if (!chartContainerRef.value) return
  const updateWidth = () => {
    const nextWidth = Math.floor(chartContainerRef.value?.clientWidth || 1000)
    if (nextWidth > 0) width.value = nextWidth
  }
  updateWidth()
  resizeObserver = new ResizeObserver(updateWidth)
  resizeObserver.observe(chartContainerRef.value)
})

watch(selectedRange, (nextRange) => {
  loadRevenue(nextRange)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

const rangeTabs = [
  { key: '7d', label: '7 ngày' },
  { key: '30d', label: '30 ngày' },
  { key: '12m', label: '12 tháng' },
]

const totalRevenue = computed(() =>
  points.value.reduce((sum, item) => sum + item.revenue, 0),
)

const totalOrders = computed(() =>
  points.value.reduce((sum, item) => sum + item.orders, 0),
)

const avgOrderValue = computed(() =>
  totalOrders.value ? Math.round(totalRevenue.value / totalOrders.value) : 0,
)

// Kích thước viewBox SVG bám theo đúng chiều rộng thật của container
const height = 270
const padLeft = 48
const padRight = 16
const padTop = 20
const padBottom = 34

const maxRevenue = computed(() => {
  const max = Math.max(...points.value.map((p) => p.revenue), 1)
  return Math.ceil(max / 500000) * 500000
})

const yTicks = computed(() => {
  const steps = 4
  return Array.from({ length: steps + 1 }, (_, i) => {
    const value = Math.round((maxRevenue.value / steps) * (steps - i))
    const y = padTop + ((height - padTop - padBottom) / steps) * i
    return { value, y }
  })
})

const chartCoords = computed(() => {
  const list = points.value
  const innerWidth = Math.max(width.value - padLeft - padRight, 100)
  const innerHeight = height - padTop - padBottom

  return list.map((item, idx) => {
    const x =
      list.length === 1
        ? padLeft + innerWidth / 2
        : padLeft + (innerWidth / (list.length - 1)) * idx
    const y = padTop + innerHeight - (item.revenue / maxRevenue.value) * innerHeight
    return { ...item, x, y, index: idx }
  })
})

function buildSmoothPath(coords) {
  if (!coords.length) return ''
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`

  let d = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i]
    const p1 = coords[i + 1]
    const cx = (p0.x + p1.x) / 2
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

const linePath = computed(() => buildSmoothPath(chartCoords.value))

const areaPath = computed(() => {
  const coords = chartCoords.value
  if (!coords.length) return ''
  const baseline = height - padBottom
  return `${linePath.value} L ${coords[coords.length - 1].x} ${baseline} L ${coords[0].x} ${baseline} Z`
})

const hoveredPoint = computed(() =>
  hoveredIndex.value === null ? null : chartCoords.value[hoveredIndex.value] || null,
)

function formatCompactAxis(value) {
  if (value === 0) return '0đ'
  if (value >= 1000000) {
    const m = value / 1000000
    return `${Number.isInteger(m) ? m : m.toFixed(1)}tr`
  }
  return `${Math.round(value / 1000)}k`
}
</script>

<template>
  <section class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
    <!-- Header -->
    <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div>
        <h3 class="text-base font-semibold text-slate-900">Biểu đồ doanh thu thực nhận</h3>
        <div class="mt-2 flex flex-wrap items-baseline gap-2.5">
          <p class="text-2xl font-normal tracking-tight text-slate-900 sm:text-3xl">
            {{ formatPrice(totalRevenue) }}
          </p>
          <span
            v-if="growthText"
            class="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-normal text-emerald-700"
          >
            {{ growthText }}
          </span>
        </div>
      </div>

      <!-- Timeframe Tabs -->
      <div class="inline-flex w-fit rounded-xl bg-slate-100 p-1 text-xs">
        <button
          v-for="tab in rangeTabs"
          :key="tab.key"
          type="button"
          class="rounded-lg px-3 py-1.5 font-normal transition"
          :class="
            selectedRange === tab.key
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-900'
          "
          @click="selectedRange = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Area Chart SVG -->
    <div ref="chartContainerRef" class="relative mt-6 w-full" @mouseleave="hoveredIndex = null">
      <div
        v-if="loading"
        class="grid h-[270px] place-items-center text-sm text-slate-400"
      >
        Đang tải biểu đồ doanh thu...
      </div>

      <div
        v-else-if="error"
        class="grid h-[270px] place-items-center text-center text-sm text-rose-600"
      >
        <div>
          <p>{{ error }}</p>
          <button
            type="button"
            class="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
            @click="loadRevenue(selectedRange)"
          >
            Thử lại
          </button>
        </div>
      </div>

      <svg
        v-else-if="chartCoords.length"
        :viewBox="`0 0 ${width} ${height}`"
        :height="height"
        class="block w-full overflow-visible"
        role="img"
        aria-label="Biểu đồ doanh thu theo thời gian"
      >
        <defs>
          <linearGradient id="revenueAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f97316" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#f97316" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- Horizontal grid lines + Y labels -->
        <g v-for="tick in yTicks" :key="tick.y">
          <line
            :x1="padLeft"
            :y1="tick.y"
            :x2="width - padRight"
            :y2="tick.y"
            stroke="#e2e8f0"
            stroke-dasharray="4 4"
          />
          <text
            :x="padLeft - 10"
            :y="tick.y + 4"
            text-anchor="end"
            class="fill-slate-400 text-[11px]"
          >
            {{ formatCompactAxis(tick.value) }}
          </text>
        </g>

        <!-- Gradient area & smooth line -->
        <path :d="areaPath" fill="url(#revenueAreaGradient)" />
        <path
          :d="linePath"
          fill="none"
          stroke="#ea580c"
          stroke-width="2.5"
          stroke-linecap="round"
        />

        <!-- Vertical hover guide -->
        <line
          v-if="hoveredPoint"
          :x1="hoveredPoint.x"
          :y1="padTop"
          :x2="hoveredPoint.x"
          :y2="height - padBottom"
          stroke="#fdba74"
          stroke-dasharray="3 3"
        />

        <!-- Points + X labels + hit zones -->
        <g v-for="pt in chartCoords" :key="pt.label">
          <text
            :x="pt.x"
            :y="height - 10"
            text-anchor="middle"
            class="fill-slate-400 text-[11px]"
          >
            {{ pt.label }}
          </text>

          <circle
            :cx="pt.x"
            :cy="pt.y"
            :r="hoveredIndex === pt.index ? 5.5 : 3.5"
            class="transition-all"
            :fill="hoveredIndex === pt.index ? '#ea580c' : '#ffffff'"
            stroke="#ea580c"
            stroke-width="2.2"
          />

          <!-- Invisible wider hover target -->
          <rect
            :x="pt.x - 24"
            :y="padTop"
            width="48"
            :height="height - padTop - padBottom"
            fill="transparent"
            class="cursor-pointer"
            @mouseenter="hoveredIndex = pt.index"
            @focus="hoveredIndex = pt.index"
          />
        </g>
      </svg>

      <!-- Floating dark tooltip -->
      <div
        v-if="hoveredPoint && !loading && !error"
        class="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs text-white shadow-lg transition-all"
        :style="{ left: `${Math.min(Math.max((hoveredPoint.x / width) * 100, 10), 90)}%` }"
      >
        <p class="text-slate-300">{{ hoveredPoint.label }}</p>
        <p class="mt-0.5 text-sm text-orange-300">{{ formatPrice(hoveredPoint.revenue) }}</p>
        <p class="text-[11px] text-slate-400">{{ hoveredPoint.orders }} đơn hoàn thành</p>
      </div>
    </div>

    <!-- Summary Footer -->
    <div class="mt-5 grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 text-center">
      <div>
        <p class="text-xs text-slate-500">Tổng đơn hoàn thành</p>
        <p class="mt-1 text-sm font-normal text-slate-900">{{ totalOrders }} đơn</p>
      </div>
      <div>
        <p class="text-xs text-slate-500">Giá trị đơn trung bình</p>
        <p class="mt-1 text-sm font-normal text-slate-900">{{ formatPrice(avgOrderValue) }}</p>
      </div>
      <div>
        <p class="text-xs text-slate-500">Mốc đang xem</p>
        <p class="mt-1 text-sm font-normal text-slate-900">
          {{ rangeTabs.find((t) => t.key === selectedRange)?.label }}
        </p>
      </div>
    </div>
  </section>
</template>
