<script setup lang="ts">
import { computed } from 'vue'
import type { chapters } from './film'
import FilmArtwork from './FilmArtwork.vue'
import ShowcaseCue from './ShowcaseCue.vue'

const props = defineProps<{
  item: (typeof chapters)[number]
  progress: number
  standalone: boolean
  indexed: boolean
}>()
const fullStage = new Set([
  'links',
  'neighbors',
  'lock',
  'speed',
  'desktop-connect',
  'desktop-lock',
  'desktop-test',
])
const chapterLayout = computed(() => ({
  'showcase-chapter-wide': fullStage.has(props.item.scene),
  'showcase-chapter-reverse': props.item.scene === 'wifi',
}))
</script>

<template>
  <article
    :id="'film-' + item.scene"
    class="showcase-chapter"
    :class="chapterLayout"
    :data-chapter="item.scene"
    :data-tour-stop="
      indexed && (item.scene === 'lock' || item.scene === 'speed') ? true : undefined
    "
    :aria-labelledby="'title-' + item.scene"
    tabindex="-1"
  >
    <div
      :id="item.scene === 'desktop-connect' ? 'desktop' : undefined"
      :tabindex="item.scene === 'desktop-connect' ? -1 : undefined"
      :data-tour-stop="indexed && item.scene === 'desktop-connect' ? true : undefined"
      class="showcase-chapter-copy"
    >
      <p v-if="item.platform !== 'Android'" class="showcase-kicker">{{ item.platform }}</p>
      <component
        :is="standalone ? 'h2' : 'h3'"
        :id="'title-' + item.scene"
        class="showcase-shot-title"
      >
        {{ item.heading }}
      </component>
      <p class="showcase-chapter-description">{{ item.copy }}</p>
    </div>
    <figure class="showcase-preview" :data-preview="item.scene" :data-held="progress === 1">
      <ShowcaseCue :scene="item.scene" :progress />
      <div
        class="showcase-art"
        data-motion-surface
        :class="{ 'showcase-art-content': item.platform === 'Android' }"
        :aria-hidden="item.platform === 'Android' ? 'true' : undefined"
      >
        <FilmArtwork :scene="item.scene" :progress />
      </div>
      <figcaption>
        <span>{{ item.caption }}</span
        ><span>示例数据</span>
      </figcaption>
    </figure>
  </article>
</template>
