<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AndroidShowcase from '@/components/AndroidShowcase.vue'
import StartHere from '@/components/StartHere.vue'
</script>

<template>
  <div class="overview">
    <AndroidShowcase home>
      <template #after-hero>
        <StartHere />
        <slot name="privacy" />
      </template>
    </AndroidShowcase>
    <nav class="home-next content-width" aria-label="更多产品信息">
      <RouterLink to="/product">查看完整功能</RouterLink>
      <RouterLink class="action primary" to="/download">下载 CPE加加</RouterLink>
    </nav>
  </div>
</template>
