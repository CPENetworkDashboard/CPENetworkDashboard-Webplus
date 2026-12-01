<script setup lang="ts">
import { computed } from 'vue'
import type { chapters } from './film'
import FilmArtwork from './FilmArtwork.vue'

const props = defineProps<{
  item: (typeof chapters)[number]
  progress: number
  standalone: boolean
}>()
const fullStage = new Set(['links', 'speed', 'desktop-connect'])
const chapterLayout = computed(() => ({
  'showcase-chapter-wide': fullStage.has(props.item.scene),
  'showcase-chapter-reverse': ['lock', 'wifi', 'desktop-test'].includes(props.item.scene),
}))
</script>

<template>
  <article
    :id="'film-' + item.scene"
    class="showcase-chapter"
    :class="chapterLayout"
    :data-chapter="item.scene"
    :aria-labelledby="'title-' + item.scene"
    tabindex="-1"
  >
    <div
      :id="item.scene === 'desktop-connect' ? 'desktop' : undefined"
      :tabindex="item.scene === 'desktop-connect' ? -1 : undefined"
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
      <div
        class="showcase-art"
        :class="{ 'showcase-art-content': item.platform === 'Android' }"
        aria-hidden="true"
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
