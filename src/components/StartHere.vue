<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { publicPackages } from '@/data/publicPackages'
import '@/styles/product-start.css'
</script>

<template>
  <section
    id="get-started"
    class="product-start content-width"
    aria-labelledby="get-started-title"
    tabindex="-1"
  >
    <h2 id="get-started-title">正式版下载</h2>
    <ul class="start-packages" role="list">
      <li v-for="{ file, key, icon, detail } in publicPackages" :key="key">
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
