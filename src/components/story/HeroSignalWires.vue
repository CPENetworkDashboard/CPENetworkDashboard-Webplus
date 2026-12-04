<script setup lang="ts">
const wires = ['cell', 'radio'] as const
</script>

<template>
  <svg
    class="hero-wires"
    viewBox="0 0 1000 1000"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <g v-for="wire in wires" :key="wire" :data-wire="wire">
      <path class="hero-wire-base" pathLength="1" />
      <path class="hero-wire-pulse" pathLength="1" />
    </g>
  </svg>
</template>
