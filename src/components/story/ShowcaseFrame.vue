<script setup lang="ts">
import { computed, type Ref } from 'vue'
import FilmArtwork from './FilmArtwork.vue'
import ShowcaseCue from './ShowcaseCue.vue'
import type { SceneId } from './film'

const props = defineProps<{
  scene: SceneId
  playhead: Readonly<Ref<number>>
  caption: string
}>()
const frame = computed(() => props.playhead.value)
const opening = computed(() => props.scene === 'connect')
const android = computed(() => !opening.value && !props.scene.startsWith('desktop-'))
const artworkLabel = computed(() =>
  opening.value
    ? 'Android 连接页在主载波和辅载波之间切换。频段、当前小区和射频读数随载波更新。'
    : undefined
)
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
      :role="opening ? 'img' : undefined"
      :aria-label="artworkLabel"
      :aria-hidden="android || undefined"
    >
      <FilmArtwork :scene :progress="frame" />
    </div>
    <ShowcaseCue :scene :progress="frame" />
    <figcaption>
      <span>{{ caption }}</span
      ><span>{{ opening ? '3.7.2 预览 · 示例数据' : '示例数据' }}</span>
    </figcaption>
  </figure>
</template>
