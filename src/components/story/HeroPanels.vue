<script setup lang="ts">
import { computed } from 'vue'
import { showcaseCarrier, words } from './data'
import { level, score } from './quality'
import FilmTrace from './FilmTrace.vue'

const props = defineProps<{ progress: number }>()
const carrier = computed(() => showcaseCarrier(props.progress))
const strength = computed(() => level('RSRP', carrier.value.rf[0]!)!)
</script>

<template>
  <div class="hero-panels">
    <div class="hero-panel hero-cell" data-panel="cell" :data-carrier="carrier.label">
      <FilmTrace />
      <header>
        <h3>当前小区</h3>
        <span>{{ carrier.type === 'P' ? '主载波' : '辅载波' }}</span>
      </header>
      <div class="hero-reading">
        <b :key="carrier.values[0]">{{ carrier.values[0] }}</b
        ><span>{{ carrier.values[5] }}</span>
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
      <FilmTrace />
      <header>
        <h3>射频质量</h3>
        <span>{{ words[strength] }}</span>
      </header>
      <div class="hero-reading">
        <b :key="carrier.rf[0]">{{ carrier.rf[0] }}</b
        ><span>dBm</span>
      </div>
      <div class="hero-reading-scale" :style="{ '--fill': score[strength] }">
        <span>RSRP</span><i></i>
      </div>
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
