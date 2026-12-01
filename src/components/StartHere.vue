<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { downloads } from '@/content'
import { platformAdviceMap } from '@/utils/platform'
import '@/styles/product-start.css'

const platforms = [
  { key: 'android', icon: 'android', detail: 'APK · Android 8.0+' },
  { key: 'macos', icon: 'apple', detail: 'DMG · Apple 芯片' },
  { key: 'windows', icon: 'windows', detail: 'EXE · 64 位' },
] as const
const packages = platforms.flatMap((platform) => {
  const file = downloads.find((item) => item.id === platformAdviceMap[platform.key].primaryId)
  return file ? [{ ...platform, file }] : []
})
</script>

<template>
  <section
    id="get-started"
    class="product-start content-width"
    aria-labelledby="get-started-title"
    tabindex="-1"
  >
    <h2 id="get-started-title">按平台下载</h2>
    <ul class="start-packages" role="list">
      <li v-for="{ file, key, icon, detail } in packages" :key="key">
        <RouterLink class="start-package" :to="{ path: '/download', query: { file: file.id } }">
          <span class="start-platform-icon"><SiteIcon :name="icon" :size="20" /></span>
          <span class="start-platform">
            <strong>{{ file.platform }}</strong>
            <span>{{ detail }}</span>
          </span>
          <span class="start-version">v{{ file.version }}</span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
