<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { RouterLink } from 'vue-router'
import SiteIcon from '../SiteIcon.vue'
import type { chapters, SceneId } from './film'
import ShowcaseFrame from './ShowcaseFrame.vue'

const props = defineProps<{
  item: (typeof chapters)[number]
  playhead: Readonly<Ref<number>>
  standalone: boolean
  indexed: boolean
  compact?: boolean
}>()
const chapterLinks: Partial<Record<SceneId, string>> = {
  lock: '查看锁频设置',
  speed: '查看测速界面',
  'desktop-connect': '查看桌面版功能',
}
const chapterLink = computed(() => !props.indexed && chapterLinks[props.item.scene])
const wideScenes = new Set(['links', 'lock', 'speed'])
const chapterLayout = computed(() => ({
  'showcase-chapter-wide':
    wideScenes.has(props.item.scene) ||
    (props.indexed && props.item.scene === 'neighbors') ||
    props.item.scene.startsWith('desktop-'),
  'showcase-chapter-reverse':
    props.item.scene === 'wifi' || (!props.indexed && props.item.scene === 'neighbors'),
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
      <p class="showcase-chapter-description">
        {{ compact && 'compactCopy' in item ? item.compactCopy : item.copy }}
      </p>
      <RouterLink
        v-if="chapterLink"
        class="showcase-chapter-link"
        :to="{
          path: '/product',
          hash: item.scene === 'desktop-connect' ? '#desktop' : '#film-' + item.scene,
        }"
      >
        {{ chapterLink }}<SiteIcon name="chevron" :size="16" />
      </RouterLink>
    </div>
    <ShowcaseFrame
      :scene="item.scene"
      :caption="item.caption"
      :playhead
      :compact
      :overview="!indexed"
    />
  </article>
</template>
