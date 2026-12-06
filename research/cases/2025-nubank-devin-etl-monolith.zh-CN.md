[English](2025-nubank-devin-etl-monolith.md) · **简体中文** <!-- lang-switch -->

# Nubank（借助 Cognition 的 Devin）：把 600 多万行的 ETL 单体拆成子模块

核实状态：Devin 客户案例页已于 2026-12-02 阅读（笔记文件 02，Q6；核实日志第 35 行）。

## 摘要卡

- **来源：** Devin 客户案例，"Nubank" — https://devin.ai/customers/nubank （2026-12-02 访问；涵盖 2023–2025 年的工作；笔记中未记录发布日期）。Devin 客户索引页 — https://devin.ai/customers 。KB ID：暂无。
- **证据等级（evidence grade）：** 作为"厂商说了 X"为 B；对底层结果而言是营销材料。未找到 Nubank 自己撰写的工程资料。
- **规模：** "an 8 year old, multi-million lines of code monolith"（一个 8 年历史、数百万行代码的单体），"over 6 million lines of code"（超过 600 万行代码）；"more than 1,000 engineers moving ~100,000 data class implementations over an expected timeline of 18 months"（1,000 多名工程师，预计在 18 个月内迁移约 10 万个数据类实现）。
- **迁移类型：** 把核心 ETL 单体结构性重构为子模块（同语言）。不是语言迁移。
- **方法：** 按数据类逐个使用 Devin（自主编码 agent）；Nubank 收集了此前人工迁移的样例，"some of which were fed to Devin for fine-tuning"（其中一部分用于对 Devin 做微调）；其余样例构成一个基准测试（benchmark），微调后 Devin 在其上的任务完成分数翻倍。
- **验证方法：** 除内部基准测试外，未公开描述。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 范围：超过 600 万行；约 10 万个数据类；1,000 多名工程师；预计 18 个月 | 声称（范围，来自厂商） | [Devin, Nubank](https://devin.ai/customers/nubank) | B（厂商） |
| "8x engineering time efficiency gain"（工程时间效率提升 8 倍，页面标题） | 估算 | 同上 | B（厂商） |
| "12x efficiency improvement in terms of engineering hours saved"（按节省的工程工时计，效率提升 12 倍，页面正文）——**同一页面同时出现 8 倍和 12 倍** | 估算 | 同上 | B（厂商） |
| "over 20x cost savings"（成本节省超过 20 倍） | 估算 | 同上 | B（厂商） |
| 微调后内部基准测试上的任务完成分数翻倍 | 实测（内部基准，无具体数字） | 同上 | B（厂商） |
| CTO Vitor Olivier 的"8x"引语 | 声称——**未证实**（抓取的页面文本中没找到） | — | — |

Devin 的其他迁移相关声称：AngelList 从 Redshift 迁到 Snowflake"5.2x faster"（快 5.2 倍）（[AngelList](https://devin.ai/customers/angellist)，B 厂商，已核实与页面一致）；AHEAD"8x–40x faster engineering"（工程速度快 8–40 倍）（[AHEAD](https://devin.ai/customers/ahead)，未证实）。

**实测：** 只有基准测试上的相对提升。**估算：** 8 倍 / 12 倍 / 20 倍。**声称：** 范围。**预测：** 无。

## 成本

- 没有绝对数字。"20x cost savings"没有说明方法；也没算上构建样例、工具和评审积压的成本（我们的解读）。

## 坑与对策

- 通用 agent 表现不够 → 用组织自己的历史迁移做微调，并在留出样本上做基准评测。

## 我们的评估

**可信度。** 范围可信且具体；倍数在同一页面上自相矛盾（8 倍 vs 12 倍），且没有方法。没有缺陷数据。

**利益冲突。** 很强：厂商撰写的案例。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **用自己过去的人工迁移构建一个迁移基准测试**（改动前/改动后成对样本），留出一部分，在扩大规模前先测 agent 的完成率——这是本案例最可复用的想法，也给了我们一个获得 A 级实测的机会。
- 高度重复的逐类重构（10 万个相似单元）是最佳适用场景；应尽早识别我们系统里的同类工作（DAO/repository 重写、DTO 映射、配置迁移）。

## 可用于

- **书：** 第 2 章（厂商案例）；第 6 章（内部基准测试作为控制信号）；第 12 章（厂商的倍数是怎么算出来的）。
- **文章：** 《8 倍还是 12 倍？如何阅读厂商案例》；《你过去的迁移就是最好的基准测试》。
