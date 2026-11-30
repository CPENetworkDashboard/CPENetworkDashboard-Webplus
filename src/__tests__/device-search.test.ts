import { describe, expect, it } from 'vitest'
import { supportedDevices } from '@/content'
import { searchSupportedDevices } from '@/utils/device-search'

describe('compatible device lookup', () => {
  it.each(['h153381', 'H153 381', 'Ｈ１５３－３８１', '华为 H153-381', 'H153-381 Huawei'])(
    'finds the Huawei model for %s',
    (query) => expect(searchSupportedDevices(query)).toEqual([supportedDevices[0]])
  )

  it('supports vendor names and still shows a true no-match result', () => {
    expect(searchSupportedDevices('烽火')).toEqual([supportedDevices[1]])
    expect(searchSupportedDevices('ZLT X300GT')).toEqual([supportedDevices[3]])
    expect(searchSupportedDevices('中兴 H153-381')).toEqual([])
    expect(searchSupportedDevices('---')).toEqual([])
    expect(searchSupportedDevices('  ')).toEqual(supportedDevices)
  })
})
