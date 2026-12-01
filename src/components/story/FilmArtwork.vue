<script setup lang="ts">
import { computed } from 'vue'
import type { SceneId } from './film'
import AndroidHandset from './AndroidHandset.vue'
import ProductExplorer from '../ProductExplorer.vue'
import RadioScene from './RadioScene.vue'
import SpectrumScene from './SpectrumScene.vue'
import HeroPanels from './HeroPanels.vue'
import { ease, span } from './quality'
import '@/styles/film-assembly.css'

const props = defineProps<{ scene: SceneId; progress: number }>()
const camera = computed(() => {
  const position = props.progress
  const layers = {
    '--first': ease(span(position, 0.04, 0.4)),
    '--second': ease(span(position, 0.13, 0.63)),
    '--third': ease(span(position, 0.23, 0.78)),
  }
  if (props.scene !== 'connect') return layers

  return {
    ...layers,
    '--assembly': ease(span(position, 0, 0.57)),
    '--switch': span(position, 0.52, 0.6) * (1 - span(position, 0.6, 0.83)),
  }
})
</script>

<template>
  <div v-if="scene === 'connect'" class="hero-assembly" :style="camera">
    <div class="hero-device">
      <AndroidHandset section="connect" shot="connect">
        <RadioScene scene="connect" :progress />
      </AndroidHandset>
    </div>
    <HeroPanels :progress />
  </div>
  <ProductExplorer
    v-else-if="scene === 'desktop-connect' || scene === 'desktop-lock' || scene === 'desktop-test'"
    class="film-desktop-assembly"
    :style="camera"
    :scene
    :progress
  />
  <div v-else class="film-assembly" :style="camera" :data-layout="scene">
    <SpectrumScene v-if="scene === 'speed' || scene === 'wifi'" :scene :progress />
    <RadioScene v-else :scene :progress panels />
  </div>
</template>
