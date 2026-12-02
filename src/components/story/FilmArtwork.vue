<script setup lang="ts">
import { computed } from 'vue'
import type { SceneId } from './film'
import AndroidHandset from './AndroidHandset.vue'
import ProductExplorer from '../ProductExplorer.vue'
import RadioScene from './RadioScene.vue'
import SpectrumScene from './SpectrumScene.vue'
import HeroPanels from './HeroPanels.vue'
import { assemblyFrame } from './tour'
import '@/styles/film-assembly.css'
import '@/styles/native-preview.css'
import '@/styles/interface-drawing.css'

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
const camera = computed(() => assemblyFrame(props.scene, props.progress))
</script>

<template>
  <div v-if="scene === 'connect'" class="hero-assembly" :style="camera">
    <svg
      class="hero-field"
      viewBox="0 0 800 600"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        class="hero-field-orbits"
        d="M-44 474C143 525 490 428 836 162M-44 516C143 558 490 494 836 209M-44 548C145 596 510 545 836 266"
      />
      <path class="hero-field-axis" d="M0 444H800M270 0V600" />
    </svg>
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
