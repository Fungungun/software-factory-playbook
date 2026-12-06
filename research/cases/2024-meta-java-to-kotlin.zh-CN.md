[English](2024-meta-java-to-kotlin.md) · **简体中文** <!-- lang-switch -->

# Meta：用基于规则的"Kotlinator"把 Android 代码库从 Java 迁到 Kotlin

核实状态：一手博客已于 2026-12-02 核实（笔记文件 01，Q3）。

## 摘要卡

- **来源：** Engineering at Meta，"Translating Java to Kotlin at Scale"，2024 年 12 月 18 日 — https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/ 。KB ID：暂无。
- **证据等级（evidence grade）：** B（一手工程博客；无同行评审论文）。
- **规模：** "tens of millions of lines"（数千万行，几乎覆盖所有仍在活跃开发的 Android 代码）；发布时已"well past the halfway point"（远超一半）。
- **迁移类型：** 两种相近 JVM 语言之间的跨语言迁移：Java → Kotlin。
- **方法：** **基于规则，不用 LLM。** 约 50 个预处理步骤（基于 Meta 的 Editus 工具）→ 无界面运行的 IntelliJ J2K 转换器 → 约 150 个后处理步骤 → 带自动修复的 linter → 以构建错误驱动的修复。前提：先让 Java 代码做到空安全（Nullsafe/NullAway），避免 NPE。
- **验证方法：** 构建 + linter + 现有测试（细节未量化）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 目标："tens of millions of lines"；"well past the halfway point" | 声称（进度，无精确数字） | [Meta Engineering, 18 Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/) | B |
| 约 50 个预处理步骤、约 150 个后处理步骤 | 实测（流水线描述） | 同上 | B |
| 一次典型的远程转换约 30 分钟 | 实测（自报） | 同上 | B |
| 手工做的话：J2K 按钮要点"almost 100,000 times"（近 10 万次） | 估算 | 同上 | B |

**实测：** 流水线结构；转换耗时。**估算：** 手工点击的基线。**声称：** 进度超过 50%。**预测：** 几乎所有活跃代码都将完成转换。

## 成本

- 未公布。

## 坑与对策

- Java 与 Kotlin 的空安全不匹配 → 在转换*之前*先在 Java 里强制加上可空性注解。
- 大规模下单靠 J2K 的输出既不地道也编译不过 → 数百条确定性的后处理规则，加上以构建错误驱动的修复。
- 未公布缺陷率或回滚率。

## 我们的评估

**可信度。** 方法层面可信度高（一手描述很详细）；进度数字比较粗。

**利益冲突。** 低（Meta 不卖这个工具）。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **"必须用 LLM"这一说法的反证**：本合集中规模最大的跨语言迁移是基于规则的。对于相近的目标（Java → 新版 Java、Java → Kotlin、框架升级），确定性流水线可以扛下绝大部分工作量；LLM 最适合处理长尾，以及编写规则本身。
- **先修源码**（空安全、注解），让翻译变得安全——这相当于在迁移前先补特征测试（characterization test）和显式契约。
- 以构建错误驱动的修复循环，和 agent 用的是同一套机制；它可以作为 agent 介入之前的确定性第一轮。

## 可用于

- **书：** 第 2 章（反例）；第 5 章（确定性 + LLM 混合工厂）；第 4 章（迁移前先整理源码）。
- **文章：** 《规模最大的跨语言迁移没用 LLM》；《先做到空安全，再迁到 Kotlin》。
