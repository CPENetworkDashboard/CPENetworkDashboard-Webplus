import type { SceneId } from './film'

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

export const tourCues: Partial<Record<SceneId, readonly { at: number; text: string }[]>> = {
  connect: [
    { at: 0, text: '主载波 N41' },
    { at: beats.carrierMenu, text: '选择载波' },
    { at: beats.carrierChange, text: '辅载波 N78' },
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
