export const bands = ['2.4', '5'] as const
export type Band = (typeof bands)[number]
interface AccessPoint {
  name: string
  /** Primary 20 MHz channel, which can differ from the center of a wider block. */
  channel: number
  centerMHz: number
  widthMHz: number
  level: number
}
interface Spectrum {
  ticks: number[]
  networks: AccessPoint[]
}

const spectrum: Record<Band, Spectrum> = {
  '2.4': {
    ticks: [1, 3, 5, 7, 9, 11, 13],
    networks: [
      { name: 'ChinaNet-7K', channel: 6, centerMHz: 2437, widthMHz: 20, level: -48 },
      { name: 'TP-LINK_3B', channel: 11, centerMHz: 2462, widthMHz: 20, level: -55 },
      { name: 'CMCC-A8F2', channel: 1, centerMHz: 2412, widthMHz: 20, level: -71 },
    ],
  },
  '5': {
    ticks: [36, 48, 64, 149, 165],
    networks: [
      { name: 'HUAWEI-H168', channel: 44, centerMHz: 5210, widthMHz: 80, level: -48 },
      { name: 'ChinaNet-7K', channel: 52, centerMHz: 5290, widthMHz: 80, level: -57 },
      { name: 'CMCC-5G-A8F2', channel: 149, centerMHz: 5775, widthMHz: 80, level: -63 },
    ],
  },
}

const colors = ['#85e5bc', '#9bbfff', '#efb47b'] as const
export const plotWidth = 440
export const signalY = (dbm: number) => 118 - (dbm + 91) * 2.1

const inset = 12
const plotSpan = plotWidth - 2 * inset
const gapWidth = 28
// 工信部无〔2021〕129号: the two 5 GHz WLAN segments use the same MHz scale.
const scale5 = (plotSpan - gapWidth) / (5350 - 5150 + (5850 - 5725))
const gapStart = inset + (5350 - 5150) * scale5
const gapMid = gapStart + gapWidth / 2
const plotGap = {
  left: gapStart,
  width: gapWidth,
  marker: 'M' + (gapMid - 4) + ' 118l3 -7m2 7l3 -7',
}

/** Both views share the channel scale, envelope and legend color of each access point. */
export function wifiPlot(band: Band) {
  const { ticks, networks } = spectrum[band]
  const x = (mhz: number) =>
    band === '2.4'
      ? inset + ((mhz - 2400) / 83.5) * plotSpan
      : mhz <= 5350
        ? inset + (mhz - 5150) * scale5
        : gapStart + gapWidth + (mhz - 5725) * scale5
  const channelMHz = (channel: number) => (band === '2.4' ? 2407 : 5000) + channel * 5
  return {
    gap: band === '5' ? plotGap : null,
    ticks: ticks.map((channel) => ({ channel, x: x(channelMHz(channel)) })),
    networks: networks.map((ap, index) => {
      const left = x(ap.centerMHz - ap.widthMHz / 2)
      const center = x(ap.centerMHz)
      const right = x(ap.centerMHz + ap.widthMHz / 2)
      const top = signalY(ap.level)
      const rise = (left + center) / 2
      const fall = (center + right) / 2
      const path = [
        'M',
        left,
        118,
        'C',
        rise,
        118,
        rise,
        top,
        center,
        top,
        'S',
        fall,
        118,
        right,
        118,
      ].join(' ')
      return { ...ap, left, center, right, color: colors[index % colors.length], path }
    }),
  }
}
