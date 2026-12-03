<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { computed, onMounted, ref, watch } from 'vue'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteHeader from '@/components/SiteHeader.vue'
import PrivacyNotice from '@/components/PrivacyNotice.vue'
import { useAnalytics } from '@/composables/useAnalytics'

const route = useRoute()
const showcasePage = computed(() => route.name === 'home' || route.name === 'product')
const { loadSummary, recordVisit } = useAnalytics()

const privacyStorageKey = 'cpe-plus-plus-privacy-notice-v1'
const privacyNoticeVisible = ref(false)
const trackingAllowed = ref(false)
function focusMain() {
  document.getElementById('main-content')?.focus()
}

async function refreshPublicStats(): Promise<void> {
  await loadSummary()
}

async function maybeRecordVisit(path: string): Promise<void> {
  if (trackingAllowed.value) {
    await recordVisit(path)
    return
  }
  await refreshPublicStats()
}

async function saveNotice(allow: boolean): Promise<void> {
  try {
    localStorage.setItem(privacyStorageKey, allow ? 'accepted' : 'declined')
  } catch {
    /* Consent applies to this session. */
  }
  privacyNoticeVisible.value = false
  trackingAllowed.value = allow
  if (allow) await recordVisit(route.path)
}

watch(
  () => route.path,
  async (path) => {
    document.title = `${String(route.meta.title || 'CPE加加')} / CPE++`
    await maybeRecordVisit(path)
  }
)

onMounted(async () => {
  document.title = `${String(route.meta.title || 'CPE加加')} / CPE++`
  let choice: string | null = null
  try {
    choice = localStorage.getItem(privacyStorageKey)
  } catch {
    /* Show the notice. */
  }
  trackingAllowed.value = choice === 'accepted'
  privacyNoticeVisible.value = choice !== 'accepted' && choice !== 'declined'
  await maybeRecordVisit(route.path)
})
</script>

<template>
  <div class="site-shell">
    <a class="skip-link" href="#main-content" @click.prevent="focusMain">跳转到主要内容</a>
    <SiteHeader />
    <main id="main-content" tabindex="-1">
      <RouterView v-slot="{ Component }">
        <component :is="Component">
          <template v-if="showcasePage && privacyNoticeVisible" #privacy>
            <PrivacyNotice class="privacy-notice-after-showcase" @choice="saveNotice" />
          </template>
        </component>
      </RouterView>
    </main>
    <PrivacyNotice v-if="!showcasePage && privacyNoticeVisible" @choice="saveNotice" />
    <SiteFooter />
  </div>
</template>
