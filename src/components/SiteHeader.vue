<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import SiteIcon from '@/components/SiteIcon.vue'
import { appIcon, routes } from '@/content'

type ThemeMode = 'light' | 'dark'

const theme = ref<ThemeMode>('light')
const isDark = computed(() => theme.value === 'dark')
const menuOpen = ref(false)
const compact = ref(false)
const overlapsContent = ref(false)
const route = useRoute()
const header = ref<HTMLElement>()
const menuToggle = ref<HTMLButtonElement>()
const navigation = ref<HTMLElement>()
let menuObserver: ResizeObserver | undefined
let themeMedia: MediaQueryList | undefined
let themeOverridden = false

function closeMenu() {
  if (!menuOpen.value) return
  menuOpen.value = false
  menuToggle.value?.focus({ preventScroll: true })
}
async function toggleMenu() {
  if (menuOpen.value) {
    closeMenu()
    return
  }
  menuOpen.value = true
  await nextTick()
  if (menuOpen.value) navigation.value?.querySelector('a')?.focus({ preventScroll: true })
}
function followMenuLink(event: MouseEvent) {
  if (
    !menuOpen.value ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  menuOpen.value = false
  document.getElementById('main-content')?.focus({ preventScroll: true })
}
function dismissOutside(event: PointerEvent) {
  if (event.target instanceof Node && !header.value?.contains(event.target)) menuOpen.value = false
}
function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !header.value?.contains(event.relatedTarget))
    menuOpen.value = false
}
function updateOverlap() {
  overlapsContent.value = window.scrollY > 12
}
function updateCompact() {
  // CSS decides when the bar fits. Use the same signal for keyboard navigation.
  compact.value = Boolean(menuToggle.value?.getClientRects().length)
  if (!compact.value) menuOpen.value = false
}
watch(menuOpen, (open) => {
  if (open) document.addEventListener('pointerdown', dismissOutside)
  else document.removeEventListener('pointerdown', dismissOutside)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', dismissOutside)
  window.removeEventListener('scroll', updateOverlap)
  menuObserver?.disconnect()
  window.removeEventListener('resize', updateCompact)
  themeMedia?.removeEventListener('change', updateSystemTheme)
})
watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  }
)

function updateThemeColor() {
  const color = isDark.value ? '#101621' : '#f7f9fc'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}

function applyTheme(nextTheme: ThemeMode): void {
  theme.value = nextTheme
  document.documentElement.dataset.theme = nextTheme
  updateThemeColor()
}

function updateSystemTheme() {
  if (!themeOverridden) applyTheme(themeMedia?.matches ? 'dark' : 'light')
}

function toggleTheme(): void {
  themeOverridden = true
  applyTheme(isDark.value ? 'light' : 'dark')
  try {
    localStorage.setItem('cpe-theme', theme.value)
  } catch {
    /* Theme still works without storage. */
  }
}

onMounted(() => {
  themeMedia = window.matchMedia('(prefers-color-scheme: dark)')
  updateCompact()
  updateOverlap()
  window.addEventListener('scroll', updateOverlap, { passive: true })
  if (typeof ResizeObserver !== 'undefined' && menuToggle.value) {
    menuObserver = new ResizeObserver(updateCompact)
    menuObserver.observe(menuToggle.value)
  } else window.addEventListener('resize', updateCompact)
  themeMedia.addEventListener('change', updateSystemTheme)
  let saved: string | null = null
  try {
    saved = localStorage.getItem('cpe-theme')
  } catch {
    /* Follow the initial theme. */
  }
  if (saved === 'dark' || saved === 'light') {
    themeOverridden = true
    applyTheme(saved)
  } else updateSystemTheme()
})
</script>

<template>
  <header
    ref="header"
    class="topbar"
    :data-overlap="overlapsContent"
    @keydown.esc="closeMenu"
    @focusout="onFocusOut"
  >
    <RouterLink class="brand-lockup" to="/" aria-label="CPE加加首页">
      <img :src="appIcon" alt="" width="36" height="36" loading="eager" decoding="async" />
      <strong>CPE加加</strong>
    </RouterLink>
    <div class="topbar-actions">
      <nav
        id="main-navigation"
        ref="navigation"
        class="nav-links"
        :class="{ 'is-open': menuOpen }"
        :inert="compact && !menuOpen"
        aria-label="主导航"
      >
        <RouterLink
          v-for="navItem in routes"
          :key="navItem.path"
          :to="navItem.path"
          :class="{ active: $route.path === navItem.path }"
          :aria-current="$route.path === navItem.path ? 'page' : undefined"
          @click="followMenuLink"
        >
          {{ navItem.label }}
        </RouterLink>
      </nav>
      <button
        class="theme-toggle"
        :class="{ 'is-dark': isDark }"
        type="button"
        :aria-label="isDark ? '切换到亮色模式' : '切换到深色模式'"
        :aria-pressed="isDark"
        @click="toggleTheme"
      >
        <svg class="sun-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path
            d="M12 2.8v2.4M12 18.8v2.4M4.3 4.3 6 6M18 18l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.3 19.7 6 18M18 6l1.7-1.7"
          />
        </svg>
        <svg class="moon-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.2 14.4A7.6 7.6 0 0 1 9.6 3.8 8.4 8.4 0 1 0 20.2 14.4Z" />
        </svg>
      </button>
      <button
        ref="menuToggle"
        class="mobile-menu-toggle"
        type="button"
        aria-controls="main-navigation"
        :aria-expanded="menuOpen"
        :aria-label="menuOpen ? '关闭导航' : '打开导航'"
        @click="toggleMenu"
      >
        <SiteIcon name="menu" class="menu-icon" />
        <SiteIcon name="close" class="close-icon" />
      </button>
    </div>
  </header>
</template>
