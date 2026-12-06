[English](2026-brex-micronaut-cursor.md) · **简体中文** <!-- lang-switch -->

# Brex：用自托管 agent 流水线把 180 个微服务从 Micronaut 3 升级到 4（附 Cursor 的 Faire 和 Navan 案例）

核实状态：Brex 博文、Cursor 的 Faire 和 Navan 页面已于 2026-12-02 阅读（笔记文件 02，Q6；核实日志第 36、41 行）。

## 摘要卡

- **来源：** Sofhia de Souza Gonçalves，"Agent automations for big migrations"，Brex Journal（工程博客），2026 年 7 月 22 日 — https://www.brex.com/journal/agent-automations-for-big-migrations 。相关厂商页面：Cursor，"Faire"，2026 年 5 月 26 日 — https://cursor.com/blog/faire ；Cursor，"Navan"，2026 年 10 月 16 日 — https://cursor.com/blog/navan 。KB ID：暂无。
- **证据等级（evidence grade）：** Brex 为 B（客户自己的工程博客）；Faire 和 Navan 为 B（厂商页面）。
- **规模：** Micronaut 用于"across over 500 microservices"（500 多个微服务）；本次迁移了 180 个微服务。
- **迁移类型：** 框架大版本升级（Micronaut 3 → 4），JVM，**多服务**——这是公开资料中与多服务 Java 现代化最接近的案例。
- **方法：** "a pipeline of custom self-hosted AI agents in Cursor"（在 Cursor 中运行的一条自定义自托管 AI agent 流水线）；双 agent 系统；由 Linear 工单触发的 PR 生成 agent，"combines deterministic scripting (for predictable syntax changes) with LLM reasoning"（把确定性脚本（处理可预测的语法改动）与 LLM 推理结合起来），在本地构建并自我修正。
- **验证方法：** 本地构建与自我修正；（测试闸门和评审的细节不在笔记中）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 前一年：50 个服务从 Micronaut 3 升到 4，"took us 3 engineers working full time for an entire quarter"（3 名工程师全职干了整整一个季度） | **实测基线**（真实的此前投入） | [Brex, 22 Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations) | B |
| 借助 agent："a single engineer [migrated] 180 microservices in just one month"（一名工程师一个月就迁移了 180 个微服务） | **实测**（自报） | 同上 | B |
| "32x per capita acceleration"（人均提速 32 倍） | 由上面两项实测推算（每人月完成的服务数） | 同上 | B |
| Faire："2x increase in weekly PR throughput"（每周 PR 吞吐量翻倍）；"18 month migration for a full team reduced to one engineer and a fleet of agents"（原本整个团队 18 个月的迁移，缩减为一名工程师加一群 agent）；"2,000+ automated agent runs per week"（每周 2,000 多次自动 agent 运行） | 声称 / 估算（厂商） | [Cursor, Faire, 26 May 2026](https://cursor.com/blog/faire) | B（厂商） |
| Navan：在"8 applications and 15 libraries"（8 个应用和 15 个库）上完成 Spring Boot 迁移，用时"about a week, without freezing development"（大约一周，且无需冻结开发）；约 200 名工程师使用 Cursor 云端 agent | 声称（厂商） | [Cursor, Navan, 16 Oct 2026](https://cursor.com/blog/navan) | B（厂商） |

核算（我们做的，D）：50 个服务 /（3 名工程师 × 3 个月）≈ 每人月 5.6 个服务；180 /（1 × 1）= 180 → ≈ 32 倍。与文中数字一致。注意：先迁的 50 个可能比后面 180 个更难（或更容易）；搭建流水线的投入没有计入。

**实测：** 基线和结果，都是真实投入。**估算：** Faire 的"18 month"基线。**声称：** Navan 的一周。**预测：** 无。

## 成本

- 未给出 token 成本。人力：本次运行 1 名工程师 × 1 个月；搭建流水线的投入未说明。

## 坑与对策

- 对可预测的语法改动全靠 LLM 编辑既浪费又不可靠 → **可预测的部分用确定性脚本，其余交给 LLM**。
- 通过工单（Linear）接收工作，天然形成了工作单元队列和审计记录。

## 我们的评估

**可信度。** 在与厂商相关的案例中最有力：由客户自己的工程师撰写，范围明确，而且有**真实的此前基线**而非估算。缺少：缺陷/回滚数据、测试闸门细节、搭建流水线的成本。

**利益冲突。** 中等：发在 Brex 的博客上，但在推 Cursor；Faire/Navan 是厂商页面。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- 对跨大量 JVM 服务的**框架升级**这一层来说，这是最能直接照搬的案例：每个服务一张工单 → 确定性配方 → LLM 修补 → 本地构建 → PR。
- **先测出自己的基线**：手工迁移一小批服务（或利用一次过去的工作），记录工时；然后在下一批上测量软件工厂的表现。这样才能得出 Brex 那样的真实倍数。
- 预计这个倍数只适用于*同质*服务；异构的遗留服务会更低（D）。

## 可用于

- **书：** 第 2 章（最好的真实基线倍数）；第 5 章（工单驱动的工作单元，确定性 + LLM）；第 12 章（如何测量真实的提速）。
- **文章：** 《32 倍，是实测的：Brex 如何升级 180 个微服务》；《可预测的写脚本，其余的写 prompt》。
