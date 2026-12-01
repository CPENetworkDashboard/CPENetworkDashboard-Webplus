<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useShowcaseMotion } from '@/composables/useShowcaseMotion'
import { appIcon } from '@/content'
import { chapters, linkedScene, type SceneId } from './story/film'
import FilmArtwork from './story/FilmArtwork.vue'
import ShowcaseChapter from './story/ShowcaseChapter.vue'
import SiteIcon from './SiteIcon.vue'
import '@/styles/scroll-film.css'

const props = defineProps<{ home?: boolean }>()
const route = useRoute()
const productLinks = [
  { hash: '#mobile', text: 'Android 看板' },
  { hash: '#film-lock', text: '锁频' },
  { hash: '#film-speed', text: '测速' },
  { hash: '#desktop', text: '桌面端' },
  { hash: '#devices', text: '支持的设备' },
] as const
type Group = { id: string; title: string; scenes: SceneId[] }
const homeGroups: Group[] = [
  { id: 'observe', title: '连接与锁频', scenes: ['neighbors', 'lock'] },
  { id: 'verify', title: '测速与信道分析', scenes: ['speed', 'wifi'] },
  { id: 'computer', title: '桌面版', scenes: ['desktop-connect'] },
]
const productGroups: Group[] = [
  { id: 'observe', title: '连接状态', scenes: ['links', 'neighbors'] },
  { id: 'tune', title: '频段设置', scenes: ['lock'] },
  { id: 'verify', title: '网络诊断', scenes: ['tests', 'speed', 'wifi'] },
  { id: 'appearance', title: '外观设置', scenes: ['settings'] },
  { id: 'computer', title: '桌面版', scenes: ['desktop-connect', 'desktop-lock', 'desktop-test'] },
]
const acts = (props.home ? homeGroups : productGroups).map((group) => ({
  ...group,
  items: chapters.filter(({ scene }) => group.scenes.includes(scene)),
}))
const root = ref<HTMLElement | null>(null)
const { progress, reduced } = useShowcaseMotion(root)

function currentLocation(hash: string) {
  if (route.hash) return route.hash === hash
  const scene = linkedScene(route.query.view)
  if (!scene) return false
  if (hash === '#mobile') return scene === 'connect'
  if (hash === '#desktop') return scene.startsWith('desktop-')
  return hash === '#film-' + scene
}
</script>

<template>
  <section ref="root" class="showcase" :data-reduced="reduced" aria-label="CPE加加产品展示">
    <header id="film-connect" class="showcase-hero">
      <div id="mobile" class="showcase-hero-layout content-width" tabindex="-1">
        <div class="showcase-lead">
          <img v-if="home" class="showcase-app-icon" :src="appIcon" width="54" height="54" alt="" />
          <p v-else class="showcase-kicker">产品功能</p>
          <h1 v-if="home" id="home-title">CPE加加</h1>
          <h1 v-else id="product-title">连接与网络诊断</h1>
          <p v-if="home" class="showcase-subtitle">4G / 5G CPE 管理工具</p>
          <p class="showcase-intro">
            {{
              home
                ? '查看小区和信号质量，锁频后用测速检查效果。'
                : '分别查看主载波和辅载波的信号。锁频后可回读设备配置，再用测速和 Ping 检查链路。'
            }}
          </p>
          <div class="showcase-actions">
            <RouterLink class="showcase-download" to="/download"
              ><SiteIcon name="download" :size="18" />下载 CPE加加</RouterLink
            >
            <RouterLink v-if="home" class="showcase-text-link" to="/product">产品功能</RouterLink>
            <RouterLink
              v-if="home"
              class="showcase-text-link"
              :to="{ path: '/product', hash: '#desktop' }"
              >桌面版</RouterLink
            >
          </div>
        </div>
        <figure
          class="showcase-preview showcase-preview-hero"
          data-preview="connect"
          :data-held="progress('connect') === 1"
        >
          <div
            class="showcase-hero-art"
            role="img"
            aria-label="Android 连接页在主载波和辅载波之间切换。当前小区、频段和射频质量的读数随载波更新。"
          >
            <FilmArtwork scene="connect" :progress="progress('connect')" />
          </div>
          <figcaption><span>Android 连接看板</span><span>3.7.2 预览 · 示例数据</span></figcaption>
        </figure>
      </div>
    </header>

    <slot name="after-hero" />

    <nav v-if="!home" class="showcase-index content-width" aria-label="产品目录">
      <RouterLink
        v-for="{ hash, text } in productLinks"
        :key="hash"
        :to="{ path: '/product', hash }"
        :aria-current-value="currentLocation(hash) ? 'location' : 'false'"
        >{{ text }}</RouterLink
      >
    </nav>

    <div class="showcase-chapters content-width">
      <section
        v-for="act in acts"
        :key="act.id"
        class="showcase-act"
        :data-act="act.id"
        :aria-labelledby="act.items.length === 1 ? 'title-' + act.items[0]!.scene : 'act-' + act.id"
      >
        <header v-if="act.items.length > 1" class="showcase-act-heading">
          <h2 :id="'act-' + act.id">{{ act.title }}</h2>
        </header>
        <ShowcaseChapter
          v-for="item in act.items"
          :key="item.scene"
          :item="item"
          :progress="progress(item.scene)"
          :standalone="act.items.length === 1"
        />
      </section>
    </div>
  </section>
</template>
