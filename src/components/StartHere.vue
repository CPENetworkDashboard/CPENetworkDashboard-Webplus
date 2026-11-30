<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { downloads } from '@/content'
import { platformAdviceMap } from '@/utils/platform'
import { deviceQueryLimit } from '@/utils/device-search'
import '@/styles/product-start.css'

const model = ref('')
const router = useRouter()
const platforms = [
  { key: 'android', icon: 'android', detail: 'APK · Android 8.0+' },
  { key: 'macos', icon: 'apple', detail: 'DMG · Apple 芯片' },
  { key: 'windows', icon: 'windows', detail: 'EXE · 64 位' },
] as const
const packages = platforms.flatMap((platform) => {
  const file = downloads.find((item) => item.id === platformAdviceMap[platform.key].primaryId)
  return file ? [{ ...platform, file }] : []
})

function searchDevices() {
  const q = model.value.trim()
  return router.push({ path: '/product', hash: '#devices', query: q ? { q } : {} })
}
</script>

<template>
  <section
    id="get-started"
    class="product-start content-width"
    aria-label="机型查询和下载"
    tabindex="-1"
  >
    <form
      class="start-lookup"
      role="search"
      aria-labelledby="start-model-title"
      @submit.prevent="searchDevices"
    >
      <h2 id="start-model-title"><label for="start-model">查找适配机型</label></h2>
      <div class="start-query">
        <div class="start-input">
          <SiteIcon name="search" :size="19" />
          <input
            id="start-model"
            v-model="model"
            type="search"
            name="q"
            :maxlength="deviceQueryLimit"
            autocomplete="off"
            autocapitalize="none"
            :spellcheck="false"
            placeholder="H153-381 / 华为"
          />
        </div>
        <button type="submit">查询</button>
      </div>
      <p>输入 CPE 型号或厂商名称，查看是否适配。</p>
    </form>
    <div class="start-packages">
      <h2>按平台下载</h2>
      <ul role="list">
        <li v-for="{ file, key, icon, detail } in packages" :key="key">
          <RouterLink :to="{ path: '/download', query: { file: file.id } }">
            <div class="start-platform">
              <SiteIcon :name="icon" :size="20" /><strong>{{ file.platform }}</strong>
            </div>
            <span class="start-detail">{{ detail }}</span>
            <span class="start-version"
              >v{{ file.version }} <SiteIcon name="arrow-right" :size="15"
            /></span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </section>
</template>
