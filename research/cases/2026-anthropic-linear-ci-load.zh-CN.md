[English](2026-anthropic-linear-ci-load.md) · **简体中文** <!-- lang-switch -->

# Anthropic 与 Linear：agent 编码让 CI 负载成倍增长（6 个月 CI 任务量涨 25 倍；测试套件约涨 4 倍）

核实状态：Anthropic 文章和 Linear 博文已于 2026-12-02 核实（笔记文件 04，B2 及核实日志）。这不是迁移案例——收录它，是因为 CI/测试基础设施是任何软件工厂的硬约束。

## 摘要卡

- **来源：**
  - Anthropic，"Agentic coding is straining CI — here's how we scaled test impact analysis at Anthropic"，2026 年 9 月 14 日 — https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
  - Mufeez Amjad，Linear，"CI bottleneck reworked"，2026 年 9 月 21 日 — https://linear.app/now/ci-bottleneck-reworked
  - 背景：GitHub Octoverse 2026 报告称 agent 发起了超过 40% 的 PR（已在笔记文件 04 中核实；此处所用摘录未记录 URL）
  - KB ID：暂无
- **证据等级（evidence grade）：** B（一手工程博文）。Anthropic 那篇同时也是在为 agent 编码做厂商营销。
- **规模：** Anthropic：全公司 CI。Linear：产品 monorepo 的测试套件，每周新增约 2,000 个测试。
- **迁移类型：** 无——这是应对 agent 带来的代码量的基础设施改造。
- **方法：** Anthropic：重新设计测试影响分析（test impact analysis，TIA）服务——无状态的监听 worker 把结果追加"to a journal in the in-memory store"（写入内存存储中的日志）。Linear：合并 CI 检查，共享 Vitest 模块状态，削减每个测试的 runner 时间。
- **验证方法：** 不适用（基础设施指标）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| "Our CI job volume increased 25x over 6 months"（我们的 CI 任务量在 6 个月内增长了 25 倍） | **实测** | [Anthropic, 14 Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic) | B |
| 工程师"on average ship 8x as much code per quarter as they did from 2021-2025"（平均每季度交付的代码量是 2021–2025 年的 8 倍）；"Claude authors 80% of that code"（其中 80% 由 Claude 编写） | 实测（自报，基于产出量） | 同上 | B |
| 测试数量增长 10 倍，而工程师只增加了"a nominal amount"（象征性的人数） | 实测 | 同上 | B |
| TIA 的临时修补分别撑了"70 days, then 29 days, and then less than a day"（70 天、29 天，然后不到一天）（核数翻倍；按包分片；每日重启） | **实测** | 同上 | B |
| 建议："assume your architecture will be at a 25x load within two quarters"（假设你的架构在两个季度内要承受 25 倍负载）；"account for 10-20x the perceived scale in your v0 designs"（v0 设计要按感知规模的 10–20 倍来考虑）；"Keep state out of the process from the start"（从一开始就把状态放在进程之外） | 建议 / 预测 | 同上 | B（作为建议），D（作为预测） |
| Linear 的测试套件自 2026 年初以来几乎翻了两番；"agents now write the majority of our tests"（现在大部分测试由 agent 编写）；每周新增约 2,000 个测试 | **实测** | [Linear, 21 Sep 2026](https://linear.app/now/ci-bottleneck-reworked) | B |
| 把 7 项检查合并为 2 个任务，节省"roughly 87,000 runner-minutes per month, equivalent to 11.8% of our total CI usage"（每月约 87,000 runner 分钟，相当于 CI 总用量的 11.8%）（以 6 月用量计） | **实测** | 同上 | B |
| 最慢的 API 分片从约 300–379 秒降到约 195 秒；每次运行的 API 分片 runner 总时长从约 32.8 分钟降到 22 分钟（共享 Vitest 模块状态——"the optimization with the highest correctness risk"（正确性风险最高的一项优化）） | **实测** | 同上 | B |
| PR 等待时间"from more than 6 minutes to just over 5"（从 6 分钟多降到 5 分钟出头）；每个测试的 runner 时间"roughly in half"（大约减半）；不做这些工作，测试套件"would take roughly 11 minutes"（大约要 11 分钟） | 实测 / 估算（反事实） | 同上 | B |

## 成本

- Linear：每月节省 87k runner 分钟（占 CI 的 11.8%）。Anthropic：没有金额数字。

## 坑与对策

- 单写者（single writer）、有状态的 v0 服务在 agent 负载下崩溃；每打一次补丁能撑的时间越来越短（70 → 29 → 不到 1 天）→ 改为无状态 worker + 外部状态。
- agent 加测试的速度快过人删测试的速度 → 测试选择/裁剪成为必需。
- 提速优化可能带来正确性风险（Linear 的共享模块状态）。

## 我们的评估

**可信度。** 基础设施指标的可信度高（具体、一手、附带故障历史）。"8 倍代码 / 80% 由 Claude 编写"是模型厂商给出的产出量指标——应视为声称的生产力。

**利益冲突。** Anthropic：很强（卖 Claude）。Linear：低。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **在扩大 agent 规模之前，先把 CI 控制平面服务（测试选择、不稳定测试数据库、合并队列状态）按 10–25 倍负载来设计容量。** 最先撑不住的并不是 runner 的原始算力。
- 为 agent 编写的测试带来的测试套件膨胀预留预算；尽早采用测试影响分析 / 预测式测试选择。
- 对 Java 而言：Gradle/Maven 构建缓存、远程缓存和按模块的测试选择是软件工厂的前提条件，而不是锦上添花的优化。

## 可用于

- **书：** 第 8 章（基础设施瓶颈——核心证据）；第 12 章（CI 成本科目）。
- **文章：** 《70 天、29 天、不到一天：agent 负载是怎样压垮 CI 的》；《按 20 倍来设计你的 v0》。
