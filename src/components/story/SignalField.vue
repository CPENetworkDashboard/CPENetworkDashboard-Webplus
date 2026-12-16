<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const field = ref<HTMLElement>()
let observer: ResizeObserver | undefined

// Rasterize the two line families only on resize. The film clock moves the finished layers.
function draw() {
  if (!field.value) return
  const { clientWidth: width, clientHeight: height } = field.value
  if (!width || !height) return
  const scale = Math.min(window.devicePixelRatio || 1, 2, 3200 / width)
  const lines = width < 640 ? 14 : 26
  field.value.querySelectorAll('canvas').forEach((canvas, layer) => {
    const context = canvas.getContext('2d')
    if (!context) return
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    context.scale(width * scale, height * scale)
    context.lineWidth = 1 / height
    // Fade the free ends so the two layers unfold without a visible canvas edge.
    const color = layer ? '#16b6ae' : '#4386ff'
    const ink = context.createLinearGradient(0, 0, 1, 0)
    ink.addColorStop(0, color + '00')
    ink.addColorStop(0.12, color)
    ink.addColorStop(0.88, color)
    ink.addColorStop(1, color + '00')
    context.strokeStyle = ink
    if (layer) context.transform(-1, 0, 0, 1, 1, 0)
    for (let i = 0; i < lines; i++) {
      const t = i / (lines - 1)
      context.globalAlpha = (layer ? 0.23 : 0.31) * (1 - 0.76 * t)
      context.beginPath()
      context.moveTo(0, 0.64 + t * 0.25)
      context.bezierCurveTo(0.21, 0.98 - t * 0.44, 0.31, 0.82 + t * 0.23, 0.5, 0.47 + t * 0.1)
      context.bezierCurveTo(0.69, 0.12 - t * 0.03, 0.81, 0.17 + t * 0.61, 1, 0.44 - t * 0.23)
      context.stroke()
    }
  })
}

onMounted(() => {
  if (!field.value || typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(draw)
  observer.observe(field.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div ref="field" class="hero-field" aria-hidden="true">
    <canvas></canvas>
    <canvas></canvas>
  </div>
</template>
