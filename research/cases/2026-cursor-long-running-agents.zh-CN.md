[English](2026-cursor-long-running-agents.md) · **简体中文** <!-- lang-switch -->

# Cursor：长时间运行的自主 agent——FastRender 浏览器、Solid→React 迁移及其他实验

核实状态：一手博文已于 2026-12-02 抓取；已阅读 Willison 的上手核验（笔记文件 03，核实日志第 5–6 行）。后续博文已确认存在但未阅读。

## 摘要卡

- **来源：**
  - Wilson Lin，"Scaling long-running autonomous coding"，Cursor 博客，2026 年 1 月 14 日 — https://cursor.com/blog/scaling-agents
  - Simon Willison，2026 年 1 月 19 日 — https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/ （C，独立上手核验）
  - Fortune，2026 年 1 月 23 日 — https://fortune.com/2026/01/23/cursor-built-web-browser-with-swarm-ai-agents-powered-openai/ （C）；Gigazine，2026 年 1 月 20 日 — https://gigazine.net/gsc_news/en/20260120-cursor-scaling-agents （C）
  - 后续博文（未读）：https://cursor.com/blog/self-driving-codebases ；https://cursor.com/blog/long-running-agents
  - KB ID：暂无
- **证据等级（evidence grade）：** B（一手），另有一份 C 级的独立浏览器上手核验。
- **规模：** 浏览器：近一周内产出 1,000 个文件、超过 100 万行代码；数百个并发执行者。其他实验：Solid→React（+266K/−193K，超过 3 周）；Java LSP（7.4K 次提交，550K LOC）、Windows 7 模拟器（14.6K 次提交，1.2M LOC）、Excel（12K 次提交，1.6M LOC）——撰文时仍在运行。
- **迁移类型：** 大部分是从零构建；一次原地框架迁移（Solid → React，Cursor 自己的代码库）；一次视频渲染模块的 Rust 重写。
- **方法：** 经历了三版设计：（1）扁平的 agent 通过带锁的共享文件协调；（2）乐观并发控制（OCC）；（3）**层级结构**：规划者（可递归派生子规划者）→ 执行者（认领一个任务，不管其他，推送代码）→ 每个周期结束时由一个裁判把关；下一轮迭代从头开始。曾做过一个集成者角色，后来去掉了。不同角色用不同模型。
- **验证方法：** CI 加裁判 agent；Solid→React "passing CI but still needs careful review"（CI 通过，但仍需仔细评审）。除了渲染效果，没有描述浏览器的行为判定基准（oracle）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 扁平加锁："Twenty agents would slow down to the effective throughput of two or three"（20 个 agent 的有效吞吐量会掉到只相当于两三个） | **实测**（自报） | [Cursor, 14 Jan 2026](https://cursor.com/blog/scaling-agents) | B |
| 无层级的 OCC：agent 变得"risk-averse"（规避风险），回避难的任务 | 实测（定性） | 同上 | B |
| 去掉集成者——"it created more bottlenecks than it solved"（它制造的瓶颈比解决的还多）；数百个执行者往同一个分支推送，"with minimal conflicts"（冲突极少） | 实测（定性） | 同上 | B |
| 浏览器："over 1 million lines of code across 1,000 files"（1,000 个文件、超过 100 万行代码），运行了"close to a week"（将近一周） | **实测**（产出量） | 同上 | B |
| Solid→React 原地迁移：超过 3 周，+266K/−193K 处编辑；CI 通过；"still needs careful review" | 实测（量）；质量未核实 | 同上 | B |
| 视频渲染模块的 Rust 重写快了 25 倍，已合入 | 实测（自报） | 同上 | B |
| Java LSP 7.4K 次提交 / 550K LOC；Win7 模拟器 14.6K / 1.2M；Excel 12K / 1.6M（进行中） | 实测（量） | 同上 | B |
| 全部实验（不只是浏览器）共消耗"trillions of tokens"（数万亿 token） | 实测（不具体） | 同上 | B |
| GPT-5.2"much better at extended autonomous work"（在长时间自主工作上好得多）；Opus 4.5"tends to stop earlier and take shortcuts"（倾向于更早停下、走捷径）；"The prompts matter more"（prompt 比 harness/模型更重要） | 声称（观察） | 同上 | B |
| 发布时 CI 是挂的，也没有构建说明；约 24 小时内修好；Willison 实际构建后：页面"legible and … mostly correct"（可读，且……大体正确），但有"very obvious rendering glitches"（非常明显的渲染错误） | 第三方实测（上手） | [Willison, 19 Jan 2026](https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/) | C |
| "much code adapted from existing crates"（大量代码改编自现有 crate） | 批评者声称——**未证实** | — | — |
| "Planners should wake up when their tasks complete"（规划者应在其任务完成时被唤醒） | **预测 / 未来工作**，尚未实现 | [Cursor](https://cursor.com/blog/scaling-agents) | 引语 B / 预测 D |

## 成本

- 没有单个项目的 token 或金额成本；全部实验共"trillions of tokens"。Fortune 把数百个长时间运行 agent 的成本列为需要注意的问题（C）。

## 坑与对策

- 锁竞争、忘记释放锁、agent 持锁时挂掉 → 去掉锁；改用层级结构。
- OCC 下的风险规避 → 由规划者明确分派难的任务。
- 中心化的集成者成了瓶颈 → 去掉；执行者自己解决冲突。
- 漂移和视野狭窄；agent"occasionally run for far too long"（偶尔跑得太久）→ 定期从头重启。
- 产出量 ≠ 质量：浏览器发布时 CI 是挂的。

## 我们的评估

**可信度。** 关于协调的发现（20→2–3、风险规避、去掉集成者）可信且具体。产出量是真的，但说明不了质量；对浏览器来说 LOC 是错误的指标。迁移方面的证据（Solid→React）明确表示仍需评审。

**利益冲突。** 很强：Cursor 卖的就是 agent 平台；这次运行用的是 OpenAI 的模型（Fortune）。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **规划者 → 子规划者 → 执行者 → 裁判**，加上定期从头重启，是一个合理的默认拓扑；避免共享文件加锁和中心化集成者。
- 按角色选模型（强模型做规划者/裁判，便宜模型做执行者）——这是一个成本杠杆。
- 把"CI 通过"当作必要条件而非充分条件（Solid→React 的教训）；加上行为判定基准。
- 不要用 LOC/提交数作为进度指标；改用"通过差分闸门的单元数"。

## 可用于

- **书：** 第 5 章（层级结构，扁平为何失败）；第 7 章（锁竞争的数字）；第 6 章（裁判、从头重启）；第 2 章（百万行浏览器：炒作与现实）。
- **文章：** 《20 个 agent，3 个的吞吐量：扁平 agent 群为何失败》；《干掉集成者》；《一百万行构建不过的代码：LOC 不是进度》。
