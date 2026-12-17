<script setup lang="ts">
import { computed, ref } from 'vue'
import type { StatusDay } from '@/utils/status'

const props = defineProps<{
  daily: StatusDay[]
  service: string
  name: string
  availability: string
}>()

// Store the date, not its offset: the window advances at midnight in Beijing.
const selected = ref<string>()
const hovered = ref<string>()
const entries = computed(() =>
  props.daily.map((day) => {
    const metric = day.services[props.service]
    const state = !metric?.checks ? 'unknown' : metric.failed ? 'unavailable' : 'operational'
    const detail = !metric?.checks
      ? '没有检查记录'
      : `${metric.checks} 次检查，${metric.failed ? metric.failed + ' 次异常' : '全部正常'}`
    return { date: day.date, label: day.date.slice(5).replace('-', '/'), state, detail }
  })
)
const preview = ref<string>()
const active = computed(() =>
  entries.value.findIndex((day) => day.date === (preview.value ?? hovered.value ?? selected.value))
)
const current = computed(() => entries.value[active.value])
const position = computed(() => (active.value < 0 ? entries.value.length - 1 : active.value))

function select(index: number) {
  hovered.value = undefined
  selected.value = entries.value[Math.max(0, Math.min(index, entries.value.length - 1))]?.date
}

// Keep the row where the gesture began, even when a thumb drifts across the next row.
let scrub:
  | {
      pointer: number
      index: number
      x: number
      y: number
      left: number
      width: number
      columns: number
    }
  | undefined
function beginScrub(event: PointerEvent) {
  if (
    event.pointerType === 'mouse' ||
    !event.isPrimary ||
    event.button !== 0 ||
    !(event.currentTarget instanceof HTMLElement)
  )
    return
  const grid = event.currentTarget
  const first = grid.firstElementChild
  if (!first || !(event.target instanceof HTMLElement)) return
  const index = Array.from(grid.children).indexOf(event.target)
  if (index < 0) return
  const { left, width } = grid.getBoundingClientRect()
  const cellWidth = first.getBoundingClientRect().width
  if (!width || !cellWidth) return
  const columns = Math.max(1, Math.round(width / cellWidth))
  scrub = {
    pointer: event.pointerId,
    index,
    left,
    width,
    columns,
    x: event.clientX,
    y: event.clientY,
  }
  grid.setPointerCapture(event.pointerId)
}
function moveScrub(event: PointerEvent) {
  if (!scrub || event.pointerId !== scrub.pointer) return
  if (!preview.value) {
    const dx = Math.abs(event.clientX - scrub.x)
    const dy = Math.abs(event.clientY - scrub.y)
    if (Math.max(dx, dy) < 6) return
    if (dy >= dx) return cancelScrub(event)
  }
  const col = Math.floor(((event.clientX - scrub.left) * scrub.columns) / scrub.width)
  const start = scrub.index - (scrub.index % scrub.columns)
  preview.value = entries.value[start + Math.min(scrub.columns - 1, Math.max(0, col))]?.date
}
function commitScrub(event: PointerEvent) {
  if (scrub?.pointer !== event.pointerId) return
  select(preview.value ? position.value : scrub.index)
  cancelScrub(event)
}
function cancelScrub(event: PointerEvent) {
  if (scrub?.pointer !== event.pointerId) return
  scrub = undefined
  preview.value = undefined
}

function onKey(event: KeyboardEvent) {
  const index = position.value
  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      select(index - 1)
      break
    case 'ArrowRight':
    case 'ArrowUp':
      select(index + 1)
      break
    case 'Home':
      select(0)
      break
    case 'End':
      select(entries.value.length - 1)
      break
    case 'Escape':
      clear()
      break
    default:
      return
  }
  event.preventDefault()
}
function clear() {
  scrub = undefined
  preview.value = undefined
  selected.value = hovered.value = undefined
}
</script>

<template>
  <div
    v-if="entries.length"
    class="st-days"
    :data-days="entries.length"
    role="slider"
    tabindex="0"
    :aria-label="name + '每日可用性'"
    aria-valuemin="1"
    :aria-valuemax="entries.length"
    :aria-valuenow="position + 1"
    :aria-valuetext="entries[position]!.date + '，' + entries[position]!.detail"
    @pointerdown="beginScrub"
    @pointermove="moveScrub"
    @pointerup="commitScrub"
    @lostpointercapture="cancelScrub"
    @pointercancel="cancelScrub"
    @pointerleave="hovered = undefined"
    @focus="!scrub && select(position)"
    @blur="clear"
    @keydown="onKey"
  >
    <i
      v-for="(day, index) in entries"
      :key="day.date"
      :data-state="day.state"
      :data-active="index === active || undefined"
      aria-hidden="true"
      @pointerenter="$event.pointerType === 'mouse' && (hovered = day.date)"
      @click="select(index)"
    ></i>
  </div>
  <div v-if="entries.length" class="st-axis">
    <span v-if="current" class="st-day-detail">{{ current.label }} · {{ current.detail }}</span>
    <template v-else>
      <time :datetime="entries[0]!.date">{{ entries[0]!.label }}</time>
      <time :datetime="entries[entries.length - 1]!.date">{{
        entries[entries.length - 1]!.label
      }}</time>
    </template>
    <span>可用率 {{ availability }}</span>
  </div>
</template>
