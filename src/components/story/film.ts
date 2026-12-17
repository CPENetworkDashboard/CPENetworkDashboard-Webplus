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
    copy: '先在载波聚合表里对照频段和带宽，再看主载波的发射功率、调制方式和调制编码方案（MCS）。',
    caption: '连接看板',
  },
  {
    scene: 'neighbors',
    platform: 'Android',
    label: '邻区',
    heading: '比较同频邻区的信号',
    copy: '同一个频点可以有多个小区。先用物理小区标识（PCI）区分这三个邻区，再比较接收功率（RSRP）。数值越接近 0，信号越强。',
    compactCopy: '用 PCI 区分这三个邻区。RSRP 越接近 0，信号越强。',
    caption: '华为 H153-381 · 邻区示例',
  },
  {
    scene: 'lock',
    platform: 'Android',
    label: '锁频',
    heading: '为辅小区选择频段',
    copy: '在支持频段角色的华为设备上，选择 Scell，指定仅供辅小区使用的频段。应用后回读设备配置，核对写入结果。可选频段由设备提供。',
    compactCopy: '在支持此功能的设备上，选择 Scell 和频段，应用后回读配置。',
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
    copy: '两条曲线显示最近 30 秒的速率变化。平均速率和流量按本次测试统计，上传按发送流量计算。',
    compactCopy: '同时记录最近 30 秒的下载和上传速率。',
    caption: '下载与上传曲线',
  },
  {
    scene: 'wifi',
    platform: 'Android',
    label: 'Wi-Fi',
    heading: '附近的 Wi-Fi 信道',
    copy: '查看手机附近的 2.4 GHz 和 5 GHz 热点。列表给出主信道和信号强度，曲线的宽度对应信道带宽。',
    compactCopy: '对照附近热点的主信道、带宽和信号强度。',
    caption: 'Android · Wi-Fi 信道扫描',
  },
  {
    scene: 'settings',
    platform: 'Android',
    label: '外观',
    heading: '界面风格',
    copy: '长按连接页的小卡片，调整顺序和宽度，隐藏不常用的指标。还可以设置主题、壁纸和底部导航栏样式。',
    caption: 'Android 界面设置',
  },
  {
    scene: 'desktop-connect',
    platform: 'macOS / Windows',
    label: '看板',
    heading: '桌面连接看板',
    copy: '把连接状态、当前小区和射频质量放在同一个窗口。打开自动刷新后，可以在调整设备位置时对照读数变化。',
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
    copy: '记录每次 Ping 的往返时延。结合最小值、最大值和平均值查看波动，再核对收发次数和丢包率。',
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
