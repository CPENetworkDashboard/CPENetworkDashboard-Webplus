<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { appIcon } from '@/content'
import { useAnalytics } from '@/composables/useAnalytics'
import { siteIdentity } from '@/data/siteIdentity'
import '@/styles/site-footer.css'

const { totalDownloads, totalVisits, valueOrPreview } = useAnalytics()
const hostname = typeof window === 'undefined' ? undefined : window.location.hostname
const filing = siteIdentity.filing?.hostname === hostname ? siteIdentity.filing : undefined
</script>

<template>
  <footer class="site-footer content-width">
    <div class="site-footer-top">
      <div class="site-footer-identity">
        <RouterLink class="site-footer-brand" to="/"
          ><img :src="appIcon" width="33" height="33" alt="" loading="lazy" />CPE加加
          <small>CPE++</small></RouterLink
        >
        <p>面向 4G / 5G CPE 的网络管理与诊断工具。</p>
      </div>
      <nav aria-label="页脚导航">
        <ul class="site-footer-links" role="list">
          <li><RouterLink to="/product">产品功能</RouterLink></li>
          <li>
            <RouterLink to="/status"><SiteIcon name="activity" :size="15" />服务状态</RouterLink>
          </li>
          <li><RouterLink to="/download">下载应用</RouterLink></li>
          <li><RouterLink to="/about">关于与支持</RouterLink></li>
          <li><RouterLink to="/changelog">更新日志</RouterLink></li>
          <li>
            <a
              href="https://github.com/CPENetworkDashboard"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SiteIcon name="github" :size="15" />GitHub
            </a>
          </li>
        </ul>
      </nav>
    </div>
    <div class="site-footer-bottom">
      <div class="site-footer-legal">
        <p>© 2026 yuan-666, chazime and contributors. All rights reserved.</p>
        <a
          v-if="filing"
          class="site-footer-filing"
          :href="filing.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ filing.number }}
        </a>
      </div>
      <div class="site-footer-stats" aria-label="官网统计">
        <span
          >访问 <b>{{ valueOrPreview(totalVisits) }}</b></span
        >
        <span
          >下载 <b>{{ valueOrPreview(totalDownloads) }}</b></span
        >
      </div>
    </div>
  </footer>
</template>
