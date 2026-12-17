import { describe, expect, it } from 'vitest'
import { desktopCell } from '@/data/desktopPreview'
import { handsetLockBands, handsetLockNr, mobileNetwork } from '@/data/radioPreview'
import { bands, wifiPlot } from '@/data/wifiSpectrum'
import { carrierReadings, radioCarriers } from '@/components/story/data'

describe('radio examples for mainland China', () => {
  it('uses licensed China Mobile frequencies and valid SS raster entries for both demo carriers', () => {
    expect(mobileNetwork.plmn).toBe('46000')
    expect([mobileNetwork.primary.band, mobileNetwork.secondary.band]).toEqual(['N41', 'N79'])

    // 3GPP TS 38.104 §5.4.2 and §5.4.3, 30 kHz SS block spacing.
    const lowKHz = Number(mobileNetwork.primary.ssbArfcn) * 5
    expect(lowKHz).toBeGreaterThanOrEqual(2515000)
    expect(lowKHz).toBeLessThanOrEqual(2675000)
    expect(lowKHz % 1200).toBe(150) // M = 3 on the sub-3 GHz synchronization raster.
    const lowGscn = Math.floor(lowKHz / 1200) * 3
    expect((lowGscn - 6252) % 3).toBe(0)

    const highKHz = 3000000 + (Number(mobileNetwork.secondary.ssbArfcn) - 600000) * 15
    expect(highKHz).toBeGreaterThanOrEqual(4800000)
    expect(highKHz).toBeLessThanOrEqual(4900000)
    expect((highKHz - 3000000) % 1440).toBe(0)
    const highGscn = 7499 + (highKHz - 3000000) / 1440
    expect((highGscn - 8480) % 16).toBe(0) // Wide-channel n79 raster.

    expect(radioCarriers.map(({ values }) => values.slice(0, 2))).toEqual([
      [mobileNetwork.primary.band, mobileNetwork.primary.ssbArfcn],
      [mobileNetwork.secondary.band, mobileNetwork.secondary.ssbArfcn],
    ])
    expect(desktopCell.slice(0, 2).map(([, value]) => value)).toEqual(
      radioCarriers[0].values.slice(0, 2)
    )
  })

  it('keeps the illustrated lock selection in the device list, which may also include n78', () => {
    expect(handsetLockBands.NR).toContain(handsetLockNr.band)
    expect(handsetLockBands.NR).toContain('N78')
  })

  it('plots 5 GHz WLAN within the two authorized segments without a curve spanning the break', () => {
    expect(bands).toEqual(['2.4', '5'])
    expect(wifiPlot('2.4').gap).toBeNull()
    const plot = wifiPlot('5')
    const permitted = (low: number, high: number) =>
      (low >= 5150 && high <= 5350) || (low >= 5725 && high <= 5850)
    for (const tick of plot.ticks) {
      const center = 5000 + 5 * tick.channel
      expect(permitted(center - 10, center + 10)).toBe(true)
    }
    const gap = plot.gap!
    expect(gap.width).toBeGreaterThan(0)
    for (const ap of plot.networks) {
      const half = ap.widthMHz / 2
      const primary = 5000 + 5 * ap.channel
      expect(permitted(ap.centerMHz - half, ap.centerMHz + half)).toBe(true)
      expect(Math.abs(primary - ap.centerMHz) + 10).toBeLessThanOrEqual(half)
      expect(ap.right < gap.left || ap.left > gap.left + gap.width).toBe(true)
    }
  })
})

it('keeps the carrier comparison consistent with the two NR readouts, including the sign and unit of each difference', () => {
  expect(
    carrierReadings.map(({ metric, unit, higherBand, delta }) => [metric, unit, higherBand, delta])
  ).toEqual([
    ['RSRP', 'dBm', 'N41', 12],
    ['RSRQ', 'dB', 'N41', 2],
    ['SINR', 'dB', 'N79', 5],
  ])
})
