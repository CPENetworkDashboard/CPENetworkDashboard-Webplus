<script setup lang="ts">
import AndroidShowcase from '@/components/AndroidShowcase.vue'
import DeviceSupport from '@/components/DeviceSupport.vue'
</script>

<template>
  <div class="guide-backdrop">
    <AndroidShowcase>
      <template #after-hero><slot name="privacy" /></template>
      <template #after-chapters><DeviceSupport /></template>
    </AndroidShowcase>
  </div>
</template>
