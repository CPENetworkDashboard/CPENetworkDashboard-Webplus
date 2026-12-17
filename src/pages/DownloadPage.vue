<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import DownloadActions from '@/components/DownloadActions.vue'
import SiteIcon from '@/components/SiteIcon.vue'
import { changelogEntries, downloads } from '@/content'
import { useAnalytics } from '@/composables/useAnalytics'
import { useDownloads } from '@/composables/useDownloads'
import { publicPackageIds } from '@/data/publicPackages'

const { analyticsState, statForDownload, downloadVersionTotals, totalDownloads, valueOrPreview } =
  useAnalytics()
const {
  copiedChecksum,
  manualChecksum,
  copyChecksum,
  detectedPlatform,
  downloadButtonText,
  downloadChunkedFile,
  downloadStatusText,
  getDownloadState,
  handleDownload,
  initDownloadRecommendation,
  isDownloadBusy,
  platformAdvice,
  recommendedDownload,
  selectDownload,
} = useDownloads()

const allFiles = '所有文件'
const releaseVersions = new Set(changelogEntries.map((entry) => entry.version))
const filters = [...new Set(downloads.map((file) => file.platform)), allFiles]
const activeFilter = ref(allFiles)
const packageTypes: Record<string, { name: string; note?: string }> = {
  APK: { name: '安装包' },
  DMG: { name: '桌面版', note: '适用于配备 Apple 芯片的 Mac（arm64）。' },
  EXE: { name: '常规安装', note: '适用于 Windows x64。运行安装程序，按提示完成安装。' },
  ZIP: { name: '免安装版', note: '适用于 Windows x64。完整解压后即可运行。' },
  MSI: { name: '批量部署', note: '供管理员在多台 Windows x64 电脑上统一安装。' },
}
const packages = downloads.map((file) => {
  const format = file.fileName.split('.').pop()?.toUpperCase() || ''
  const type = packageTypes[format]
  const name = file.label.startsWith('旧版') ? '旧版安装包' : type?.name
  return {
    file,
    format,
    title: name ? file.platform + ' ' + name : file.title,
    note: type?.note ?? file.copy,
  }
})
const visiblePackages = computed(() => {
  if (activeFilter.value === allFiles) return packages
  const matches = packages.filter(({ file }) => file.platform === activeFilter.value)
  const first = matches.find(({ file }) => file.id === recommendedDownload.value.id)
  return first ? [first, ...matches.filter((item) => item !== first)] : matches
})
const supportedDevice = computed(() =>
  ['android', 'macos', 'windows'].includes(detectedPlatform.value)
)
const deviceNote = computed(() => {
  if (supportedDevice.value) return '按系统选择安装包，点击版本号查看更新日志。'
  if (detectedPlatform.value === 'ios') return 'iPhone 和 iPad 暂无安装包。可在下方为其他设备下载。'
  if (detectedPlatform.value === 'linux') return 'Linux 暂无安装包。可在下方为其他设备下载。'
  return '请选择要安装应用的设备系统。'
})
const route = useRoute()
const router = useRouter()
function updateIntegrity(event: Event, id: string) {
  if (
    event.target instanceof HTMLDetailsElement &&
    !event.target.open &&
    manualChecksum.value === id
  ) {
    manualChecksum.value = ''
  }
}

function filterBy(platform: string) {
  if (activeFilter.value === platform) return
  const primary = downloads.find(
    (file) => file.platform === platform && publicPackageIds.has(file.id)
  )
  void router.replace({ query: { ...route.query, file: primary?.id ?? 'all' } })
}

function applyRequestedDownload() {
  const requested = downloads.find((file) => file.id === route.query.file)
  if (route.query.file === 'all') {
    activeFilter.value = allFiles
  } else if (requested) {
    selectDownload(requested.id)
    activeFilter.value = requested.platform
  } else if (supportedDevice.value) {
    selectDownload(platformAdvice.value.primaryId)
    activeFilter.value = recommendedDownload.value.platform
  } else {
    activeFilter.value = allFiles
  }
}
onMounted(() => {
  initDownloadRecommendation()
  applyRequestedDownload()
})
watch(() => route.query.file, applyRequestedDownload)

const versionRows = computed(() =>
  Object.values(downloadVersionTotals.value).filter(
    (row) => row.platform.toLowerCase() !== 'legacy'
  )
)
</script>

<template>
  <section class="content-width sp-page" aria-labelledby="download-title">
    <header class="sp-header">
      <div>
        <h1 id="download-title">下载 CPE加加</h1>
        <p>{{ deviceNote }}</p>
        <RouterLink
          v-if="detectedPlatform === 'ios'"
          class="sp-link"
          :to="{ path: '/', hash: '#iphone' }"
        >
          查看 iPhone 和 iPad 版预告
        </RouterLink>
      </div>
      <nav class="sp-links" aria-label="下载相关信息">
        <RouterLink :to="{ path: '/product', hash: '#devices' }">支持的设备</RouterLink>
        <RouterLink to="/changelog">更新日志</RouterLink>
        <RouterLink to="/status">服务状态</RouterLink>
      </nav>
    </header>

    <div class="sp-package-toolbar">
      <h2>安装包</h2>
      <div
        class="site-segments sp-filters"
        :style="{
          '--segment-count': filters.length,
          '--segment-position': filters.indexOf(activeFilter),
        }"
        role="group"
        aria-label="按设备系统筛选安装包"
      >
        <button
          v-for="filter in filters"
          :key="filter"
          type="button"
          :aria-pressed="activeFilter === filter"
          aria-controls="package-list"
          @click="filterBy(filter)"
        >
          {{ filter }}
        </button>
      </div>
    </div>
    <p class="sr-only" role="status">{{ activeFilter }}，共 {{ visiblePackages.length }} 个文件</p>
    <ul id="package-list" class="sp-packages" aria-label="安装包">
      <li
        v-for="{ file, format, title, note } in visiblePackages"
        :key="file.id"
        class="sp-package"
      >
        <span class="sp-format">{{ format }}</span>
        <div class="sp-package-info">
          <div class="sp-package-title">
            <h3>{{ title }}</h3>
            <small v-if="file.beta">测试版</small>
            <small v-else-if="publicPackageIds.has(file.id)">当前版本</small>
          </div>
          <p>{{ note }}</p>
          <p v-if="file.beta">测试版可能不稳定，日常使用建议选择正式版。</p>
          <div class="sp-meta">
            <RouterLink
              v-if="releaseVersions.has(file.version)"
              class="sp-version-link"
              :to="{ path: '/changelog', hash: '#release-' + file.version }"
              :aria-label="`查看 ${file.platform} ${file.version} 更新日志`"
            >
              v{{ file.version }} <SiteIcon name="log" :size="16" />
            </RouterLink>
            <span v-else>v{{ file.version }}</span>
            <span>{{ file.size }}</span>
            <span v-if="totalDownloads !== null">{{ statForDownload(file.id) }}</span>
          </div>
        </div>
        <DownloadActions
          role="group"
          :aria-label="`${file.title} 下载与校验`"
          :download="file"
          :button-text="
            getDownloadState(file.id).status ? downloadButtonText(file) : `下载 ${format}`
          "
          :busy="isDownloadBusy(file.id)"
          :copied="copiedChecksum === file.id"
          :state="getDownloadState(file.id)"
          :progress-text="
            getDownloadState(file.id).status === 'error'
              ? '下载中断，重试将从头下载。'
              : downloadStatusText(file)
          "
          @direct="handleDownload"
          @chunked="downloadChunkedFile"
          @checksum="copyChecksum"
        />
        <details
          class="sp-integrity"
          :open="manualChecksum === file.id"
          @toggle="updateIntegrity($event, file.id)"
        >
          <summary>
            <SiteIcon name="chevron" :size="18" class="sp-chevron" />文件名与 SHA-256
          </summary>
          <p v-if="manualChecksum === file.id" role="status">
            无法自动复制，请手动选择下方校验值。
          </p>
          <div class="sp-integrity-data">
            <span>{{ file.fileName }}</span>
            <code dir="ltr" translate="no">{{ file.checksum }}</code>
          </div>
        </details>
      </li>
    </ul>
    <div class="sp-download-note">
      <p>分片安装包由浏览器自动合并，请在保存完成前保持页面打开。</p>
      <a class="sp-link" href="/downloads/checksums.txt" target="_blank" rel="noopener noreferrer"
        >查看 SHA-256 校验清单</a
      >
    </div>

    <section class="sp-start-guide" aria-labelledby="first-connection-title">
      <h2 id="first-connection-title" tabindex="-1">初次使用</h2>
      <div>
        <details>
          <summary>
            Android 版如何连接 CPE？<SiteIcon class="sp-chevron" name="chevron" :size="18" />
          </summary>
          <p>
            先让手机接入能访问 CPE
            管理页面的网络。在「登录配置」中选择对应的设备配置，填写管理页面的 URL
            和设备要求的登录信息。登录后，在「连接」页查看当前小区和射频质量。
          </p>
          <RouterLink class="sp-link" :to="{ path: '/product', hash: '#devices' }"
            >查看设备与功能</RouterLink
          >
        </details>
        <details>
          <summary>
            锁频后如何确认设置？<SiteIcon class="sp-chevron" name="chevron" :size="18" />
          </summary>
          <p>
            先读取并记下原有配置。应用新设置后，核对设备回读的频段，再到连接页查看当前小区。可选频段由设备和固件决定，写入配置不代表设备已经接入该频段。
          </p>
        </details>
        <details>
          <summary>
            为什么扫描不到附近的 Wi-Fi？<SiteIcon class="sp-chevron" name="chevron" :size="18" />
          </summary>
          <p>
            Android 版使用手机的 Wi-Fi 扫描结果。请检查 Wi-Fi
            和系统定位是否已开启，并确认已为应用授予精确位置权限。
          </p>
        </details>
        <details>
          <summary>
            双向测速会用多少流量？<SiteIcon class="sp-chevron" name="chevron" :size="18" />
          </summary>
          <p>
            用量取决于实际速率和测试时长。双向测速会同时下载和上传，测试时可在页面查看两项流量与总流量。官网演示用的是示例数据。
          </p>
        </details>
      </div>
    </section>

    <details class="sp-counts">
      <summary>
        <span>下载统计</span>
        <small v-if="totalDownloads !== null">累计 {{ valueOrPreview(totalDownloads) }} 次</small>
        <small v-else>{{ analyticsState === 'offline' ? '暂不可用' : '加载中…' }}</small>
        <SiteIcon class="sp-chevron" name="chevron" :size="18" />
      </summary>
      <template v-if="totalDownloads !== null">
        <p>按下载点击计数，同一平台和版本的不同文件合并统计。</p>
        <dl class="sp-stats-list">
          <div v-for="row in versionRows" :key="row.id">
            <dt>{{ row.label }}</dt>
            <dd>{{ valueOrPreview(row.total) }} 次</dd>
          </div>
        </dl>
      </template>
      <p v-else>统计数据{{ analyticsState === 'offline' ? '暂时无法读取。' : '正在加载。' }}</p>
    </details>
  </section>
</template>

<style src="../styles/support-pages.css"></style>
