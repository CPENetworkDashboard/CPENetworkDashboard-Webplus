import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

import { linkedScene } from '@/components/story/film'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/HomePage.vue'),
    meta: { title: 'CPE加加' },
  },
  {
    path: '/product',
    name: 'product',
    component: () => import('@/pages/ProductPage.vue'),
    meta: { title: '产品介绍' },
  },
  {
    path: '/download',
    name: 'download',
    component: () => import('@/pages/DownloadPage.vue'),
    meta: { title: '下载 CPE加加' },
  },
  {
    path: '/changelog',
    name: 'changelog',
    component: () => import('@/pages/ChangelogPage.vue'),
    meta: { title: '更新日志' },
  },
  {
    path: '/status',
    name: 'status',
    component: () => import('@/pages/StatusPage.vue'),
    meta: { title: '服务状态' },
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/pages/AboutPage.vue'),
    meta: { title: '关于 CPE加加' },
  },
  {
    path: '/analytics',
    name: 'analytics',
    component: () => import('@/pages/AnalyticsPage.vue'),
    meta: { title: '访问统计' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    const scene = to.path === '/product' ? linkedScene(to.query.view) : undefined
    const sceneChanged =
      scene !== linkedScene(from.query.view) || from.path !== to.path || from.hash
    const target = to.hash.slice(1) || (scene && sceneChanged ? 'film-' + scene : '')
    if (target) {
      const section = document.getElementById(target)
      if (section) {
        const header = document.querySelector('.topbar')?.getBoundingClientRect().height ?? 64
        const index = to.path === '/product' ? document.querySelector('.showcase-index') : null
        const gap =
          index &&
          getComputedStyle(index).position === 'sticky' &&
          index.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING
            ? index.getBoundingClientRect().height
            : 0
        if (section.getAttribute('tabindex') === '-1') section.focus({ preventScroll: true })
        const distance = Math.abs(section.getBoundingClientRect().top - header - gap - 12)
        const animate =
          to.path === from.path &&
          distance < 2 * window.innerHeight &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        return { el: section, top: header + gap + 12, behavior: animate ? 'smooth' : 'instant' }
      }
    }
    const leavingFilmLink = to.path === '/product' && Boolean(linkedScene(from.query.view))
    if (to.path === from.path && to.hash === from.hash && !leavingFilmLink) return false
    return { top: 0, behavior: 'instant' }
  },
})
