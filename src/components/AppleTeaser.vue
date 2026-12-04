<script setup lang="ts">
import SiteIcon from '@/components/SiteIcon.vue'
import '@/styles/apple-teaser.css'
</script>

<template>
  <p id="iphone" class="apple-teaser" tabindex="-1">
    <SiteIcon name="apple" :size="17" class="apple-teaser-mark" />
    <span class="apple-teaser-copy">
      <span class="apple-teaser-kicker" lang="en">One more thing.</span>
      <span>iPhone / iPad 即将见面</span>
    </span>
  </p>
</template>
