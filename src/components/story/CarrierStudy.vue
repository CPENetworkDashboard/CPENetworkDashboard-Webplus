<script setup lang="ts">
import { carrierReadings, radioCarriers } from './data'

const strength = carrierReadings[0]!
const clarity = carrierReadings[2]!

// A perspective wire surface, for illustration only. Build the paths once, not on scroll.
// The two crests share the colours of the corresponding columns in the table.
const crest = (x: number, depth: number, center: number, near: number, spread: number) =>
  Math.exp(-(((x - center) / spread) ** 2 + ((depth - near) / 0.43) ** 2))
const sections = Array.from({ length: 42 }, (_, row) => {
  const depth = row / 41
  const points = Array.from({ length: 165 }, (_, col) => {
    const x = col / 164
    const rise = 150 * crest(x, depth, 0.34, 0.44, 0.134) + 128 * crest(x, depth, 0.69, 0.32, 0.11)
    const floor = 156 + depth * 80 + Math.cos(12 * x + depth * 4) * 8
    return [Math.round(x * 760 - 80 + depth * 52), Math.round((floor - rise) * 10) / 10].join(',')
  })
  return `M${points.join('L')}`
})
</script>

<template>
  <section class="carrier-study" aria-labelledby="study-title">
    <div class="study-layout content-width">
      <div class="study-intro">
        <h2 id="study-title">看懂主辅载波</h2>
        <p v-if="strength.higherBand && clarity.higherBand">
          这组示例中，<b>{{ strength.higherBand }}</b> 的接收功率高
          <b>{{ strength.delta }} dB</b>，而 <b>{{ clarity.higherBand }}</b> 的信干噪比高
          <b>{{ clarity.delta }} dB</b>。信号强度和信号质量要分开看。
        </p>
        <p v-else>对照同一次连接的接收功率、接收质量和信干噪比。实际速率还要看测速结果。</p>
        <svg class="study-surface" viewBox="0 0 640 242" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="study-line">
              <stop stop-color="#659eff" stop-opacity="0" />
              <stop offset=".23" stop-color="#669aff" />
              <stop offset=".42" stop-color="#a8d5ff" />
              <stop offset=".66" stop-color="#57e1ce" />
              <stop offset=".83" stop-color="#3ab7be" />
              <stop offset="1" stop-color="#3ab7be" stop-opacity="0" />
            </linearGradient>
          </defs>
          <g stroke="url(#study-line)" fill="none" stroke-width="1.2">
            <path
              v-for="(line, index) in sections"
              :key="index"
              :d="line"
              :opacity="0.12 + 0.8 * Math.sin((Math.PI * (index + 1)) / (sections.length + 1)) ** 2"
            />
          </g>
        </svg>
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
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped src="../../styles/carrier-study.css"></style>
