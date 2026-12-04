# CPE++ 官网设计与体验方案

## 产品定位

面向 4G / 5G CPE 调试者的产品官网。用户需要先看懂工具能做什么，再确认设备适配、平台版本和下载入口。服务状态必须显示实际检查结果，不能用装饰性绿点代替测量。

## 调研参考

- [Linear](https://linear.app/)：从实际界面展开叙事，用功能和场景解释价值。吸收信息层次，不复制品牌外观。
- [Things](https://culturedcode.com/things/)：先让人认出产品，再用具体界面说明用途。
- [DeepSeek Harness](https://www.deepseek.com/harness/)：把下载入口放在产品展示前面。
- [南孚](https://www.nanfu.global/)：把动效集中在主角入场和章节交接，用短暂的停驻让访客看清画面。
- [Little Snitch](https://obdev.at/products/littlesnitch/index.html)：先呈现完整软件，再逐项说明窗口里的功能。
- [GitHub Status](https://www.githubstatus.com/)：总体状态、服务分项、时间与观测范围分开表达。没有历史监控数据时不显示虚构可用率。

## 使用的 skills

前两份 skill 存放在工作区的 `../cpe-web-design-skills/`；apple-design 和 animation-performance 使用下列固定版本的原文。

| Skill                 | 来源                                                                                                                                        | 用途                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| frontend-design       | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design)                                                          | 有产品依据的构图、排版、文案与去模板化检查                 |
| web-design-guidelines | [Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines)                                                | 焦点、触控目标、语义控件、加载与失败状态审查               |
| apple-design          | [Emil Kowalski](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/apple-design/SKILL.md)          | 导航材质、字号层级、可打断的动作和系统辅助设置             |
| animation-performance | [Emil Kowalski](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/animation-performance/SKILL.md) | 保持舞台尺寸，优先使用变换和透明度，仅在绘制轮廓时更新描边 |

同时参考 [Chrome Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) 的动效与无障碍指导。项目沿用 Vue 3，未引入只适用于 React 的组件技能。

## 视觉系统

- 页面使用雾白、石墨蓝和少量信号蓝。强调色留给下载链接、当前读数和应用中的选中状态。
- 使用本地 MiSans 可变字体。标题、正文、辅助信息和控件各有统一的字号与行高；正文用比例数字，射频、下载进度、状态统计等读数用等宽数字。
- 导航在滚过内容时使用一层薄的半透明背景，小屏菜单从入口处展开；下载、更新日志和状态面板保持实色。支持系统的减少动态效果、减少透明度和增强对比度设置。
- 首屏使用按 Android 源码制作的界面，保持 9∶20 机身比例。「当前小区」「射频质量」两块近景与手机读数一起切换，并标明示例数据。
- 首屏沿手机轮廓和真实卡片描线，依次呈现连接、小区和射频信息。两块近景与手机共用载波数据；信号先经过小区、再到射频读数，刻度过渡到新值。桌面先绘制窗口，再呈现工作区。锁频在示例回读后才亮起结果；Ping 逐条画出已收到的样本。
- 宽屏首屏短暂停驻，邻区、锁频及测速使用独立说明栏，桌面窗口保留全宽。窄屏沿原生滚动依次展示。快速掠过会保留开场，停在画面前才自动播放；离开暂停，返回续播，结束后保留结果。系统开启减少动态效果时，取消描线和停驻并直接展示结果。
- 手机首屏以居中的 Android 界面为主，只设一个主要下载入口。访问统计提示放在展示下方，不遮挡手机。小屏不渲染侧面浮层或进度条；锁频保留手机画面，邻区和测速只展示对应的表格或曲线。旋转时沿用当前播放位置。
- 下载筛选、历史时段和更新日志共用简短的过渡。状态页替换历史范围时保留图表高度，选中范围在新数据读取成功后才更新。系统要求减少动态效果时直接切换。

## 展示的客户端版本

- Android：对照 [3.7.2-R-Beta 源码](https://github.com/chazime/CPENetworkDashboard/tree/a5df4f7de266e4ded8f17e3ce0f7f8e0f1e6ae42)与从该版本编译的模拟器画面，还原悬浮底栏、连接卡片、锁频页与测速布局。3.7.2 是界面预览，下载区仍显示发布版。
- 桌面端：对照 [Compose 桌面版 v3.5.3 源码](https://github.com/yuan-666/CPENetworkDashboard-Cross/tree/v3.5.3)和正式 macOS 安装包中的程序。连接、锁频和 Ping 保留原生导航与工作区；窄屏使用与客户端对应的顶部标签布局。
- 两端都由网页组件绘制。示例数据和操作进度不来自访客设备。Wi-Fi 展示保留 2.4 GHz 与 5 GHz。

## 频段示例的核对依据

- 中国移动的连接示例统一使用 n41（2.6 GHz）和 n79（4.9 GHz），参考[工信部频段许可统计（截至 2024 年 4 月）](https://www.miit.gov.cn/jgsj/wgj/kpzs/art/2021/art_9105abf8095d49bd9065c1b6ebb06d2a.html)、[中国移动披露的频率许可](https://www.chinamobileltd.com/sc/ir/sse_filings/sca211221b.pdf#page=165)和[四川移动的载波聚合验证](https://www.huawei.com/cn/news/2022/4/ca-carrieraggregation-5g-3cc)。[广电总局的共建共享公告](https://www.nrta.gov.cn/art/2020/5/20/art_114_51313.html)说明中国移动与中国广电共建共享 700 MHz；按 [3GPP TS 38.104](https://www.etsi.org/deliver/etsi_ts/138100_138199/138104/17.16.00_60/ts_138104v171600p.pdf) 属于 n28。页面示例不代表当地部署或终端支持情况。
- 主、辅载波的 SSB-ARFCN 按 3GPP TS 38.104 §5.4.2、§5.4.3 校验。锁频选项来自设备能力；另一设备可接受 n78，不表示示例运营商在该频段部署了网络。
- 5 GHz Wi-Fi 演示按[工信部无〔2021〕129 号](https://www.miit.gov.cn/jgsj/wgj/wjfb/art/2021/art_58b24430cb93476fb18a51fe7a350b61.html)绘制 5150–5350 MHz 与 5725–5850 MHz，断开中间未用于此示例的频率；2.4 GHz 演示仍保留。

## 状态页面的数据边界

状态来源是独立定时任务的 HTTP 检查，结果持续写入现有 `cpeweb` EdgeKV。页面展示最近一次结果、可切换的 30/90 天每日可用性和采集覆盖率。缺失记录与服务故障分开表达。关闭页面不影响保存与采集。部署步骤见 [STATUS-OPERATIONS.md](STATUS-OPERATIONS.md)。

## 页面结构

```text
首页：Android 连接看板 → 平台下载 → 连接、锁频与诊断示例 → 桌面看板 → 下载入口 → iPhone 和 iPad 版预告
产品：Android 看板 → 连接状态、频段设置与诊断 → 桌面功能 → 按品牌列出的支持设备
下载：当前设备推荐 → 全平台选择 → 校验与下载进度
状态：最近一次检查 → 30/90 天可用率和覆盖率 → 各服务每日记录
```

首页的「One more thing.」是下载区末尾的一行小预告，使用页面底色和普通文字，不占独立章节。下载页的 iPhone 和 iPad 预告链接仍指向该位置。页脚版权行共用同一布局，仅 cpe.plus 读取其站点备案号并链接至工信部备案网站。
