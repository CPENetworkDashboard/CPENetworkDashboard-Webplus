<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import AndroidShowcase from '@/components/AndroidShowcase.vue'
import StartHere from '@/components/StartHere.vue'
</script>

<template>
  <div class="overview">
    <AndroidShowcase home>
      <template #after-hero><StartHere /></template>
    </AndroidShowcase>
    <div class="home-next content-width">
      <div class="home-next-inner">
        <h2>用自己的设备试一试</h2>
        <div>
          <RouterLink class="action primary" to="/download">下载 CPE加加</RouterLink>
          <RouterLink class="action" to="/product"
            >查看完整功能 <SiteIcon name="arrow-right" :size="16"
          /></RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
