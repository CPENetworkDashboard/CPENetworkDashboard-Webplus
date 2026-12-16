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
  const narrow = width < 680
  const lines = narrow ? 18 : 34
  field.value.querySelectorAll('canvas').forEach((canvas, layer) => {
    const context = canvas.getContext('2d')
    if (!context) return
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    // Draw at CSS pixel resolution: a stroke keeps its weight on both portrait and wide screens.
    context.scale(scale, scale)
    if (layer) context.transform(-1, 0, 0, 1, width, 0)
    const color = layer ? '#19b5b1' : '#397eff'
    const ink = context.createLinearGradient(0, 0, width, 0)
    ink.addColorStop(0, color + '00')
    ink.addColorStop(0.1, color)
    ink.addColorStop(0.48, layer ? '#74e4de' : '#8abaff')
    ink.addColorStop(0.9, color)
    ink.addColorStop(1, color + '00')
    context.strokeStyle = ink
    // Fan two ribbons out from the antenna. Compress the near edge to catch the light.
    const reach = narrow ? 0.68 : 1
    for (let i = 0; i < lines; i++) {
      const t = 1 - Math.cos((i / (lines - 1)) * Math.PI * 0.5)
      context.lineWidth = i === 0 ? 1.5 : 0.85
      context.globalAlpha = (layer ? 0.38 : 0.48) * (1 - 0.87 * t)
      const y = (value: number) => (0.5 + (value - 0.5) * reach) * height
      context.beginPath()
      context.moveTo(0, y(0.47 + 0.36 * t))
      context.bezierCurveTo(
        width * 0.16,
        y(1.18 - 0.56 * t),
        width * 0.32,
        y(0.86 + 0.22 * t),
        width * 0.5,
        y(0.46 + 0.07 * t)
      )
      context.bezierCurveTo(
        width * 0.68,
        y(0.06 - 0.08 * t),
        width * 0.82,
        y(0.09 + 0.71 * t),
        width,
        y(0.59 - 0.44 * t)
      )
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
