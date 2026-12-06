[English](2025-airbnb-enzyme-to-rtl.md) · **简体中文** <!-- lang-switch -->

# Airbnb：用 LLM 流水线把测试从 Enzyme 迁到 React Testing Library

核实状态：一手原文（airbnb.tech 副本）已于 2026-12-02 阅读；Medium 原文返回拦截页（笔记文件 02，Q3；核实日志第 6–7 行）。

## 摘要卡

- **来源：** Charles Covey-Brandt，"Accelerating large-scale test migration with LLMs"，Airbnb Tech 博客，2025 年 4 月 1 日（Medium 原文 2025 年 3 月）— https://airbnb.tech/?p=366 ；InfoQ 报道，2025 年 3 月 — https://www.infoq.com/news/2025/03/airbnb-llm-test-migration/ （C）。KB ID：暂无。
- **证据等级（evidence grade）：** B（一手工程博客）。
- **规模：** "nearly 3.5K React component test files"（近 3,500 个 React 组件测试文件）；6 周；未给 LOC。
- **迁移类型：** 测试框架从 Enzyme 迁到 React Testing Library（RTL），同语言（TypeScript/JS）。
- **方法：** 逐文件、分步骤的状态机；每一步都做校验（lint、TypeScript 类型检查、Jest 测试）；失败则带上错误信息生成动态 prompt 重试，有次数上限；使用大上下文窗口；之后对长尾执行"sample, tune, sweep"（采样、调优、清扫）循环。缘起：2023 年年中一次黑客松"hundreds of Enzyme files to RTL in just a few days"（几天内把数百个 Enzyme 文件转成 RTL）；可扩展的流水线于 2024 年建成。
- **验证方法：** lint + 类型检查 + 迁移后的测试必须通过。文中声称保持了测试意图和覆盖率，但没给覆盖率数字。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 6 周迁移约 3,500 个测试文件 | **实测** | [Airbnb Tech, 1 Apr 2025](https://airbnb.tech/?p=366) | B |
| 估计人工完成需要 1.5 年工程时间 | 估算（基线） | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| 第一轮批量运行：4 小时迁移 75% 的目标文件；"nearly 900 files"（近 900 个文件）未通过校验 | **实测** | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| 经过 4 天"sample, tune, sweep"：完成 97%，"just under 100 files remaining"（剩下不到 100 个文件）；长尾文件重试"50 to 100 times"（50 到 100 次） | **实测** | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| 最后约 3% 由人工"in another week of work"（又花一周）完成 | **实测** | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| "Most"（大多数）简单到中等难度的文件"by 10 attempts"（10 次以内）通过 | 实测（定性） | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| 保持了原有测试意图和整体代码覆盖率 | 声称（无数字，无方法） | [Airbnb Tech](https://airbnb.tech/?p=366) | B（声称） |
| 总成本"far more efficient than our original manual migration estimate"（远比原先的人工迁移估算高效） | 声称（无金额） | [Airbnb Tech](https://airbnb.tech/?p=366) | B（声称） |

**实测：** 3,500 个文件 / 6 周；75% → 97% → 100% 的曲线及其时间点。
**估算：** 1.5 年的人工基线。
**声称：** 覆盖率和意图得以保持；成本高效。
**预测：** 无。

## 成本

- 未披露 LLM API 成本；"six weeks of engineering time"（六周工程时间，团队规模未给出）。

## 坑与对策

- 长尾：第一轮后约 900 个文件失败 → 通过采样失败案例、调整 prompt/上下文、再次清扫来解决，难啃的文件重试 50–100 次。
- 最后约 3% 无法自动化 → 以 LLM 的失败输出为起点，人工完成。
- 隐含风险（文中未提及）：迁移后能通过的测试，断言可能比原测试更弱。

## 我们的评估

**可信度。** 就所报告的内容而言可信度高：有署名作者、范围明确、时间线清楚、第一轮通过率是实测。弱点：覆盖率/断言强度的保持只是声称，没有给出证明。

**利益冲突。** 低：Airbnb 不卖这套工具。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **75% → 97% → 100% 的曲线**是任何批量转换都可以参照的现实规划形态：第一轮很快，接着是几天的调优，最后有几个百分点要靠人工收尾。要为这条尾巴预留人力。
- 逐单元的**带校验、以错误回喂重试的状态机**，是 Java 测试迁移（如 JUnit 4→5、Mockito 升级）以及编译修复循环的核心工作单元模式。
- 补上 Airbnb 漏掉的部分：用变异测试或断言计数来证明迁移后的测试没有变弱。
- 局限：测试文件自带判定基准（oracle）；多服务系统里的生产代码没有。

## 可用于

- **书：** 第 2 章；第 5 章（工作单元设计：逐文件状态机）；第 6 章（带错误反馈的重试、重试上限）；第 9 章（判定基准被削弱的风险）。
- **文章：** 《4 小时搞定 75%，最后 3% 花了一周：所有 AI 迁移的共同形态》；《采样、调优、清扫：长尾处理手册》。
