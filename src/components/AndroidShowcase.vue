<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useShowcaseMotion } from '@/composables/useShowcaseMotion'
import { appIcon } from '@/content'
import { chapters, linkedScene, type SceneId } from './story/film'
import ShowcaseChapter from './story/ShowcaseChapter.vue'
import ShowcaseFrame from './story/ShowcaseFrame.vue'
import SiteIcon from './SiteIcon.vue'
import '@/styles/scroll-film.css'

const props = defineProps<{ home?: boolean }>()
const route = useRoute()
const productLinks = [
  { hash: '#mobile', text: 'Android' },
  { hash: '#film-lock', text: '锁频' },
  { hash: '#film-speed', text: '测速' },
  { hash: '#desktop', text: '桌面端' },
  { hash: '#devices', text: '支持的设备', short: '设备' },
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
const { playheadFor, reduced, compact, location } = useShowcaseMotion(root)
const opening = { playhead: playheadFor('connect') }

function currentLocation(hash: string) {
  if (location.value) return '#' + location.value === hash
  if (route.hash) return route.hash === hash
  const scene = linkedScene(route.query.view)
  if (!scene) return false
  if (hash === '#mobile') return scene === 'connect'
  if (hash === '#desktop') return scene.startsWith('desktop-')
  return hash === '#film-' + scene
}
</script>

<template>
  <section
    ref="root"
    class="showcase"
    :data-home="Boolean(home)"
    :data-reduced="reduced"
    :data-compact="compact"
    aria-label="CPE加加产品展示"
  >
    <header id="film-connect" class="showcase-hero">
      <div
        id="mobile"
        class="showcase-hero-track content-width"
        :data-tour-stop="!home || undefined"
        tabindex="-1"
      >
        <div class="showcase-hero-layout">
          <div class="showcase-lead">
            <img
              v-if="home"
              class="showcase-app-icon"
              :src="appIcon"
              width="54"
              height="54"
              alt=""
            />
            <p v-else-if="!compact" class="showcase-kicker">产品功能</p>
            <h1 v-if="home" id="home-title"><span class="showcase-wordmark">CPE</span>加加</h1>
            <h1 v-else id="product-title">连接与网络诊断</h1>
            <p v-if="home" class="showcase-subtitle">4G / 5G CPE 管理工具</p>
            <p v-if="!home || !compact" class="showcase-intro">
              {{
                home
                  ? '查看小区和信号质量，锁频后测速验证。'
                  : compact
                    ? '查看信号、锁频和测速。'
                    : '分别查看主载波和辅载波的信号。锁频后可回读设备配置，再用测速和 Ping 检查链路。'
              }}
            </p>
            <div class="showcase-actions">
              <RouterLink class="showcase-download" to="/download"
                ><SiteIcon name="download" :size="18" />下载 CPE加加</RouterLink
              >
              <RouterLink v-if="home && !compact" class="showcase-text-link" to="/product"
                >产品功能</RouterLink
              >
              <RouterLink
                v-if="home && !compact"
                class="showcase-text-link"
                :to="{ path: '/product', hash: '#desktop' }"
                >桌面版</RouterLink
              >
            </div>
          </div>
          <ShowcaseFrame
            scene="connect"
            caption="Android 连接看板"
            :playhead="opening.playhead"
            :compact
          />
        </div>
      </div>
    </header>

    <slot name="after-hero" />

    <nav v-if="!home" class="showcase-index" aria-label="产品目录">
      <div class="showcase-index-inner content-width">
        <RouterLink
          v-for="link in productLinks"
          :key="link.hash"
          v-slot="{ href, navigate }"
          :to="{ path: '/product', hash: link.hash }"
          custom
        >
          <a
            :href="href"
            :aria-label="link.text"
            :aria-current="currentLocation(link.hash) ? 'location' : undefined"
            @click="navigate"
          >
            <template v-if="'short' in link">
              <span class="showcase-index-long">{{ link.text }}</span
              ><span class="showcase-index-short">{{ link.short }}</span>
            </template>
            <template v-else>{{ link.text }}</template>
          </a>
        </RouterLink>
        <RouterLink v-if="!compact" class="showcase-index-download" to="/download"
          ><SiteIcon name="download" :size="17" />下载</RouterLink
        >
      </div>
    </nav>

    <div class="showcase-chapters content-width">
      <section
        v-for="act in acts"
        :key="act.id"
        class="showcase-act"
        :data-act="act.id"
        :aria-labelledby="act.items.length === 1 ? 'title-' + act.items[0]!.scene : 'act-' + act.id"
      >
        <header v-if="act.items.length > 1" :class="compact ? 'sr-only' : 'showcase-act-heading'">
          <h2 :id="'act-' + act.id">{{ act.title }}</h2>
        </header>
        <ShowcaseChapter
          v-for="item in act.items"
          :key="item.scene"
          :item="item"
          :compact
          :playhead="playheadFor(item.scene)"
          :standalone="act.items.length === 1"
          :indexed="!home"
        />
      </section>
    </div>
    <slot name="after-chapters" />
  </section>
</template>
