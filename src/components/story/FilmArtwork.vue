<script setup lang="ts">
import { computed } from 'vue'
import type { SceneId } from './film'
import AndroidHandset from './AndroidHandset.vue'
import ProductExplorer from '../ProductExplorer.vue'
import RadioScene from './RadioScene.vue'
import SpectrumScene from './SpectrumScene.vue'
import HeroPanels from './HeroPanels.vue'
import { ease, span } from './quality'
import { beats } from './tour'
import '@/styles/film-assembly.css'
import '@/styles/native-preview.css'

const props = defineProps<{ scene: SceneId; progress: number }>()
const handsetScene = computed(() => {
  switch (props.scene) {
    case 'neighbors':
      return { section: 'connect', title: undefined, light: false } as const
    case 'lock':
      return { section: 'lock', title: undefined, light: false } as const
    case 'tests':
      return { section: 'test', title: undefined, light: false } as const
    case 'speed':
      return { section: 'test', title: '测速', light: true } as const
    case 'settings':
      return {
        section: 'settings',
        title: props.progress >= 0.24 ? '界面风格' : undefined,
        light: props.progress >= 0.56,
      } as const
    default:
      return null
  }
})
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
    '--assembly': ease(span(position, 0, beats.carrierMenu + 0.13)),
    '--switch':
      span(position, beats.carrierChange - 0.06, beats.carrierChange + 0.035) *
      (1 - span(position, beats.carrierChange + 0.035, 0.9)),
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
  <div
    v-else
    class="showcase-detail-stage"
    :class="{ 'with-handset': handsetScene }"
    :style="camera"
    :data-layout="scene"
  >
    <div v-if="handsetScene" class="showcase-detail-handset" aria-hidden="true">
      <AndroidHandset
        :section="handsetScene.section"
        :shot="scene"
        :title="handsetScene.title"
        :light="handsetScene.light"
      >
        <SpectrumScene v-if="scene === 'speed'" scene="speed" :progress handset />
        <RadioScene
          v-else-if="
            scene === 'neighbors' || scene === 'lock' || scene === 'tests' || scene === 'settings'
          "
          :scene
          :progress
        />
      </AndroidHandset>
    </div>
    <div class="film-assembly showcase-detail-panels" :data-layout="scene">
      <SpectrumScene v-if="scene === 'speed' || scene === 'wifi'" :scene :progress />
      <RadioScene v-else :scene :progress panels />
    </div>
  </div>
</template>
