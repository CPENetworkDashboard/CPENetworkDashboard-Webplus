<script setup lang="ts">
import { computed } from 'vue'
import { usesCompactHandset, type SceneId } from './film'
import AndroidHandset from './AndroidHandset.vue'
import ProductExplorer from '../ProductExplorer.vue'
import RadioScene from './RadioScene.vue'
import SpectrumScene from './SpectrumScene.vue'
import HeroPanels from './HeroPanels.vue'
import HeroSignalWires from './HeroSignalWires.vue'
import { showcaseCarrier } from './data'
import { assemblyFrame } from './tour'
import '@/styles/film-assembly.css'
import '@/styles/native-preview.css'
import '@/styles/interface-drawing.css'

const props = defineProps<{ scene: SceneId; progress: number; compact?: boolean }>()
const carrier = computed(() => showcaseCarrier(props.progress))
// Keep the full handset for actions where the controls themselves tell the story.
const handsetOnly = computed(() => props.compact && usesCompactHandset(props.scene))
const handsetScene = computed(() => {
  if (props.compact && !handsetOnly.value) return null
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
      v-if="!compact"
      class="hero-field"
      viewBox="0 0 800 600"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        class="hero-field-orbits"
        d="M-40 444C137 504 443 455 831 200M-40 485C146 550 451 508 831 257M-40 526C158 595 476 560 831 322"
      />
    </svg>
    <HeroSignalWires v-if="!compact" />
    <div class="hero-device">
      <AndroidHandset section="connect" shot="connect">
        <RadioScene scene="connect" :progress :compact />
      </AndroidHandset>
    </div>
    <HeroPanels v-if="!compact" :carrier />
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
    :class="{ 'with-handset': handsetScene && !handsetOnly, 'handset-only': handsetOnly }"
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
    <div v-if="!handsetOnly" class="film-assembly showcase-detail-panels" :data-layout="scene">
      <SpectrumScene v-if="scene === 'speed' || scene === 'wifi'" :scene :progress :compact />
      <RadioScene v-else :scene :progress :compact panels />
    </div>
  </div>
</template>
