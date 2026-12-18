<script setup lang="ts">
import { computed } from 'vue'
import { radioCarriers, type ShowcaseCarrier, words } from './data'
import { level, score } from './quality'
import FilmTrace from './FilmTrace.vue'

const props = defineProps<{ carrier: ShowcaseCarrier }>()
const strength = computed(() => level('RSRP', props.carrier.rf[0]!)!)
const [start, end] = radioCarriers.map(({ rf }) => score[level('RSRP', rf[0]!)!])
const gauge = { '--gauge-from': start, '--gauge-to': end }
</script>

<template>
  <div class="hero-panels">
    <div class="hero-panel hero-cell" data-panel="cell" :data-carrier="carrier.label">
      <i class="hero-wire-pin" data-wire-target="cell" aria-hidden="true"></i>
      <FilmTrace />
      <header>
        <h3>当前小区</h3>
        <span>{{ carrier.type === 'P' ? '主载波' : '辅载波' }}</span>
      </header>
      <div class="hero-reading">
        <b :key="carrier.values[0]">{{ carrier.values[0] }}</b
        ><span>{{ carrier.values[5] }}</span>
      </div>
      <div class="carrier-pair" aria-hidden="true">
        <span
          v-for="item in radioCarriers"
          :key="item.type"
          :data-active="item.type === carrier.type"
        >
          {{ item.type === 'P' ? '主' : '辅' }} {{ item.values[0] }}
        </span>
      </div>
      <dl class="hero-metrics">
        <div>
          <dt>ARFCN</dt>
          <dd>{{ carrier.values[1] }}</dd>
        </div>
        <div>
          <dt>PCI</dt>
          <dd>{{ carrier.values[2] }}</dd>
        </div>
      </dl>
    </div>
    <div class="hero-panel hero-rf" data-panel="radio" :data-carrier="carrier.label">
      <i class="hero-wire-pin" data-wire-target="radio" aria-hidden="true"></i>
      <FilmTrace />
      <header>
        <h3>射频质量</h3>
        <span class="hero-grade">{{ words[strength] }}</span>
      </header>
      <div class="hero-reading">
        <b :key="carrier.rf[0]">{{ carrier.rf[0] }}</b
        ><span>dBm</span>
      </div>
      <div class="hero-reading-scale" :style="gauge"><span>RSRP</span><i></i></div>
      <dl class="hero-metrics">
        <div>
          <dt>RSRQ</dt>
          <dd>{{ carrier.rf[1] }}<span> dB</span></dd>
        </div>
        <div>
          <dt>SINR</dt>
          <dd>{{ carrier.rf[2] }}<span> dB</span></dd>
        </div>
      </dl>
    </div>
  </div>
</template>
