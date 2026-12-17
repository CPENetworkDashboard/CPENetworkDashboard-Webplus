import { level, mix, type Level } from './quality'
import { beats } from './tour'
import { mobileNetwork } from '@/data/radioPreview'

// Tile widths inside the 410px phone frame: 336px of card content.
export const W = { c2: 164, c3: 106.67, c4: 78 }

export const words: Record<Level, string> = {
  excellent: '极佳',
  good: '良好',
  fair: '一般',
  poor: '较弱',
  bad: '很弱',
}

export const cellFacts = [
  ['NR Band', mobileNetwork.primary.band],
  ['SSB-ARFCN', mobileNetwork.primary.ssbArfcn],
  ['NR-PCI', mobileNetwork.primary.pci],
  ['gCellID', '12713469/2'],
  ['TAC', '1347599'],
  ['BW', mobileNetwork.primary.bandwidth],
] as const

// [label, weak start, live value]
const radioSpec = [
  ['SS-RSRP', -121, -75],
  ['SS-RSRQ', -19, -10],
  ['SS-SINR', -4, 16],
  ['NR-RSSI', -96, -52],
  ['NR-CQI', 2, 12],
] as const
const powerSpec = [
  ['PUSCH', 4, 24],
  ['PUCCH', 6, -4],
  ['SRS', 6, 26],
  ['PRACH', 9, -2],
] as const

export interface Metric {
  label: string
  value: string
  level: Level | null
}
export function radioAt(r: number): Metric[] {
  return radioSpec.map(([label, from, to]) => {
    const value = Math.round(mix(from, to, r))
    return { label, value: String(value), level: level(label, value) }
  })
}
export function powerAt(r: number): Metric[] {
  return powerSpec.map(([label, from, to]) => {
    const value = Math.round(mix(from, to, r))
    return { label, value: `${value} dBm`, level: level(label, value) }
  })
}
export const finalRadio = radioAt(1)
export const finalPower = powerAt(1)

export const radioCarriers = [
  {
    label: 'NR PCC',
    type: 'P',
    values: cellFacts.map(([, value]) => value),
    rf: finalRadio.map((metric) => Number(metric.value)),
  },
  {
    label: 'NR SCC1',
    type: 'S',
    values: [
      mobileNetwork.secondary.band,
      mobileNetwork.secondary.ssbArfcn,
      mobileNetwork.secondary.pci,
      '',
      '',
      mobileNetwork.secondary.bandwidth,
    ],
    rf: [-87, -12, 21, -66, 14],
  },
] as const

export type ShowcaseCarrier = (typeof radioCarriers)[number]

// The first three RF fields are the same measurements shown in the NR carrier table.
// Keep the example and its interpretation on one set of readings, including the units.
export const carrierReadings = (
  [
    ['RSRP', '参考信号接收功率', 'dBm'],
    ['RSRQ', '参考信号接收质量', 'dB'],
    ['SINR', '信干噪比', 'dB'],
  ] as const
).map(([metric, description, unit], index) => {
  const values = radioCarriers.map((carrier) => carrier.rf[index]!)
  const difference = values[0]! - values[1]!
  return {
    metric,
    description,
    unit,
    values,
    delta: Math.abs(difference),
    higherBand: difference === 0 ? null : radioCarriers[difference > 0 ? 0 : 1].values[0],
  }
})

export function showcaseCarrier(progress: number) {
  return radioCarriers[progress < beats.carrierChange ? 0 : 1]
}
