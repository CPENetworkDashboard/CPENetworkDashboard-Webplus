<script setup lang="ts">
import { computed, useId } from 'vue'
import SiteIcon from './SiteIcon.vue'
import DesktopTiles from './story/DesktopTiles.vue'
import FilmTrace from './story/FilmTrace.vue'
import { clamp, span } from './story/quality'
import { beats } from './story/tour'
import { handsetLockBands, mobileNetwork } from '@/data/radioPreview'
import {
  desktopCell,
  desktopRadio,
  desktopPower,
  desktopTabs,
  desktopSceneTitle,
  desktopPings,
  desktopPingTargets,
  type DesktopScene,
  type DesktopMetric,
} from '@/data/desktopPreview'
import '@/styles/desktop-reel.css'

const props = defineProps<{ scene: DesktopScene; progress: number }>()
const frame = computed(() => clamp(props.progress))
const selected = computed(() => frame.value >= beats.desktopBand)
const writing = computed(
  () => frame.value >= beats.desktopApply && frame.value < beats.desktopReadback
)
const readback = computed(() => frame.value >= beats.desktopReadback)
const pulse = computed(() => span(frame.value, 0.04, 0.29) * (1 - span(frame.value, 0.35, 0.85)))
const lockStatus = computed<DesktopMetric[]>(() => [
  ['锁Band', readback.value ? '已锁定' : writing.value ? '回读中' : '未锁定'],
  ['LTE 频段', readback.value ? 'B8' : '不限'],
  ['NR 频段', '不限'],
])
const capabilities = [
  ['LTE', 'B1 / B3 / B5 / B7 / B8 / B20'],
  ['NR', 'N1 / N3 / N28 / N41 / N77 / N78'],
] as const satisfies readonly DesktopMetric[]
const bandOptions = {
  LTE: ['B1', 'B3', 'B5', 'B7', 'B8', 'B20', 'B28', 'B32', 'B38', 'B40', 'B41', 'B42', 'B43'],
  NR: handsetLockBands.NR,
}
const sampleGap = (beats.pingLast - beats.pingFirst) / (desktopPings.length - 1)
const pingPoints = desktopPings.map((ms, i) => ({
  at: i === desktopPings.length - 1 ? beats.pingLast : beats.pingFirst + i * sampleGap,
  x: 10 + i * 53,
  y: 92 - (ms - 20) * 6.8,
}))
const pingClip = useId()
const pingPath = pingPoints.map(({ x, y }, i) => (i ? 'L' : 'M') + x + ',' + y).join(' ')
const pingSamples = computed(() => pingPoints.filter(({ at }) => frame.value >= at).length)
const visiblePing = computed(() => pingPoints.slice(0, pingSamples.value))
const pingRunning = computed(() => frame.value >= beats.pingFirst && frame.value < beats.pingLast)
const pingFinished = computed(() => frame.value >= beats.pingLast)
// Reveal only the just-recorded segment. Sample count and aggregates never interpolate.
const pingDraw = computed(() => {
  const last = pingPoints[pingSamples.value - 1]
  if (!last) return { width: 0, pointIn: 0 }
  const previous = pingPoints[pingSamples.value - 2]
  if (!previous) return { width: last.x, pointIn: 1 }
  const travel = span(frame.value, last.at, last.at + sampleGap * 0.64)
  return {
    width: previous.x + (last.x - previous.x) * travel,
    pointIn: span(travel, 0.82, 1),
  }
})
const pingResults = computed<DesktopMetric[]>(() => {
  const samples = desktopPings.slice(0, pingSamples.value)
  const display = (ms: number) => (samples.length ? ms.toFixed(1) + ' ms' : '—')
  return [
    ['最后延迟', display(samples[samples.length - 1] || 0)],
    ['平均延迟', display(samples.reduce((a, b) => a + b, 0) / samples.length)],
    ['最小延迟', display(Math.min(...samples))],
    ['最大延迟', display(Math.max(...samples))],
    ['丢包率', samples.length ? '0%' : '—'],
    ['收/发', samples.length + '/' + samples.length],
  ]
})
const descriptions: Record<DesktopScene, string> = {
  'desktop-connect':
    '桌面版连接页。左侧切换设备和页面，右侧显示连接情况、当前小区、射频质量及发射功率。',
  'desktop-lock': '桌面版锁频页。锁定模式置于工作区，选中 LTE B8 后，当前状态显示设备回读结果。',
  'desktop-test':
    '桌面版的 Ping 测试页。填写目标地址和次数后，图表逐点绘制延迟，结果包含最小、最大、平均延迟和丢包率。',
}
</script>

<template>
  <div
    class="desktop-reel"
    data-testid="desktop-board"
    :data-scene="scene"
    :data-held="frame === 1"
    role="img"
    :aria-label="descriptions[scene]"
  >
    <div class="reel-window" aria-hidden="true" :style="{ '--refresh-focus': pulse }">
      <FilmTrace />
      <div class="reel-titlebar">
        <div class="reel-lights"><i></i><i></i><i></i></div>
        <strong>CPE加加</strong>
      </div>
      <div class="reel-shell">
        <aside class="reel-sidebar">
          <div class="reel-brand">
            <strong>CPE加加<small>CPE++</small></strong>
          </div>
          <div class="reel-device">
            <i></i><span>华为 V2 已登录</span><SiteIcon name="chevron" :size="14" />
          </div>
          <div class="reel-nav">
            <span
              v-for="tab in desktopTabs"
              :key="tab.label"
              :data-active="'scene' in tab && tab.scene === scene"
              ><SiteIcon :name="tab.icon" :size="16" />{{ tab.label }}</span
            >
          </div>
          <dl class="reel-status">
            <div>
              <dt>自动刷新</dt>
              <dd>开</dd>
            </div>
            <div>
              <dt>自动保活</dt>
              <dd>开</dd>
            </div>
            <div>
              <dt>自动登录</dt>
              <dd>关</dd>
            </div>
          </dl>
        </aside>
        <div class="reel-main">
          <header class="reel-toolbar">
            <strong>{{ desktopSceneTitle[scene] }}</strong
            ><span class="reel-tools"
              ><span><SiteIcon name="log" :size="14" />日志</span
              ><span :class="{ 'reel-primary': scene === 'desktop-connect' }"
                ><SiteIcon name="refresh" :size="14" />刷新</span
              ></span
            >
          </header>
          <div class="reel-top-tabs">
            <span
              v-for="tab in desktopTabs"
              :key="tab.label"
              :data-active="'scene' in tab && tab.scene === scene"
              ><SiteIcon :name="tab.icon" :size="15" />{{ tab.label }}</span
            >
          </div>
          <div v-if="scene === 'desktop-connect'" class="reel-work reel-connect">
            <section class="reel-pane reel-connection">
              <FilmTrace />
              <div>
                <strong>连接情况</strong><span class="reel-mode">{{ mobileNetwork.mode }}</span>
                <p>{{ mobileNetwork.operator }} <span>RRC正常</span></p>
                <span class="reel-connected"><i></i>已连接</span>
              </div>
              <div class="reel-tools reel-overview-actions">
                <span>编辑布局</span
                ><span class="reel-primary"><SiteIcon name="refresh" :size="14" />刷新</span>
              </div>
            </section>
            <div class="reel-pair">
              <DesktopTiles title="当前小区" :metrics="desktopCell" />
              <DesktopTiles class="reel-rf" title="射频质量" :metrics="desktopRadio" />
            </div>
            <DesktopTiles
              class="reel-power"
              title="当前功率"
              :metrics="desktopPower"
              :columns="6"
            />
            <section class="reel-pane reel-link">
              <header class="reel-pane-heading"><strong>下行 / 上行链路</strong></header>
              <div class="reel-pair">
                <span>下行链路 <b>256QAM</b> <span>MCS 24</span></span>
                <span>上行链路 <b>64QAM</b> <span>MCS 16</span></span>
              </div>
            </section>
          </div>
          <div v-else-if="scene === 'desktop-lock'" class="reel-work reel-lock">
            <div class="reel-pair">
              <section class="reel-pane">
                <header class="reel-pane-heading">
                  <strong>网络首选</strong><span>自动</span>
                </header>
                <div class="reel-segments"><b>自动</b><span>仅5G</span><span>仅4G</span></div>
                <div class="reel-segments"><b>SA+NSA</b><span>仅SA</span><span>仅NSA</span></div>
                <div class="reel-actions">
                  <span>读取</span><span class="reel-primary">应用</span>
                </div>
              </section>
              <section class="reel-pane">
                <header class="reel-pane-heading"><strong>锁定模式</strong></header>
                <div class="reel-segments"><b>锁频段</b><span>锁ARFCN</span><span>锁PCI</span></div>
                <div class="reel-actions">
                  <span>读取</span
                  ><span class="reel-primary reel-apply" :data-writing="writing">{{
                    writing ? '应用中' : '应用'
                  }}</span
                  ><span class="reel-destructive">解除</span>
                </div>
              </section>
            </div>
            <div class="reel-pair reel-state" :data-readback="readback" :data-writing="writing">
              <DesktopTiles title="当前状态" :metrics="lockStatus"><FilmTrace /></DesktopTiles
              ><DesktopTiles title="频段能力" :metrics="capabilities" :columns="2" />
            </div>
            <section class="reel-pane reel-band-panel">
              <FilmTrace />
              <header class="reel-pane-heading">
                <strong>锁频段</strong><span>{{ readback ? '已锁定' : '未锁定' }}</span>
              </header>
              <div v-for="(bands, rat) in bandOptions" :key="rat" class="reel-band-row">
                <strong>{{ rat }}</strong>
                <div>
                  <span
                    v-for="band in bands"
                    :key="band"
                    :data-band="band"
                    :data-selected="band === 'B8' && selected"
                    >{{ /^B[0-9]$/.test(band) ? 'B0' + band.slice(1) : band }}</span
                  >
                </div>
              </div>
            </section>
          </div>
          <div v-else class="reel-work reel-ping">
            <section class="reel-pane reel-test-modes">
              <header class="reel-pane-heading">
                <strong>测试</strong><span>测速 / Ping / 路由</span>
              </header>
              <div class="reel-segments"><span>测速</span><b>Ping测试</b><span>路由测试</span></div>
            </section>
            <section class="reel-pane reel-ping-panel">
              <FilmTrace />
              <header class="reel-pane-heading">
                <strong>Ping测试</strong
                ><span>{{ pingFinished ? '测试完成' : pingRunning ? '测试中' : '就绪' }}</span>
              </header>
              <div class="reel-target"><span>目标地址</span><b>www.bilibili.com</b></div>
              <div class="reel-presets">
                <span
                  v-for="target in desktopPingTargets"
                  :key="target"
                  :data-selected="target === 'B站'"
                  >{{ target }}</span
                >
              </div>
              <div class="reel-slider">
                <span>次数</span><b>{{ desktopPings.length }}</b
                ><i></i>
              </div>
              <div class="reel-actions">
                <span class="reel-primary"
                  ><SiteIcon :name="pingRunning ? 'stop' : 'play'" :size="12" />{{
                    pingRunning ? '停止Ping' : '开始Ping'
                  }}</span
                ><span><SiteIcon name="play" :size="12" />一键Ping全部</span>
              </div>
              <div class="reel-chart">
                <strong>Ping 延迟采样</strong
                ><span>{{ pingSamples }} / {{ desktopPings.length }}</span
                ><svg viewBox="0 0 500 100" preserveAspectRatio="none">
                  <defs>
                    <clipPath :id="pingClip">
                      <rect :width="pingDraw.width" height="100" />
                    </clipPath>
                  </defs>
                  <path class="reel-guides" d="M0 17H500 M0 51H500 M0 85H500" />
                  <path class="reel-trace" :d="pingPath" :clip-path="'url(#' + pingClip + ')'" />
                  <circle
                    v-for="({ x, y }, index) in visiblePing"
                    :key="x"
                    class="reel-chart-point"
                    :data-latest="index === visiblePing.length - 1"
                    :opacity="index === visiblePing.length - 1 ? pingDraw.pointIn : 1"
                    :cx="x"
                    :cy="y"
                    r="2.8"
                  />
                </svg>
              </div>
              <DesktopTiles :metrics="pingResults" :columns="6" />
            </section>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
