<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { deviceSupport } from '@/data/device-support'
</script>

<template>
  <div class="product-guide content-width showcase-compat">
    <section
      id="devices"
      class="device-support"
      data-tour-stop
      aria-labelledby="devices-title"
      tabindex="-1"
    >
      <header class="device-support-heading">
        <h2 id="devices-title">支持的设备</h2>
        <p>以下是 Android 版的适配范围。锁频段、锁小区等功能以具体型号和固件为准。</p>
      </header>
      <ul class="device-support-list" aria-label="按品牌列出的设备" role="list">
        <li v-for="family in deviceSupport" :key="family.id" class="device-family">
          <h3>
            {{ family.brand }} <span>{{ family.mark }}</span>
          </h3>
          <ul class="device-models" :aria-label="family.brand + ' · 机型'" role="list">
            <li
              v-for="model in family.models"
              :key="model.name"
              class="device-model"
              :class="{ 'device-model-noted': model.note }"
            >
              <strong>{{ model.name }}</strong>
              <span v-if="model.note">{{ model.note }}</span>
            </li>
          </ul>
        </li>
      </ul>
      <footer class="device-support-footer">
        <p>没看到你的型号？<RouterLink to="/about">关于页面</RouterLink>有用户交流群的联系方式。</p>
        <RouterLink class="action primary" to="/download"
          ><SiteIcon name="download" :size="18" />下载 CPE加加</RouterLink
        >
      </footer>
    </section>
  </div>
</template>

<style scoped src="../styles/device-support.css"></style>
