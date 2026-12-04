import type { SceneId } from './film'
import { ease, span } from './quality'
import { mobileNetwork } from '@/data/radioPreview'

export const beats = {
  carrierMenu: 0.28,
  carrierChange: 0.58,
  androidRole: 0.29,
  androidBand: 0.5,
  androidApply: 0.68,
  androidReadback: 0.88,
  desktopBand: 0.28,
  desktopApply: 0.55,
  desktopReadback: 0.8,
  speedStart: 0.14,
  speedFinish: 0.88,
  pingFirst: 0.14,
  pingLast: 0.87,
} as const

const durations: Partial<Record<SceneId, number>> = {
  connect: 3180,
  links: 1950,
  neighbors: 2100,
  lock: 3350,
  speed: 3060,
  wifi: 2700,
  'desktop-connect': 2470,
  'desktop-lock': 3350,
  'desktop-test': 2900,
}

export const sceneDuration = (scene: SceneId) => durations[scene] ?? 1750

/** The outlines and the real interface advance on the same playhead as the demo. */
export function assemblyFrame(scene: SceneId, progress: number) {
  const trace = (start: number, end: number) => span(progress, start, end)
  const arrive = (start: number, end: number) => ease(trace(start, end))
  const easeBoth = (start: number, end: number) => {
    const t = trace(start, end)
    return t * t * (3 - 2 * t)
  }
  const ink = (start: number, end: number, fade: number) =>
    (0.44 + 0.56 * trace(start, end)) * (1 - trace(end, fade))
  const accent = (start: number, peak: number, end: number) =>
    easeBoth(start, peak) * (1 - easeBoth(peak, end))
  const lockFeedback = (apply: number, readback: number) => ({
    '--apply-fill': easeBoth(apply, readback),
    '--apply-ink': accent(apply - 0.045, apply + 0.035, readback + 0.025),
    '--readback-in': arrive(readback, readback + 0.1),
    '--readback-ink': accent(readback, readback + 0.028, 1),
  })

  const layers = {
    '--first': arrive(0.04, 0.4),
    '--second': arrive(0.13, 0.6),
    '--third': arrive(0.23, 0.75),
  }

  if (scene === 'connect') {
    const change = beats.carrierChange
    const signal = (delay: number) => {
      const start = change - 0.014 + delay
      const land = change + 0.116 + delay
      return {
        travel: trace(start, land + 0.068),
        ink: accent(start, start + 0.035, land + 0.068),
        land: arrive(land, land + 0.142),
        landInk: accent(land, land + 0.038, land + 0.142),
      }
    }
    const cell = signal(0)
    const radio = signal(0.027)
    return {
      ...layers,
      '--assembly': arrive(0, 0.34),
      '--shell-trace': trace(0, 0.24),
      '--shell-ink': ink(0, 0.24, 0.46),
      '--overview-in': arrive(0.035, 0.19),
      '--cell-in': arrive(0.075, 0.235),
      '--carrier-in': arrive(0.11, 0.27),
      '--rf-in': arrive(0.145, 0.3),
      '--dock-in': arrive(0.19, 0.34),
      '--menu-in': arrive(beats.carrierMenu, beats.carrierMenu + 0.075),
      '--reading-ink': accent(change - 0.038, change, change + 0.085),
      '--reading-shift':
        progress < change
          ? -easeBoth(change - 0.038, change)
          : 1 - easeBoth(change, change + 0.085),
      '--carrier-focus': accent(change - 0.024, change + 0.028, change + 0.23),
      '--carrier-mix': easeBoth(change, change + 0.19),
      '--cell-trace': trace(0.065, 0.27),
      '--cell-ink': ink(0.065, 0.27, 0.425),
      '--rf-trace': trace(0.16, 0.34),
      '--rf-ink': ink(0.16, 0.34, 0.49),
      '--signal-run': cell.travel,
      '--signal-ink': cell.ink,
      '--signal-land': cell.land,
      '--signal-land-ink': cell.landInk,
      '--radio-run': radio.travel,
      '--radio-ink': radio.ink,
      '--radio-land': radio.land,
      '--radio-land-ink': radio.landInk,
    }
  }

  if (scene.startsWith('desktop-')) {
    return {
      ...layers,
      ...(scene === 'desktop-lock' ? lockFeedback(beats.desktopApply, beats.desktopReadback) : {}),
      '--window-in': arrive(0, 0.34),
      '--window-trace': trace(0, 0.29),
      '--window-ink': ink(0, 0.29, 0.52),
      '--work-trace': trace(0.09, 0.38),
      '--work-ink': ink(0.09, 0.38, 0.59),
    }
  }

  return {
    ...layers,
    ...(scene === 'lock' ? lockFeedback(beats.androidApply, beats.androidReadback) : {}),
    '--shell-trace': trace(0, 0.27),
    '--shell-ink': ink(0, 0.27, 0.51),
  }
}

export const tourCues: Partial<Record<SceneId, readonly { at: number; text: string }[]>> = {
  connect: [
    { at: 0, text: '主载波 ' + mobileNetwork.primary.band },
    { at: beats.carrierMenu, text: '选择载波' },
    { at: beats.carrierChange, text: '辅载波 ' + mobileNetwork.secondary.band },
  ],
  lock: [
    { at: 0, text: '主辅小区' },
    { at: beats.androidRole, text: '选择辅小区' },
    { at: beats.androidApply, text: '应用与回读' },
  ],
  speed: [
    { at: 0, text: '测速记录' },
    { at: beats.speedStart, text: '双向曲线' },
    { at: beats.speedFinish, text: '速率与用量' },
  ],
  wifi: [
    { at: 0, text: '2.4 GHz 信道' },
    { at: 0.5, text: '5 GHz 信道' },
  ],
  'desktop-lock': [
    { at: 0, text: '选择频段' },
    { at: beats.desktopApply, text: '应用配置' },
    { at: beats.desktopReadback, text: '设备回读' },
  ],
  'desktop-test': [
    { at: 0, text: '目标与次数' },
    { at: beats.pingFirst, text: '逐次采样' },
    { at: beats.pingLast, text: '汇总结果' },
  ],
}
