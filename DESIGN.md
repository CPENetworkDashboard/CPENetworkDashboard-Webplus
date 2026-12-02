# CPE++ 官网设计与体验方案

## 产品定位

面向 4G / 5G CPE 调试者的产品官网。用户需要先看懂工具能做什么，再确认设备适配、平台版本和下载入口。服务状态必须显示实际检查结果，不能用装饰性绿点代替测量。

## 调研参考

- [Linear](https://linear.app/)：从实际界面展开叙事，用功能和场景解释价值。吸收信息层次，不复制品牌外观。
- [Things](https://culturedcode.com/things/)：先让人认出产品，再用具体界面说明用途。
- [DeepSeek Harness](https://www.deepseek.com/harness/)：把下载入口放在产品展示前面。
- [Little Snitch](https://obdev.at/products/littlesnitch/index.html)：先呈现完整软件，再逐项说明窗口里的功能。
- [GitHub Status](https://www.githubstatus.com/)：总体状态、服务分项、时间与观测范围分开表达。没有历史监控数据时不显示虚构可用率。

## 使用的 skills

两份外部 skill 下载到本地 `../cpe-web-design-skills/`，已在本次实现中读取使用；没有改写全局 Codex 设置。该目录的 SKILL.md 也可在后续任务中显式引用。

| Skill                 | 来源                                                                                         | 用途                                         |
| --------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------- |
| frontend-design       | [Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design)           | 有产品依据的构图、排版、文案与去模板化检查   |
| web-design-guidelines | [Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | 焦点、触控目标、语义控件、加载与失败状态审查 |

同时参考 [Chrome Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance) 的动效与无障碍指导。项目沿用 Vue 3，未引入只适用于 React 的组件技能。

## 视觉系统

- 页面使用雾白、石墨蓝和少量信号蓝。强调色留给下载链接、当前读数和应用中的选中状态。
- 使用本地 MiSans 可变字体，数字开启等宽数字特性，避免读数变化时左右晃动。
- 首屏使用按 Android 源码制作的界面，保持 9∶20 机身比例。「当前小区」「射频质量」两块近景与手机读数一起切换，并标明示例数据。
- 首屏以 Android 为主，滚动时手机和两块近景分层移动。章节按实际画面的可见范围选取；离开即暂停，返回时接着播，结束后保留结果。载波、锁频、测速和 Ping 的步骤提示与界面同步。系统开启减少动态效果时直接展示结果。

## 展示的客户端版本

- Android：对照 [3.7.2-R-Beta 源码](https://github.com/chazime/CPENetworkDashboard/tree/a5df4f7de266e4ded8f17e3ce0f7f8e0f1e6ae42)与从该版本编译的模拟器画面，还原悬浮底栏、连接卡片、锁频页与测速布局。3.7.2 是界面预览，下载区仍显示发布版。
- 桌面端：对照 [Compose 桌面版 v3.5.3 源码](https://github.com/yuan-666/CPENetworkDashboard-Cross/tree/v3.5.3)和正式 macOS 安装包中的程序。连接、锁频和 Ping 保留原生导航与工作区；窄屏使用与客户端对应的顶部标签布局。
- 两端都由网页组件绘制。示例数据和操作进度不来自访客设备。Wi-Fi 展示保留 2.4 GHz 与 5 GHz。

## 状态页面的数据边界

状态来源是独立定时任务的 HTTP 检查，结果持续写入现有 `cpeweb` EdgeKV。展示 30/90 天每日可用率、采集覆盖率、最近 24 小时检查记录与异常记录。关闭页面不影响保存与采集。缺失记录与服务故障分开表达。部署步骤见 [STATUS-OPERATIONS.md](STATUS-OPERATIONS.md)。

## 页面结构

```text
首页：Android 连接看板 → 平台下载 → 连接、锁频与诊断示例 → 桌面看板
产品：Android 看板 → 连接状态、频段设置与诊断 → 桌面功能 → 按品牌列出的支持设备
下载：当前设备推荐 → 全平台选择 → 校验与下载进度
状态：整体运行情况 → 30/90 天可用率 → 每日记录 → 最新检查记录 → 异常记录
```
