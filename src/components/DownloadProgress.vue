<script setup lang="ts">
import { computed } from 'vue'
import type { DownloadState } from '@/types'

const props = defineProps<{
  state: DownloadState
  text: string
  compact?: boolean
}>()
const fraction = computed(() => Math.min(100, Math.max(0, props.state.progress ?? 0)) / 100)
</script>

<template>
  <div
    v-if="state.status"
    :class="[compact ? 'row-progress' : 'download-progress', `state-${state.status}`]"
  >
    <div
      class="download-track"
      :style="{ '--transfer-progress': fraction }"
      :role="state.status === 'downloading' ? 'progressbar' : undefined"
      :aria-label="state.status === 'downloading' ? '安装包下载进度' : undefined"
      :aria-valuenow="state.status === 'downloading' ? Math.round(fraction * 100) : undefined"
    >
      <span aria-hidden="true"></span>
    </div>
    <component
      :is="compact ? 'small' : 'p'"
      :role="state.status === 'downloading' ? undefined : 'status'"
    >
      {{ text }}
    </component>
  </div>
</template>
