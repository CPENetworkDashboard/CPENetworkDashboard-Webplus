<script setup lang="ts">
const emit = defineEmits<{ choice: [allow: boolean] }>()
</script>

<template>
  <div class="privacy-notice" role="region" aria-label="访问统计偏好">
    <div>
      <strong>访问统计</strong>
      <p>
        允许记录访问页面、来源、系统、浏览器和粗略地区，用于了解官网使用情况。安装包下载量单独统计。
      </p>
    </div>
    <div class="notice-actions">
      <button type="button" @click="emit('choice', false)">仅浏览</button>
      <button type="button" @click="emit('choice', true)">允许统计</button>
    </div>
  </div>
</template>
