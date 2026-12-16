<script setup lang="ts">
import type { DesktopMetric } from '@/data/desktopPreview'

defineProps<{ title?: string; metrics: readonly DesktopMetric[]; columns?: number }>()
</script>

<template>
  <component
    :is="title ? 'section' : 'div'"
    :class="title ? 'reel-pane reel-metric-pane' : 'reel-result-tiles'"
  >
    <slot />
    <header v-if="title" class="reel-pane-heading">
      <strong>{{ title }}</strong
      ><span>{{ metrics.length }} 项</span>
    </header>
    <dl class="reel-tiles" :style="{ '--columns': columns || 3 }">
      <div v-for="[label, value, note, quality] in metrics" :key="label" class="reel-tile">
        <dt>
          {{ label }}<span v-if="note">{{ note }}</span>
        </dt>
        <dd>{{ value }}</dd>
        <svg
          v-if="quality !== undefined"
          class="reel-quality"
          :data-weak="quality < 0.5"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle class="reel-quality-track" cx="12" cy="12" r="9" />
          <circle
            class="reel-quality-value"
            cx="12"
            cy="12"
            r="9"
            pathLength="1"
            stroke-dasharray="1"
            :style="{ '--quality': quality }"
          />
          <circle class="reel-quality-center" cx="12" cy="12" r="5.5" />
        </svg>
      </div>
    </dl>
  </component>
</template>
