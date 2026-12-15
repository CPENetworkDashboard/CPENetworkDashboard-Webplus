<script setup lang="ts">
import { computed, type Ref } from 'vue'
import FilmArtwork from './FilmArtwork.vue'
import ShowcaseCue from './ShowcaseCue.vue'
import { usesCompactHandset, type SceneId } from './film'
import { showcaseCarrier } from './data'

const props = defineProps<{
  scene: SceneId
  playhead: Readonly<Ref<number>>
  caption: string
  compact?: boolean
}>()
const frame = computed(() => props.playhead.value)
const opening = computed(() => props.scene === 'connect')
const carrier = computed(() => showcaseCarrier(frame.value))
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
      :aria-hidden="(android && !compact) || undefined"
    >
      <FilmArtwork :scene :progress="frame" :compact />
    </div>
    <ShowcaseCue v-if="!compact" :class="{ 'sr-only': opening }" :scene :progress="frame" />
    <figcaption v-if="opening" class="showcase-opening-caption">
      <span v-if="compact" class="showcase-carrier-caption">
        <b>{{ carrier.type === 'P' ? '主载波' : '辅载波' }} {{ carrier.values[0] }}</b>
        <span>RSRP {{ carrier.rf[0] }} dBm</span>
      </span>
      <span>Android 3.7.2 预览 · 示例数据</span>
    </figcaption>
    <figcaption v-else-if="compact" class="showcase-compact-caption">示例数据</figcaption>
    <figcaption v-else>
      <span>{{ caption }}</span
      ><span>示例数据</span>
    </figcaption>
  </figure>
</template>
