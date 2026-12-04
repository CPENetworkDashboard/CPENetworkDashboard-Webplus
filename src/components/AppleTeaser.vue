<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import SiteIcon from '@/components/SiteIcon.vue'
import '@/styles/apple-teaser.css'

const stage = ref<HTMLElement | null>(null)
const reveal = ref<'ready' | 'shown'>('shown')
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!stage.value || typeof IntersectionObserver === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  reveal.value = 'ready'
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting || entry.intersectionRatio < 0.35) return
      reveal.value = 'shown'
      observer?.disconnect()
    },
    { threshold: 0.35 }
  )
  observer.observe(stage.value)
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section
    id="iphone"
    ref="stage"
    class="apple-teaser content-width"
    :data-reveal="reveal"
    aria-labelledby="apple-teaser-title"
    tabindex="-1"
  >
    <h2 id="apple-teaser-title" lang="en">One more thing.</h2>
    <div class="apple-teaser-mark" aria-hidden="true">
      <SiteIcon name="apple" :size="112" />
    </div>
    <p><strong>iPhone 和 iPad 版</strong><span>即将见面</span></p>
  </section>
</template>
