import { onMounted, onUnmounted, reactive, ref, type Ref } from 'vue'
import type { SceneId } from '@/components/story/film'
import { sceneDuration } from '@/components/story/tour'
import { span } from '@/components/story/quality'

/** One viewport, one playhead. Completed shots stay where they ended. */
export function useShowcaseMotion(root: Ref<HTMLElement | null>) {
  const preference =
    typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)')
  const supportsVisibility = typeof IntersectionObserver !== 'undefined'
  const reduced = ref(!supportsVisibility || (preference?.matches ?? true))
  const shots = reactive<Partial<Record<SceneId, number>>>({})
  const location = ref<string>()
  const surfaces = new Map<HTMLElement, SceneId>()
  const inView = new Set<HTMLElement>()
  let observer: IntersectionObserver | undefined
  let resizeObserver: ResizeObserver | undefined
  let hero: HTMLElement | null = null
  let heroArt: HTMLElement | null = null
  let heroTrack: HTMLElement | null = null
  let heroLayout: HTMLElement | null = null
  let header: HTMLElement | null = null
  let index: HTMLElement | null = null
  let markers: HTMLElement[] = []
  let heroVisible = false
  let measure = true
  let active: SceneId | undefined
  let previous: number | undefined
  let frame = 0
  let mounted = false

  function progress(scene: SceneId) {
    return reduced.value ? 1 : (shots[scene] ?? 0)
  }

  function schedule() {
    if (mounted && !frame && !document.hidden) frame = requestAnimationFrame(paint)
  }

  function setProgress(element: HTMLElement, property: string, amount: number) {
    const value = amount.toFixed(3)
    if (element.style.getPropertyValue(property) !== value)
      element.style.setProperty(property, value)
  }

  function paint(timestamp: number) {
    frame = 0
    if (measure) {
      const viewport = window.visualViewport
      const viewportTop = viewport?.offsetTop ?? 0
      const bottom = viewportTop + (viewport?.height ?? window.innerHeight)
      const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0)
      const bar = index?.getBoundingClientRect()
      const chromeBottom =
        bar && bar.top <= headerBottom + 1 ? Math.max(headerBottom, bar.bottom) : headerBottom
      const top = Math.max(viewportTop, chromeBottom)
      const usable = Math.max(1, bottom - top)
      const focal = top + usable * 0.43
      const readingLine = top + Math.min(115, usable * 0.25)
      let current = markers[0]?.id
      for (const target of markers) {
        if (target.getBoundingClientRect().top <= readingLine) current = target.id
      }
      location.value = current

      if (!reduced.value) {
        // Read geometry before writing styles. The clock never measures layout between scrolls.
        const visible = Array.from(inView, (surface) => ({
          surface,
          scene: surfaces.get(surface)!,
          rect: surface.getBoundingClientRect(),
        }))
        const heroRect = heroVisible ? hero?.getBoundingClientRect() : undefined
        const runway =
          heroRect && heroTrack && heroLayout ? heroTrack.offsetHeight - heroLayout.offsetHeight : 0
        let next: SceneId | undefined
        let best = -Infinity
        for (const { surface, scene, rect } of visible) {
          const visibleTop = Math.max(top, rect.top)
          const visibleBottom = Math.min(bottom, rect.bottom)
          const amount = visibleBottom - visibleTop
          if (rect.height > 0 && amount >= Math.min(rect.height * 0.34, usable * 0.44)) {
            const distance = Math.abs((visibleTop + visibleBottom) * 0.5 - focal)
            const weight = amount / usable - distance / usable + (scene === active ? 0.08 : 0)
            if (weight > best) {
              next = scene
              best = weight
            }
          }
          if (scene !== 'connect') {
            const arrival = span((rect.top - top) / usable, 0.32, 1)
            setProgress(surface, '--arrival', arrival * arrival * (3 - 2 * arrival))
          }
        }
        if (heroRect && heroArt) {
          const distance = viewportTop - heroRect.top
          const travel = span(distance, 8, runway > 0 ? runway + 22 : Math.max(160, usable * 0.51))
          setProgress(heroArt, '--camera-travel', travel * travel * (3 - 2 * travel))
        }
        if (next !== active) previous = undefined
        active = next
      }
    }
    measure = false

    if (reduced.value || !active || progress(active) === 1) {
      previous = undefined
      return
    }
    const elapsed = previous === undefined ? 0 : Math.max(0, Math.min(timestamp - previous, 48))
    const next = Math.min(1, progress(active) + elapsed / sceneDuration(active))
    if (elapsed) shots[active] = next
    previous = next < 1 ? timestamp : undefined
    if (next < 1) schedule()
  }

  function suspend() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    previous = undefined
  }

  function invalidate() {
    measure = true
    schedule()
  }

  function scrollChanged() {
    if (markers.length || (!reduced.value && (inView.size || heroVisible))) invalidate()
  }

  function observe() {
    if (!root.value || reduced.value) return
    const current = new IntersectionObserver((entries) => {
      if (observer !== current || reduced.value) return
      for (const entry of entries) {
        if (entry.target === hero) {
          heroVisible = entry.isIntersecting
          continue
        }
        const surface = entry.target as HTMLElement
        if (entry.isIntersecting) inView.add(surface)
        else inView.delete(surface)
      }
      invalidate()
    })
    observer = current
    if (hero) current.observe(hero)
    for (const surface of surfaces.keys()) current.observe(surface)
  }

  function motionChanged() {
    reduced.value = !supportsVisibility || (preference?.matches ?? true)
    suspend()
    observer?.disconnect()
    observer = undefined
    inView.clear()
    active = undefined
    heroVisible = false
    heroArt?.style.removeProperty('--camera-travel')
    if (!reduced.value) observe()
    invalidate()
  }

  function visibilityChanged() {
    if (document.hidden) suspend()
    else invalidate()
  }

  onMounted(() => {
    mounted = true
    const section = root.value
    if (!section) return
    hero = section.querySelector('.showcase-hero')
    heroArt = hero?.querySelector('.showcase-hero-art') ?? null
    heroTrack = hero?.querySelector('.showcase-hero-track') ?? null
    heroLayout = heroTrack?.querySelector('.showcase-hero-layout') ?? null
    header = document.querySelector('.topbar')
    index = section.querySelector('.showcase-index')
    markers = Array.from(section.querySelectorAll<HTMLElement>('[data-tour-stop]'))
    for (const figure of section.querySelectorAll<HTMLElement>('[data-preview]')) {
      const surface = figure.querySelector<HTMLElement>('[data-motion-surface]')
      if (surface) surfaces.set(surface, figure.dataset.preview as SceneId)
    }
    preference?.addEventListener('change', motionChanged)
    window.addEventListener('scroll', scrollChanged, { passive: true })
    window.addEventListener('resize', invalidate, { passive: true })
    window.visualViewport?.addEventListener('scroll', invalidate, { passive: true })
    window.visualViewport?.addEventListener('resize', invalidate, { passive: true })
    document.addEventListener('visibilitychange', visibilityChanged)
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(invalidate)
      resizeObserver.observe(section)
      if (index) resizeObserver.observe(index)
    }
    observe()
    invalidate()
  })

  onUnmounted(() => {
    mounted = false
    suspend()
    observer?.disconnect()
    observer = undefined
    resizeObserver?.disconnect()
    preference?.removeEventListener('change', motionChanged)
    window.removeEventListener('scroll', scrollChanged)
    window.removeEventListener('resize', invalidate)
    window.visualViewport?.removeEventListener('scroll', invalidate)
    window.visualViewport?.removeEventListener('resize', invalidate)
    document.removeEventListener('visibilitychange', visibilityChanged)
  })

  return { progress, reduced, location }
}
