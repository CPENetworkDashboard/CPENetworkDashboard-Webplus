export const chapters = [
  {
    scene: 'connect',
    platform: 'Android',
    label: '连接',
    heading: '连接与射频质量',
    copy: '切换主辅载波，查看对应小区的频段、PCI 和射频读数。',
    caption: '主载波与辅载波',
  },
  {
    scene: 'links',
    platform: 'Android',
    label: '链路',
    heading: '载波聚合与上下行链路',
    copy: '查看各载波的频段、带宽和发射功率，以及上下行的调制和 MCS。',
    caption: '连接看板',
  },
  {
    scene: 'neighbors',
    platform: 'Android',
    label: '邻区',
    heading: '同一频点的三个邻区',
    copy: '华为 H153-381 上，这三个邻区都在 LTE B8。先用 PCI 区分小区，再对照 RSRP 判断信号强弱。',
    compactCopy: '用 PCI 区分同频邻区，再比较信号强度。',
    caption: '华为 H153-381',
  },
  {
    scene: 'lock',
    platform: 'Android',
    label: '锁频',
    heading: '主辅小区锁频',
    copy: '华为锁频页可指定主辅小区可用的 LTE 和 NR 频段。应用后回读设备，核对写入结果。',
    compactCopy: '从设备给出的频段中选择，应用后回读核对。',
    caption: 'Android 锁频段',
  },
  {
    scene: 'tests',
    platform: 'Android',
    label: '测试',
    heading: '测试工具',
    copy: 'Ping、测速、路由测试、会话数和 Wi-Fi 信道都能从这里打开。',
    caption: 'Android 测试页',
  },
  {
    scene: 'speed',
    platform: 'Android',
    label: '测速',
    heading: '双向测速',
    copy: '下载和上传可以同时测。两条曲线各显示最近 30 秒，并列出平均速率、平滑峰值和用量。',
    compactCopy: '同时测下载和上传，看最近 30 秒的速率变化。',
    caption: '下载与上传曲线',
  },
  {
    scene: 'wifi',
    platform: 'Android',
    label: 'Wi-Fi',
    heading: '附近的 Wi-Fi 信道',
    copy: '查看 2.4 GHz 和 5 GHz 热点分布，比较各信道的占用情况。',
    compactCopy: '比较 2.4 GHz 和 5 GHz 的信道占用。',
    caption: 'Wi-Fi 频道健康',
  },
  {
    scene: 'settings',
    platform: 'Android',
    label: '外观',
    heading: '界面风格',
    copy: '颜色模式、页面壁纸、底部导航栏样式和卡片外观均可以单独调整。',
    caption: 'Android 界面设置',
  },
  {
    scene: 'desktop-connect',
    platform: 'macOS / Windows',
    label: '看板',
    heading: '桌面连接看板',
    copy: '从左侧选择设备，右侧查看连接、当前小区和射频质量。日志与刷新在工具栏。',
    compactCopy: '查看连接情况、当前小区和射频读数。',
    caption: '桌面版 3.5.3',
  },
  {
    scene: 'desktop-lock',
    platform: 'macOS / Windows',
    label: '回读',
    heading: '锁频与设备回读',
    copy: '在频段列表选中 LTE B8，应用后从「当前状态」确认设备回读的配置。',
    caption: '桌面端频段管理',
  },
  {
    scene: 'desktop-test',
    platform: 'macOS / Windows',
    label: '时延',
    heading: 'Ping 测试记录',
    copy: '逐次绘出往返时延，在测试结束时比较平均值和峰值。',
    caption: '桌面端链路测试',
  },
] as const
export type SceneId = (typeof chapters)[number]['scene']

export function usesCompactHandset(scene: SceneId) {
  return scene === 'lock' || scene === 'settings'
}

/** Older shared product URLs still open the corresponding shot. */
export function linkedScene(view: unknown): SceneId | undefined {
  return chapters.find((chapter) => chapter.scene === view)?.scene
}
