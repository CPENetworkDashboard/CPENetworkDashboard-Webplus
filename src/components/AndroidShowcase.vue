<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useShowcaseMotion } from '@/composables/useShowcaseMotion'
import { chapters, type SceneId } from './story/film'
import FilmArtwork from './story/FilmArtwork.vue'
import ShowcaseChapter from './story/ShowcaseChapter.vue'
import SiteIcon from './SiteIcon.vue'
import '@/styles/scroll-film.css'

const props = defineProps<{ home?: boolean }>()
const highlights = new Set<SceneId>(['neighbors', 'lock', 'speed', 'wifi', 'desktop-connect'])
const groups: { id: string; title: string; scenes: SceneId[] }[] = [
  { id: 'observe', title: '看清当前连接', scenes: ['links', 'neighbors'] },
  { id: 'tune', title: '调整接入方式', scenes: ['lock'] },
  { id: 'verify', title: '测一测调整后的网络', scenes: ['tests', 'speed', 'wifi'] },
  { id: 'appearance', title: '把看板设成习惯的样子', scenes: ['settings'] },
  {
    id: 'computer',
    title: '在电脑上继续排查',
    scenes: ['desktop-connect', 'desktop-lock', 'desktop-test'],
  },
]
const acts = groups
  .map((group) => ({
    ...group,
    items: chapters.filter(
      ({ scene }) => group.scenes.includes(scene) && (!props.home || highlights.has(scene))
    ),
  }))
  .filter(({ items }) => items.length)
const root = ref<HTMLElement | null>(null)
const { progress, reduced } = useShowcaseMotion(root)
</script>

<template>
  <section ref="root" class="showcase" :data-reduced="reduced" aria-label="CPE加加产品展示">
    <header id="film-connect" class="showcase-hero">
      <div id="mobile" class="showcase-hero-layout content-width">
        <div class="showcase-lead">
          <p class="showcase-kicker">
            <span></span>{{ home ? '4G / 5G CPE 管理工具' : '产品介绍' }}
          </p>
          <h1 v-if="home" id="home-title">看清信号，调好网络</h1>
          <h1 v-else id="product-title">从连接到诊断</h1>
          <p class="showcase-intro">
            {{
              home
                ? '查看 CPE 接入的小区、频段和信号，调整后用测速验证。'
                : '先看当前小区和邻区，再调频段。用双向测速和 Wi-Fi 信道分析检查结果。'
            }}
          </p>
          <div class="showcase-actions">
            <RouterLink class="showcase-download" to="/download"
              ><SiteIcon name="download" :size="18" />下载 CPE加加</RouterLink
            >
            <RouterLink
              class="showcase-text-link"
              :to="
                home ? { path: '/', hash: '#get-started' } : { path: '/product', hash: '#devices' }
              "
              >查适配机型 <SiteIcon name="arrow-right" :size="16"
            /></RouterLink>
          </div>
        </div>
        <figure
          class="showcase-preview showcase-preview-hero"
          data-preview="connect"
          :data-held="progress('connect') === 1"
        >
          <div class="showcase-hero-art" aria-hidden="true">
            <FilmArtwork scene="connect" :progress="progress('connect')" />
          </div>
          <figcaption>Android 连接看板 <span>·</span> 示例数据</figcaption>
        </figure>
      </div>
    </header>

    <slot name="after-hero" />

    <nav v-if="!home" class="showcase-index content-width" aria-label="产品目录">
      <RouterLink :to="{ path: '/product', hash: '#mobile' }">Android</RouterLink>
      <RouterLink :to="{ path: '/product', hash: '#desktop' }">桌面端</RouterLink>
      <RouterLink :to="{ path: '/product', hash: '#devices' }">设备兼容性</RouterLink>
    </nav>

    <div class="showcase-chapters content-width">
      <section
        v-for="(act, index) in acts"
        :key="act.id"
        class="showcase-act"
        :data-act="act.id"
        :aria-labelledby="'act-' + act.id"
      >
        <header class="showcase-act-heading">
          <span aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <h2 :id="'act-' + act.id">{{ act.title }}</h2>
        </header>
        <ShowcaseChapter
          v-for="item in act.items"
          :key="item.scene"
          :item="item"
          :progress="progress(item.scene)"
        />
      </section>
    </div>
  </section>
</template>
