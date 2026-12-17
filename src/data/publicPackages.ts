import { downloads } from '@/content'
import { platformAdviceMap } from '@/utils/platform'

// These are the public downloads, independent of the versions used as UI references.
const platforms = [
  { key: 'android', icon: 'android', detail: 'Android 8.0+' },
  { key: 'macos', icon: 'apple', detail: 'Apple 芯片' },
  { key: 'windows', icon: 'windows', detail: 'Windows x64' },
] as const

export const publicPackages = platforms.flatMap((platform) => {
  const file = downloads.find((item) => item.id === platformAdviceMap[platform.key].primaryId)
  return file && !file.beta ? [{ ...platform, file }] : []
})

export const publicPackageIds = new Set(publicPackages.map(({ file }) => file.id))
