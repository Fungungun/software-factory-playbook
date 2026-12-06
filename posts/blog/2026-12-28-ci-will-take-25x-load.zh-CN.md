---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-28
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
[English](2026-12-28-ci-will-take-25x-load.md) · **简体中文** <!-- lang-switch -->

# 你的 CI 将承受 25 倍负载。先规划控制平面

*证据等级：**B** = 一手公开来源；**C** = 二手转述；**D** = 我的推断或预测。工具细节 [as of 2026-12]。*

"我们的 CI 任务量在 6 个月里涨了 25 倍。"（"Our CI job volume increased 25x over 6 months."）

这是 Anthropic 在 2026 年写自家工程团队的一句话。本该让 CI 保持低成本的测试影响分析（test impact analysis）服务，在这样的负载下垮掉了。接连三次快速修补，分别撑了 **70 天、29 天、不到一天**。他们给所有人的建议是："假设你的架构在两个季度内要承受 25 倍负载"，以及"从一开始就把状态放到进程外面"（[Anthropic CI article](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；B）。

如果你在为一个大型遗留系统规划 AI 工厂，最先崩的就是这一块。不是模型，不是提示词，而是每一个 agent 变更都必须穿过的构建与测试基础设施。

## 每个把 agent 规模化的团队，都撞上了同一堵墙

| 组织 | 发生了什么 | 来源 |
|---|---|---|
| Anthropic | 6 个月内 CI 任务量涨了 **25 倍**；TIA 服务反复崩溃 | [Anthropic](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)（B） |
| Linear | 测试集在 2026 年几乎**翻了两番**；每周约 **2,000 个新测试**，大部分由 agent 编写 | [Linear](https://linear.app/now/ci-bottleneck-reworked)（B） |
| Shopify | "CI 几乎一夜之间就得扩容一个数量级。合并队列成了承重墙。构建缓存成了一个产品。"三四个 agent 工作流"就足以把一台笔记本跑满" | [Shopify Engineering](https://shopify.engineering/under-the-river)；[Shopify Remote Dev](https://shopify.engineering/remote-dev)（B） |
| GitHub（全平台） | Actions 达到**每秒 1,440 个任务**，是上一年的 3 倍多；到 2026 年 9 月，**超过 40%** 的 PR 以 agent 的草稿起步，3 月时还是 17% | [Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/)（B） |

在这个维度上，迁移工厂比一般的 agent 使用更糟。每个切片都需要一次构建、一次测试，修复后通常还要重跑。Bun 的移植 **11 天产生了 6,778 次提交**（[bun.com](https://bun.com/blog/bun-in-rust)；B）——一个项目每天大约 600 次提交。

## 管用的手段都是老的，它们的价值是新的

有效的解法没有一个是为 agent 发明的。它们原本是为大型单体仓库造的，如今成了承重结构。

| 手段 | 证据 | 等级 |
|---|---|---|
| 密封的、内容寻址的构建缓存 | 一项针对 383 个 Bazel 项目的研究发现，缓存带来的 CI 提速中位数为 **4.22 倍**（[arXiv 2405.00796](https://ar5iv.arxiv.org/html/2405.00796)） | B，未复核 |
| 预测性测试选择 | Meta 的方案把测试基础设施成本**砍掉一半**，同时仍能捕获 >95% 的单个失败和 >99.9% 的有问题变更（[arXiv 1810.05286](https://arxiv.org/abs/1810.05286)） | B |
| 推测式合并队列 | 在 SubmitQueue 之前，Uber iOS 主干"只有 **52%** 的时间是绿的"（[Uber EuroSys 2019](https://lethain.com/static/blog/2019/eurosys19uber.pdf)）；2025 年的后续工作把 CI 资源消耗降低了约 **53%**（[arXiv 2501.03440](https://arxiv.org/abs/2501.03440v1)） | B |
| 每个 agent 独立的远程环境 | 笔记本被跑满后，Shopify 搭建了按会话分配的远程 Mac 和 Linux 环境 | B |

供应商关于构建加速的说法（每年节省多少小时、测试时间缩短多少百分比）作为营销材料有用，但作为证据只有 D 级。在你自己的构建上测。

## JVM 特有的陷阱：跨 worktree 悄悄失效的缓存

并行 agent 通常各自有一个 git worktree。从隔离角度看这是对的（Bun 的 agent 曾用 `git stash` 和 `reset` 互相覆盖，直到 git 被限制）。但在 JVM 上，这有一个容易被忽视的代价。

Gradle 的本地构建缓存默认放在共享的 Gradle User Home 里，所以理论上各 worktree 可以共享。但是，没有声明路径敏感度的任务输入**默认是 ABSOLUTE**，会被"视为不可重定位"（[Gradle build cache concepts](https://docs.gradle.org/current/userguide/build_cache_concepts.html)；B）。实际效果是：一个看到 `/work/agent-07/src/...` 的自定义任务，不会复用从 `/work/agent-12/src/...` 构建出的产物。每个 agent 都从头构建。Maven 的 build-cache 扩展（Maven ≥ 3.9.0）提供本地和远程缓存，但它自己也说其失效机制只是"一种近似"（B）。

我没找到公开的、面向 Java/Gradle/Maven 的 **agent 感知构建代理（build broker）**，也没找到在并发 agent worktree 之间共享缓存的基准测试（主文献综述；"不存在"的陈述）。Rust 生态已经有早期工具：mbx，一个无守护进程、与路径无关的缓存；cargo-hauler，在多个 agent 会话之间协调构建（[jdx.dev](https://jdx.dev/posts/2026-09-05-introducing-mr-boxington?a=1)；[cargo-hauler README](https://cdn.jsdelivr.net/npm/cargo-hauler@0.14.1/README.md)；B，未复核）。据称 BuildBuddy 的远程执行器能合并正在进行中的相同动作（B，供应商，未复核）。对 Java 系统来说，这是一个空白。

## 控制平面长这样

```mermaid
flowchart TB
    subgraph Agents["N 个 agent worktree"]
        A1[agent 1] 
        A2[agent 2]
        A3[agent N]
    end
    A1 & A2 & A3 --> B["构建代理<br/>single-flight 去重，<br/>CPU/内存预算"]
    B <--> C[("内容寻址的<br/>动作 + 产物缓存，<br/>可重定位的键")]
    B --> T["按变更做<br/>预测性测试选择"]
    T --> Q["推测式合并队列"]
    Q --> N["每晚全量测试<br/>+ 留出判定基准"]
    N -. 发现漏网 .-> T
    B --> O["链路追踪采集：<br/>排队时间、缓存命中率、<br/>每个已验证变更的成本"]
```

*读图说明：规模上去之后，agent 永远不直接调用构建工具，而是通过一个代理，由它对相同工作去重并执行预算。测试选择压低每个变更的成本；每晚的全量运行抓住选择漏掉的东西，再反馈回去。*

这些组件在计算机科学里早就有了：内容寻址的输入存储、动作缓存、带 single-flight 去重和资源预算的代理、对共享资源做租约管理的注册表，以及链路追踪。我的建议（D）是：这些全部用现成工具，只自建那层薄薄的、agent 专属的部分（跨 worktree 的租约和预算）。

## Agent 专属的卫生习惯

Agent 用 CI 的方式和人不一样。C 编译器项目记录了几条小而便宜的修正（[Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler)；B）：

- **精简控制台输出**，把 `ERROR` 和原因放在同一行，免得 agent 读日志烧掉上下文。
- 提供确定性的 **1% 或 10% `--fast` 测试抽样**，对付 agent 的"时间盲"：每个小改动它都乐意等一套 40 分钟的测试跑完。
- **进程守护。** 曾有一个 agent 跑了 `pkill -9 bash`，把自己的循环也杀掉了。

## 容量估算示例（D，仅作演示）

假设你现在的 CI 平均利用率是 40%，发版时峰值 90%。25 倍负载意味着，即便缓存和测试选择带来 2.5 倍收益，你仍需要大约 10 倍的原始算力，而且你的*峰值*问题会变成*常态*问题。这里的数字是编的，只为展示算法，请换成你自己的。重点是：这个数量级的扩容，不是试点开工那周刷一下信用卡就能买到的。

[AUTHOR NOTE: 可选：用数量级的方式匿名化地说明，在某个大型系统上 CI 或编译时间曾是瓶颈。不给内部数字，不提系统名。]

## 周一就能做的事

1. **给 CI 建基线。** 记录过去 30 天的每日任务数、p50/p95 排队时间、缓存命中率和单任务成本。你需要这些数据来看到曲线拐弯。
2. **做一遍 25 倍的算术。** 把每日任务数乘以 25，看看什么会先崩：runner、产物存储、测试影响分析服务、合并队列。
3. **测试缓存可重定位性。** 在两个不同的 worktree 路径下构建同一个 commit。如果第二次构建大部分不是缓存命中，就找出路径敏感度为 ABSOLUTE 的任务并加上注解（`@PathSensitive(RELATIVE)`）。
4. **打开合并队列**，用于主迁移分支，并加上预测性或基于影响分析的测试选择，配合每晚一次全量运行。
5. **给 agent 一个快速模式。** 为 agent 运行加一个确定性抽样的测试目标和精简输出。
6. **把状态放到进程外。** 如果你要跑测试影响分析或构建代理服务，按 Anthropic 的建议，第一天就把它设计成无状态的。

下一篇：评审过载才是真正的约束，以及如何设定一个评审者真正消化得了的产出预算。
