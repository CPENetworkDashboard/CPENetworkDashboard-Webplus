interface DeviceFamily {
  id: string
  brand: string
  mark: string
  features: string
  models: { name: string; note?: string }[]
}

// Android README (a5df4f7d) and previously published device notes. An adapter in
// the app does not imply that every model or firmware can change lock settings.
export const deviceSupport: DeviceFamily[] = [
  {
    id: 'huawei',
    brand: '华为',
    mark: 'HUAWEI',
    features: '载波聚合、邻区信息、锁频段、锁频点与锁小区',
    models: [{ name: 'H168-383' }, { name: 'H155-381' }, { name: 'H153-381' }],
  },
  {
    id: 'fiberhome',
    brand: '烽火通信',
    mark: 'FiberHome',
    features: '射频信息、载波聚合、锁频段与锁小区',
    models: [
      { name: 'LG6851F（Pro）' },
      { name: 'LG6151M（Pro2）' },
      { name: 'LG6121D' },
      { name: 'LG6121F' },
      { name: 'LG6121H' },
    ],
  },
  {
    id: 'nradio',
    brand: '鲲鹏无限',
    mark: 'NRADIO',
    features: '运行状态、SIM 切换、邻区扫描与短信',
    models: [
      {
        name: 'LuCI NRADIO CPE',
        note: '兼容 cpe、wan0 和 cpe1 模板。C5800-688 + AK68 使用 cpe1。',
      },
    ],
  },
  {
    id: 'zte',
    brand: '中兴通讯',
    mark: 'ZTE',
    features: '连接状态、信号信息、载波聚合与网络首选',
    models: [{ name: 'G5 Pro' }, { name: 'U60 Pro' }],
  },
  {
    id: 'tongze',
    brand: '通则',
    mark: 'Tongze',
    features: '连接状态、射频信息与网络首选',
    models: [
      { name: 'X300 Max', note: '可读取设备状态，支持锁频' },
      { name: 'X300 GT', note: '可读取设备状态，锁频未验证' },
    ],
  },
]
