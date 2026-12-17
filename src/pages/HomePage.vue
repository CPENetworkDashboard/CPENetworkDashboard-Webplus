<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AndroidShowcase from '@/components/AndroidShowcase.vue'
import AppleTeaser from '@/components/AppleTeaser.vue'
import StartHere from '@/components/StartHere.vue'
import CarrierStudy from '@/components/story/CarrierStudy.vue'
</script>

<template>
  <div class="overview">
    <AndroidShowcase home>
      <template #after-hero>
        <StartHere />
        <slot name="privacy" />
        <CarrierStudy />
      </template>
    </AndroidShowcase>
    <section class="home-next content-width" aria-labelledby="home-next-title">
      <div class="home-next-row">
        <div>
          <h2 id="home-next-title">开始使用 CPE加加</h2>
          <p class="home-next-intro">按平台选择安装包，或查看初次使用说明。</p>
        </div>
        <div class="home-next-links">
          <RouterLink class="action primary" to="/download">下载 CPE加加</RouterLink>
          <RouterLink
            class="home-next-more"
            :to="{ path: '/download', hash: '#first-connection-title' }"
            >初次使用</RouterLink
          >
          <RouterLink class="home-next-more" to="/product">查看完整功能</RouterLink>
        </div>
      </div>
      <AppleTeaser />
    </section>
  </div>
</template>
