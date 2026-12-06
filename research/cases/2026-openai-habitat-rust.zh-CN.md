[English](2026-openai-habitat-rust.md) · **简体中文** <!-- lang-switch -->

# OpenAI：2 名工程师借助 Codex 把 Habitat 在线存储服务从 Python 重写为 Rust

核实状态：一手博文已于 2026-12-02 阅读（笔记文件 02，Q7；核实日志第 31 行）。

## 摘要卡

- **来源：** Jon Lee、Chaomin Yu、Ben Ries，"Rapidly scaling online storage to serve over 1 billion ChatGPT users"（第一部分），OpenAI，2026 年 9 月 11 日 — https://openai.com/index/scaling-storage-one-billion-users-part-one/ 。批评：explainx — https://explainx.ai/blog/openai-habitat-python-rust-rewrite-two-engineers-2026 （C；很可能是 AI 生成的摘要网站）。KB ID：暂无。
- **证据等级（evidence grade）：** B（一手博文），自报；重写过程和效率测量都没有给出方法。
- **规模：** 一个生产环境的在线存储服务。Python 版峰值：每秒超过 2,000 万次请求。Habitat 整体（含存储层）：每秒超过 7,000 万次请求，500 PB。**未给出 LOC。**
- **迁移类型：** 跨语言：Python → Rust，"the entire service"（整个服务），2026 年第二季度。
- **方法：** "with just 2 engineers, Codex, and GPT‑5.5"（只用了 2 名工程师、Codex 和 GPT‑5.5）。没有编排细节。
- **验证方法：** **未描述**（"We plan to share more learnings in a future blog"（我们计划在之后的博文中分享更多经验））。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 2026 年第二季度，2 名工程师借助 Codex 用 Rust 重写了整个服务 | 声称（无 LOC，除"Q2"外无具体时长） | [OpenAI, 11 Sep 2026](https://openai.com/index/scaling-storage-one-billion-users-part-one/) | B |
| Rust 服务承接 95% 的生产请求 | **实测**（自报，无方法） | 同上 | B |
| CPU 效率是 Python 版的 6 倍，内存效率是 15 倍；"significantly lower average and tail latencies"（平均延迟和尾延迟显著降低） | **实测**（自报，无方法；延迟未量化） | 同上 | B |
| Python 峰值时超过 2,000 万 rps，Habitat 整体超过 7,000 万 rps / 500 PB | 实测（口径不同——此前的"矛盾"已厘清） | 同上 | B |
| "no independent verification"（没有独立核实） | 批评 | [explainx](https://explainx.ai/blog/openai-habitat-python-rust-rewrite-two-engineers-2026) | C |

**实测（自报）：** 流量占比、CPU/内存效率比。**估算：** 无。**声称：** 2 名工程师、整个服务。**预测：** 无。

## 成本

- 没有 token 或工程工时数字。人力投入：2 名工程师，最多一个季度。

## 坑与对策

- 未公布。

## 我们的评估

**可信度。** 生产结果（95% 的流量跑在 Rust 上、效率大幅提升）有力地表明这次重写在生产中是可行的。但我们不知道代码库规模、测试策略、上线方式，也不知道出过什么事故。Python → Rust 的效率提升主要反映的是语言/运行时的变化，而不是 AI。

**利益冲突。** 很强：OpenAI 卖 Codex 和 GPT‑5.5，而且文中点名了它们。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- 说明了**单个边界清晰的服务**可以由一个很小的团队借助 agent 重写，并逐步切换（95% 的流量意味着采用了流量分割的上线方式）。这正是多服务系统里"一次一个服务"的那个单元。
- Java → 新版 Java 不要指望这种量级的效率提升；不要拿 6 倍/15 倍去做商业论证。
- 在引用其方法之前，应等待他们承诺的后续文章。

## 可用于

- **书：** 第 2 章（生产切换的证据，方法单薄）；第 11 章（流量分割切换到 95%）。
- **文章：** 《两名工程师、一个服务、没有方法：Habitat 告诉了我们什么，又没告诉什么》。
