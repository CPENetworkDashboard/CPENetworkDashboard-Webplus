import { supportedDevices } from '@/content'

export const deviceQueryLimit = 80

function fold(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

const indexedDevices = supportedDevices.map((row) => ({
  row,
  name: fold(row[0]),
  vendors: row[0].split('/').map(fold),
  items: row[1].split(/[/，；、]/u).map(fold),
}))

export function searchSupportedDevices(query: string) {
  const term = fold(query.trim().slice(0, deviceQueryLimit))
  if (!query.trim()) return supportedDevices
  if (!term) return []

  return indexedDevices
    .filter(({ name, vendors, items }) => {
      if (name.includes(term)) return true
      const candidates = [term]
      for (const vendor of vendors) {
        if (term.length <= vendor.length) continue
        if (term.startsWith(vendor)) candidates.push(term.slice(vendor.length))
        if (term.endsWith(vendor)) candidates.push(term.slice(0, -vendor.length))
      }
      return candidates.some((candidate) => items.some((item) => item.includes(candidate)))
    })
    .map(({ row }) => row)
}
