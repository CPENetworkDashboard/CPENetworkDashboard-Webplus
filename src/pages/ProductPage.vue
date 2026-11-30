<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AndroidShowcase from '@/components/AndroidShowcase.vue'
import SiteIcon from '@/components/SiteIcon.vue'
import { deviceQueryLimit, searchSupportedDevices } from '@/utils/device-search'
import '@/styles/product-start.css'

const route = useRoute()
const search = ref('')
watch(
  () => route.query.q,
  (q) => {
    search.value = typeof q === 'string' ? q.slice(0, deviceQueryLimit) : ''
  },
  { immediate: true }
)
const filteredDevices = computed(() => searchSupportedDevices(search.value))
</script>

<template>
  <div class="guide-backdrop">
    <AndroidShowcase />
    <div class="product-guide content-width showcase-compat">
      <section
        id="devices"
        class="guide-section device-directory"
        aria-labelledby="devices-title"
        tabindex="-1"
      >
        <div class="section-intro">
          <div>
            <h2 id="devices-title">设备兼容性</h2>
            <p>锁频、锁小区等功能取决于具体机型和固件。</p>
          </div>
          <label class="device-search"
            ><SiteIcon name="search" :size="18" /><span class="sr-only">搜索厂商或型号</span
            ><input
              v-model="search"
              type="search"
              name="device-search"
              :maxlength="deviceQueryLimit"
              placeholder="搜索厂商或型号"
              autocomplete="off"
              autocapitalize="none"
              :spellcheck="false"
          /></label>
        </div>
        <p class="sr-only" role="status">
          {{ search.trim() ? `找到 ${filteredDevices.length} 个匹配厂商` : '' }}
        </p>
        <div class="device-directory-table">
          <div v-for="[brand, models] in filteredDevices" :key="brand">
            <strong>{{ brand }}</strong>
            <p>{{ models }}</p>
          </div>
          <p v-if="!filteredDevices.length" class="device-no-results">
            未找到匹配机型。试试厂商名称，或到<RouterLink to="/about">关于页面</RouterLink
            >联系开发者。
          </p>
        </div>
      </section>
      <div class="guide-get">
        <p>Android、macOS 和 Windows 安装包</p>
        <RouterLink class="action primary" to="/download"
          ><SiteIcon name="download" :size="18" />下载 CPE加加</RouterLink
        >
      </div>
    </div>
  </div>
</template>
