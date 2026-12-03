<script setup lang="ts">
import { computed, type Ref } from 'vue'
import FilmArtwork from './FilmArtwork.vue'
import ShowcaseCue from './ShowcaseCue.vue'
import { usesCompactHandset, type SceneId } from './film'

const props = defineProps<{
  scene: SceneId
  playhead: Readonly<Ref<number>>
  caption: string
  compact?: boolean
}>()
const frame = computed(() => props.playhead.value)
const opening = computed(() => props.scene === 'connect')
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
    <ShowcaseCue v-if="!compact" :scene :progress="frame" />
    <figcaption v-if="compact" class="showcase-compact-caption">
      {{ opening ? 'Android 3.7.2 预览 · 示例数据' : '示例数据' }}
    </figcaption>
    <figcaption v-else>
      <span>{{ caption }}</span
      ><span>{{ opening ? '3.7.2 预览 · 示例数据' : '示例数据' }}</span>
    </figcaption>
  </figure>
</template>
