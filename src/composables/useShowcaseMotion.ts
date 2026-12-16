import { computed, nextTick, onMounted, onUnmounted, ref, type ComputedRef, type Ref } from 'vue'
import type { SceneId } from '@/components/story/film'
import { sceneDuration } from '@/components/story/tour'
import { span } from '@/components/story/quality'
import { bindSignalWires } from '@/components/story/signalWires'

const entryHoldMs = 100
const lastMovingAnchor = 0.62
const compactQuery = '(max-width: 640px), (max-width: 1000px) and (max-height: 500px)'

/** One viewport, one playhead. Completed shots stay where they ended. */
export function useShowcaseMotion(root: Ref<HTMLElement | null>) {
  const preference =
    typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)')
  const compactMedia = typeof window === 'undefined' ? null : window.matchMedia(compactQuery)
  const compact = ref(compactMedia?.matches ?? false)
  const supportsVisibility = typeof IntersectionObserver !== 'undefined'
  const reduced = ref(!supportsVisibility || (preference?.matches ?? true))
  const shots = new Map<SceneId, { position: Ref<number>; display: ComputedRef<number> }>()
  const location = ref<string>()
  const surfaces = new Map<HTMLElement, SceneId>()
  const inView = new Set<HTMLElement>()
  let observer: IntersectionObserver | undefined
  let resizeObserver: ResizeObserver | undefined
  let hero: HTMLElement | null = null
  let heroArt: HTMLElement | null = null
  let heroTrack: HTMLElement | null = null
  let heroLayout: HTMLElement | null = null
  let heroRunway: number | undefined
  let alignSignalWires: ReturnType<typeof bindSignalWires>
  let wiresDirty = true
  let header: HTMLElement | null = null
  let index: HTMLElement | null = null
  let markers: HTMLElement[] = []
  let heroVisible = false
  let measure = true
  let active: SceneId | undefined
  let previous: number | undefined
  let timeInView = 0
  let frame = 0
  let mounted = false

  function shotFor(scene: SceneId) {
    const existing = shots.get(scene)
    if (existing) return existing
    const position = ref(0)
    const shot = { position, display: computed(() => (reduced.value ? 1 : position.value)) }
    shots.set(scene, shot)
    return shot
  }

  // Reading the returned ref inside a figure keeps chapter copy and navigation off the playhead.
  function playheadFor(scene: SceneId) {
    return shotFor(scene).display
  }

  function schedule() {
    if (mounted && !frame && !document.hidden) frame = requestAnimationFrame(paint)
  }

  function setProgress(element: HTMLElement, property: string, amount: number) {
    const value = amount.toFixed(3)
    if (element.style.getPropertyValue(property) === value) return false
    element.style.setProperty(property, value)
    return true
  }

  function syncWires() {
    if (!wiresDirty || !alignSignalWires) return
    wiresDirty = false
    // Measure the new positions together, after Vue applies this frame's transforms.
    void nextTick(() => {
      if (mounted && !document.hidden) alignSignalWires?.()
      else wiresDirty = true
    })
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
        // Read all scene bounds before applying their scroll transforms.
        const visible = Array.from(inView, (surface) => ({
          surface,
          scene: surfaces.get(surface)!,
          rect: surface.getBoundingClientRect(),
        }))
        const heroRect = heroVisible && !compact.value ? hero?.getBoundingClientRect() : undefined
        if (heroRect && heroRunway === undefined) {
          heroRunway =
            heroTrack && heroLayout ? heroTrack.offsetHeight - heroLayout.offsetHeight : 0
        }
        let next: SceneId | undefined
        let best = -Infinity
        for (const { surface, scene, rect } of visible) {
          const visibleTop = Math.max(top, rect.top)
          const visibleBottom = Math.min(bottom, rect.bottom)
          const amount = visibleBottom - visibleTop
          if (
            shotFor(scene).position.value < 1 &&
            rect.height > 0 &&
            amount >= Math.min(rect.height * 0.34, usable * 0.44)
          ) {
            const distance = Math.abs((visibleTop + visibleBottom) * 0.5 - focal)
            const weight = amount / usable - distance / usable + (scene === active ? 0.06 : 0)
            if (weight > best) {
              next = scene
              best = weight
            }
          }
          if (scene !== 'connect' && !compact.value) {
            const arrival = span((rect.top - top) / usable, 0.32, 1)
            setProgress(surface, '--arrival', arrival * arrival * (3 - 2 * arrival))
          }
        }
        if (heroRect && heroArt) {
          const distance = viewportTop - heroRect.top
          const travel = span(
            distance,
            8,
            heroRunway ? heroRunway + 22 : Math.max(160, usable * 0.51)
          )
          if (setProgress(heroArt, '--camera-travel', travel * travel * (3 - 2 * travel)))
            wiresDirty = true
        }
        if (next !== active) {
          previous = undefined
          timeInView = 0
        }
        active = next
      }
    }
    measure = false

    const shot = active && !reduced.value ? shotFor(active).position : undefined
    if (!shot || !active || shot.value === 1) {
      previous = undefined
      syncWires()
      return
    }
    const elapsed = previous === undefined ? 0 : Math.max(0, Math.min(timestamp - previous, 48))
    // A brief glimpse during a fast swipe shouldn't spend the start of an unseen scene.
    const settle = active === 'connect' || shot.value > 0 ? 0 : entryHoldMs
    const advance = elapsed - Math.min(elapsed, Math.max(0, settle - timeInView))
    timeInView += elapsed
    if (advance) {
      // After assembly settles, only a changed camera transform or a resize moves the anchors.
      if (active === 'connect' && !compact.value && shot.value < lastMovingAnchor) wiresDirty = true
      shot.value = Math.min(1, shot.value + advance / sceneDuration(active))
    }
    syncWires()
    previous = shot.value < 1 ? timestamp : undefined
    if (shot.value < 1) schedule()
    else if (inView.size > 1) invalidate()
  }

  function suspend() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    previous = undefined
    timeInView = 0
  }

  function invalidate() {
    measure = true
    schedule()
  }

  function scrollChanged() {
    if (markers.length || (!reduced.value && (inView.size || (heroVisible && !compact.value))))
      invalidate()
  }

  function geometryChanged() {
    heroRunway = undefined
    wiresDirty = true
    invalidate()
  }

  function layoutChanged() {
    compact.value = compactMedia?.matches ?? false
    if (compact.value) {
      heroArt?.style.removeProperty('--camera-travel')
      for (const surface of surfaces.keys()) surface.style.removeProperty('--arrival')
    }
    // The figure stays mounted; only the artwork inside it changes with the layout.
    void nextTick(() => {
      if (!mounted) return
      alignSignalWires = !compact.value && heroArt ? bindSignalWires(heroArt) : undefined
      geometryChanged()
    })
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
    geometryChanged()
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
    if (heroArt && !compact.value) alignSignalWires = bindSignalWires(heroArt)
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
    compactMedia?.addEventListener('change', layoutChanged)
    window.addEventListener('scroll', scrollChanged, { passive: true })
    window.addEventListener('resize', geometryChanged, { passive: true })
    window.visualViewport?.addEventListener('scroll', invalidate, { passive: true })
    window.visualViewport?.addEventListener('resize', geometryChanged, { passive: true })
    document.addEventListener('visibilitychange', visibilityChanged)
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(geometryChanged)
      resizeObserver.observe(section)
      if (index) resizeObserver.observe(index)
      if (heroTrack) resizeObserver.observe(heroTrack)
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
    compactMedia?.removeEventListener('change', layoutChanged)
    window.removeEventListener('scroll', scrollChanged)
    window.removeEventListener('resize', geometryChanged)
    window.visualViewport?.removeEventListener('scroll', invalidate)
    window.visualViewport?.removeEventListener('resize', geometryChanged)
    document.removeEventListener('visibilitychange', visibilityChanged)
  })

  return { playheadFor, reduced, compact, location }
}
