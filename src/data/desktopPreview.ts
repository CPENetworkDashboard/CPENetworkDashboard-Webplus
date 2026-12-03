import { mobileNetwork } from './radioPreview'

// Desktop 3.5.3: WorkstationShell, WorkstationConnectionV2, WorkstationLockV2
// and PingTestPane at tag v3.5.3 (29b44de). All values are illustrative.
export type DesktopScene = 'desktop-connect' | 'desktop-lock' | 'desktop-test'
export type DesktopMetric = readonly [label: string, value: string, note?: string, quality?: number]

export const desktopTabs = [
  { label: '登录', icon: 'lock' },
  { label: '连接', icon: 'code', scene: 'desktop-connect' },
  { label: '锁频', icon: 'sliders', scene: 'desktop-lock' },
  { label: '测试', icon: 'timer', scene: 'desktop-test' },
  { label: '设置', icon: 'settings' },
] as const

export const desktopSceneTitle: Record<DesktopScene, string> = {
  'desktop-connect': '连接',
  'desktop-lock': '锁频',
  'desktop-test': '测试',
}

export const desktopCell = [
  ['NR Band', mobileNetwork.primary.band, '频段'],
  ['SSB-ARFCN', mobileNetwork.primary.ssbArfcn, '频点'],
  ['NR-PCI', mobileNetwork.primary.pci, '物理小区'],
  ['gCellID', '12713469/2', '小区标识'],
  ['TAC', '1347599', '跟踪区码'],
] as const satisfies readonly DesktopMetric[]

export const desktopRadio = [
  ['RSRQ', '-10.0 dB', '参考质量', 1],
  ['SINR', '22 dB', '信干噪比', 1],
  ['CQI', '15', '信道质量', 1],
  ['RSSI', '-44 dBm', '接收强度', 1],
  ['RSRP', '-66 dBm', '参考功率', 1],
] as const satisfies readonly DesktopMetric[]

export const desktopPower = [
  ['PUSCH', '24 dBm', '上行业务功率', 0.34],
  ['PUCCH', '-3 dBm', '上行控制功率', 1],
  ['SRS', '28 dBm', '探测功率', 0.18],
  ['PRACH', '-3 dBm', '接入功率', 1],
  ['DL BW', mobileNetwork.primary.bandwidth, '下行带宽'],
  ['UL BW', mobileNetwork.primary.bandwidth, '上行带宽'],
] as const satisfies readonly DesktopMetric[]

export const desktopPings = [30, 21.4, 28, 20.8, 24.2, 24.7, 22.1, 22.2, 24.1, 23.5] as const
export const desktopPingTargets = [
  '淘宝',
  'QQ',
  '京东',
  'B站',
  '优酷',
  '爱奇艺',
  '腾讯视频',
  '网易',
  '百度',
] as const
