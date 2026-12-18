<script lang="ts">
// An illustration, not a measured spectrum. Reuse the paths across visits to the home page.
const peaks = [
  { center: 0.34, depth: 0.44, spread: 0.134, height: 150 },
  { center: 0.69, depth: 0.32, spread: 0.11, height: 128 },
]
const projectX = (x: number, depth: number) => x * 760 - 80 + depth * 52
const sections = Array.from({ length: 42 }, (_, row) => {
  const depth = row / 41
  const points = Array.from({ length: 129 }, (_, col) => {
    const x = col / 128
    let y = 156 + depth * 80 + Math.cos(12 * x + depth * 4) * 8
    for (const peak of peaks) {
      const dx = (x - peak.center) / peak.spread
      const dz = (depth - peak.depth) / 0.43
      y -= peak.height * Math.exp(-dx * dx - dz * dz)
    }
    return `${Math.round(projectX(x, depth))},${Math.round(y * 10) / 10}`
  })
  return {
    path: `M${points.join('L')}`,
    opacity: 0.12 + 0.8 * Math.sin((Math.PI * (row + 1)) / 43) ** 2,
  }
})
</script>

<script setup lang="ts">
import { useId } from 'vue'
import { carrierReadings, radioCarriers } from './data'

const strength = carrierReadings[0]!
const clarity = carrierReadings[2]!
const lineId = useId()
const landmarks = peaks.map(({ center, depth }, i) => ({
  x: `${(projectX(center, depth) / 640) * 100}%`,
  band: radioCarriers[i]!.values[0],
}))
</script>

<template>
  <section class="carrier-study" aria-labelledby="study-title">
    <div class="study-layout content-width">
      <div class="study-intro">
        <h2 id="study-title">看懂主辅载波</h2>
        <p v-if="strength.higherBand && clarity.higherBand">
          这组示例中，<b>{{ strength.higherBand }}</b> 的接收功率高
          <b>{{ strength.delta }} dB</b>，<b>{{ clarity.higherBand }}</b> 的<span>信干噪比</span>高
          <b>{{ clarity.delta }} dB</b>。信号更强，不代表网速更快。
        </p>
        <p v-else>对照同一次连接的接收功率、接收质量和信干噪比。实际速率还要看测速结果。</p>
        <div class="study-plot" aria-hidden="true">
          <svg class="study-surface" viewBox="0 0 640 242" focusable="false">
            <defs>
              <linearGradient :id="lineId">
                <stop stop-color="#659eff" stop-opacity="0" />
                <stop offset=".23" stop-color="#669aff" />
                <stop offset=".42" stop-color="#a8d5ff" />
                <stop offset=".66" stop-color="#57e1ce" />
                <stop offset=".83" stop-color="#3ab7be" />
                <stop offset="1" stop-color="#3ab7be" stop-opacity="0" />
              </linearGradient>
            </defs>
            <g :stroke="`url(#${lineId})`" fill="none" stroke-width="1.2">
              <path
                v-for="(line, index) in sections"
                :key="index"
                :d="line.path"
                :opacity="line.opacity"
              />
            </g>
          </svg>
          <span
            v-for="point in landmarks"
            :key="point.band"
            class="study-marker"
            :style="{ left: point.x }"
            >{{ point.band }}</span
          >
        </div>
      </div>
      <table class="study-grid">
        <caption>
          5G 载波聚合 · 示例数据
        </caption>
        <thead>
          <tr>
            <th scope="col">射频指标</th>
            <th v-for="carrier in radioCarriers" :key="carrier.type" scope="col">
              <span>{{ carrier.type === 'P' ? '主载波' : '辅载波' }}</span>
              <b>{{ carrier.values[0] }}</b>
            </th>
            <th class="study-difference" scope="col">相差</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="reading in carrierReadings" :key="reading.metric">
            <th scope="row">
              <b>{{ reading.metric }}</b
              ><span>{{ reading.description }}</span>
            </th>
            <td v-for="(value, index) in reading.values" :key="index">
              <b>{{ value }}</b> <span>{{ reading.unit }}</span>
            </td>
            <td class="study-difference">{{ reading.delta }}&nbsp;dB</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped src="../../styles/carrier-study.css"></style>
