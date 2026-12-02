<script setup lang="ts">
import { computed } from 'vue'
import type { SceneId } from './film'
import { span } from './quality'
import { tourCues } from './tour'

const props = defineProps<{ scene: SceneId; progress: number }>()
const sequence = computed(() => tourCues[props.scene])
</script>

<template>
  <ol v-if="sequence" class="showcase-cue" aria-label="演示步骤" role="list">
    <li
      v-for="(beat, i) in sequence"
      :key="beat.at"
      :data-current="
        progress >= beat.at && (i === sequence.length - 1 || progress < sequence[i + 1]!.at)
      "
      :style="{ '--cue-fill': span(progress, beat.at, sequence[i + 1]?.at ?? 1) }"
    >
      <i aria-hidden="true"></i>
      <span>{{ beat.text }}</span>
    </li>
  </ol>
</template>
