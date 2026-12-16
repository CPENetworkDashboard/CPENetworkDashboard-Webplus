<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { changelogEntries, downloads } from '@/content'
import { platformAdviceMap } from '@/utils/platform'

const primaryIds = new Set(Object.values(platformAdviceMap).map((advice) => advice.primaryId))
const route = useRoute()
const requested = computed(
  () =>
    changelogEntries.find((entry) => '#release-' + entry.version === route.hash) ??
    changelogEntries[0]
)
const releases = changelogEntries.map((entry) => {
  const files = downloads.filter((file) => file.version === entry.version)
  const currentPlatforms = files
    .filter((file) => primaryIds.has(file.id))
    .map((file) => file.platform)
  return { entry, files, currentPlatforms }
})
</script>

<template>
  <section class="content-width sp-page" aria-labelledby="changelog-title">
    <header class="sp-header">
      <div>
        <h1 id="changelog-title">更新日志</h1>
        <p>Android、macOS 和 Windows 的版本变更。</p>
      </div>
      <RouterLink class="sp-link" to="/download">前往下载页</RouterLink>
    </header>

    <div class="sp-releases">
      <details
        v-for="{ entry, files, currentPlatforms } in releases"
        :id="'release-' + entry.version"
        :key="entry.version"
        class="sp-release"
        tabindex="-1"
        :open="entry === requested"
      >
        <summary>
          <h2>
            <time :datetime="entry.date">{{ entry.date }}</time>
            <span class="sp-release-version">{{ entry.version }}</span>
            <small v-if="currentPlatforms.length"
              >{{ currentPlatforms.join(' / ') }} 当前版本</small
            >
            <small v-else-if="files.length">{{ files[0].platform }} 旧版可下载</small>
            <small v-else>历史记录</small>
            <SiteIcon class="sp-chevron" name="chevron" :size="18" />
          </h2>
        </summary>
        <div class="sp-release-body">
          <p>{{ entry.lead }}</p>
          <section v-for="section in entry.sections" :key="section.title">
            <h3>{{ section.title }}</h3>
            <ul>
              <li v-for="item in section.items" :key="item">{{ item }}</li>
            </ul>
          </section>
          <nav v-if="files.length" class="sp-links" :aria-label="entry.version + ' 安装包'">
            <RouterLink
              v-for="file in files"
              :key="file.id"
              :to="{ path: '/download', query: { file: file.id } }"
              >下载 {{ file.platform }}
              {{ file.fileName.split('.').pop()?.toUpperCase() }}</RouterLink
            >
          </nav>
        </div>
      </details>
    </div>
  </section>
</template>

<style src="../styles/support-pages.css"></style>
