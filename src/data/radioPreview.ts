/** Illustrative 5G SA carriers, not a coverage or device compatibility table. */
export const mobileNetwork = {
  operator: '中国移动',
  plmn: '46000',
  mode: '5G SA',
  // 3GPP TS 38.104 §5.4.2–3. The two SSB frequencies lie in China Mobile's
  // published 2515–2675 MHz and 4800–4900 MHz blocks (see DESIGN.md).
  primary: { band: 'N41', ssbArfcn: '518910', pci: '88', bandwidth: '100 MHz' },
  // N79 / 723360 also appears in the Android client's TozedOldDemo fixture.
  secondary: { band: 'N79', ssbArfcn: '723360', pci: '166', bandwidth: '100 MHz' },
} as const

/** Separate example: choices reported by a device, independent of the SIM operator. */
export const handsetLockBands = {
  LTE: ['B1', 'B3', 'B5', 'B7', 'B8', 'B20', 'B28', 'B38', 'B40', 'B41', 'B42', 'B43'],
  NR: ['N1', 'N3', 'N5', 'N7', 'N8', 'N20', 'N28', 'N38', 'N40', 'N41', 'N77', 'N78'],
} as const

export const handsetLockNr = mobileNetwork.primary
