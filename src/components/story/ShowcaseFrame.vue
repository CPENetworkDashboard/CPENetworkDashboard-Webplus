<script setup lang="ts">
import { computed, type Ref } from 'vue'
import FilmArtwork from './FilmArtwork.vue'
import ShowcaseCue from './ShowcaseCue.vue'
import { usesCompactHandset, type SceneId } from './film'
import { radioCarriers, showcaseCarrier } from './data'
import { beats } from './tour'
import { handsetLockNr } from '@/data/radioPreview'
import SiteIcon from '../SiteIcon.vue'

const props = defineProps<{
  scene: SceneId
  playhead: Readonly<Ref<number>>
  caption: string
  compact?: boolean
  overview?: boolean
}>()
const frame = computed(() => props.playhead.value)
const opening = computed(() => props.scene === 'connect')
const carrier = computed(() => showcaseCarrier(frame.value))
const lockStep = computed(() => {
  if (frame.value >= beats.androidReadback) return `设备回读：辅小区 ${handsetLockNr.band}`
  if (frame.value >= beats.androidApply) return '正在回读设备配置…'
  if (frame.value >= beats.androidBand) return `已选择 ${handsetLockNr.band}`
  if (frame.value >= beats.androidRole) return '选择辅小区频段'
  return '主辅小区频段'
})
const android = computed(() => !opening.value && !props.scene.startsWith('desktop-'))
const handsetOnly = computed(() => props.compact && usesCompactHandset(props.scene))
const artworkLabel = computed(() => {
  if (opening.value)
    return 'Android 连接页在主载波和辅载波之间切换。频段、当前小区和射频读数随载波更新。'
  if (handsetOnly.value) return props.caption + '示例'
  return undefined
})
</script>

<template>
  <figure
    class="showcase-preview"
    :class="{ 'showcase-preview-hero': opening }"
    :data-preview="scene"
    :data-held="frame === 1"
  >
    <div
      :class="{
        'showcase-hero-art': opening,
        'showcase-art': !opening,
        'showcase-art-content': android,
      }"
      data-motion-surface
      :data-handset-only="handsetOnly || undefined"
      :role="artworkLabel ? 'img' : undefined"
      :aria-label="artworkLabel"
      :aria-hidden="(android && !compact && !overview) || undefined"
    >
      <FilmArtwork :scene :progress="frame" :compact :overview />
    </div>
    <ShowcaseCue
      v-if="!compact"
      :class="{ 'sr-only': opening || overview }"
      :scene
      :progress="frame"
    />
    <figcaption v-if="opening" class="showcase-opening-caption">
      <span v-if="compact" class="showcase-carrier-caption">
        <span
          v-for="item in radioCarriers"
          :key="item.type"
          :data-source="item.type"
          :data-active="item.type === carrier.type"
        >
          <b
            ><span class="carrier-role">{{ item.type === 'P' ? '主' : '辅' }} </span
            >{{ item.values[0] }}</b
          >
          <span class="sr-only">RSRP</span>
          {{ item.rf[0] }}&nbsp;dBm
        </span>
      </span>
      <span class="showcase-version"
        >Android <span translate="no">3.7.2-R-Beta</span> <span>预览 · 示例数据</span></span
      >
    </figcaption>
    <figcaption v-else-if="scene === 'lock' && compact" class="lock-caption">
      <span :data-confirmed="frame >= beats.androidReadback">
        <SiteIcon :name="frame >= beats.androidReadback ? 'check' : 'lock'" :size="18" />
        {{ lockStep }}
      </span>
      <span>示例数据</span>
    </figcaption>
    <figcaption v-else-if="compact" class="showcase-compact-caption">示例数据</figcaption>
    <figcaption v-else>
      <span>{{ caption }}</span
      ><span>示例数据</span>
    </figcaption>
  </figure>
</template>
