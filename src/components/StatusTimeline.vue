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
const active = computed(() =>
  entries.value.findIndex((day) => day.date === (hovered.value ?? selected.value))
)
const current = computed(() => entries.value[active.value])
const position = computed(() => (active.value < 0 ? entries.value.length - 1 : active.value))

function select(index: number) {
  hovered.value = undefined
  selected.value = entries.value[Math.max(0, Math.min(index, entries.value.length - 1))]?.date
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
    @pointerleave="hovered = undefined"
    @focus="select(position)"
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
