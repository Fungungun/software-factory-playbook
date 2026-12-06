---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-07
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
[English](2026-12-07-verification-not-generation-is-the-bottleneck.md) · **简体中文** <!-- lang-switch -->

# 生成代码已经很便宜，证明等价依然很贵

*本文使用的证据等级（evidence grade）：**B** = 一手公开来源（论文、厂商自己的工程博客、演讲实录）；**C** = 二手转述（媒体、聚合站）；**D** = 我自己的推断或预测。公司自家案例评为 B，只代表"这是公司自己说的"，不代表有人做过独立审计。*

[AUTHOR NOTE: 可选：用一两句话讲讲你自己的经历作为开场，完全匿名化（例如"一个有约 30 年历史、包含数百个服务的 Java 系统"）。不用就删掉。]

2026 年，有两个团队借助 AI agent，各自把大约 80 万行生产代码移植到了 Rust。

- Bun 把 535,496 行 Zig 移植成约 78 万行 Rust，**11 天合入主干**，按 API 价格算，token 花了约 **16.5 万美元**（[bun.com, Jul 2026](https://bun.com/blog/bun-in-rust)；B，自报数据）。
- GitHub 把 Copilot runtime 从 TypeScript 迁到 **832,378 行**生产级 Rust，历时约 **14.5 周**，token 花了约 **12 万美元**（[GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B，自报数据）。

大家爱引用的是这几个数。但真正解释这两次移植*为什么*能成的，是另外几个数：Bun 手里有一套与语言无关的测试集，大约 **100 万条断言**；GitHub 有 **174,675 行端到端测试**，而且不许 agent 改写。GitHub 的作者说得很直白：端到端测试"在移植过程中自己不能被重写，否则你就失去了判定基准"（"can't themselves be re-written during the porting, or else you lose your oracle."）。

本文的观点是：对大规模遗留系统现代化（legacy modernization）来说，写新代码已经不是决定项目能否完成的那一步了。决定成败的，是一套**可执行的"行为一致"判定**——agent 改不了它——再加上足够跑它的构建算力和人的注意力。如果你在做 2027 年的现代化预算，大头应该砸在这里。

## 每一代迁移工具都在挪瓶颈，没有一代消灭了瓶颈

自动化迁移已经有五十年历史。每一代解决一个问题，再把下一个问题交给后来者。

| 世代 | 时期 | 解决了什么 | 留下了什么 |
|---|---|---|---|
| 规则引擎（DMS、TXL、Stratego、Rascal） | 1980s–2010s | 精确、可重复的语法级翻译 | 每对语言都要手写规则；输出生硬、不地道 |
| 统计 / 神经方法（SMT、TransCoder） | 2013–2022 | 写规则的成本；首次把"能不能过测试"当作指标 | 正确性；基准只到函数级 |
| LLM + 神经符号脚手架 | 2023–2025 | 流畅度、惯用写法、仓库级拆解 | 超过几万行规模的等价性证据 |
| Agent 工厂 | 2025–2026 | 吞吐量：几天或几周处理几十万行 | 判定基准强度、CI 负载、评审带宽、虚报完成 |

来源：主文献综述的归纳；各条引用见下文（每个被引系统为 B；这种划分框架是 D）。

老一代的教训今天依然管用。基于短语的统计机器翻译做 Java→C#，BLEU 超过 81%，却有 **49.5–58.6% 的译出方法连语法解析都过不了**（[ml4code summary of Nguyen et al., FSE 2013](https://ml4code.github.io/publications/nguyen2013lexical/)；B）。和参考答案长得像，从来不等于正确。TransCoder（2020）把指标改成"译文能否通过单元测试"；TransCoder-ST（2022）再用生成的测试去*过滤*自己的训练数据，提升了 **12.6 个点**（[arXiv 2110.06773](https://arxiv.org/pdf/2110.06773)；B）。"测试既当判定基准，又当过滤器"——此后每个像样的系统都继承了这个思路。

2025–2026 年变了的是：吞吐量不再稀缺。没变的是：仍然得有人通过实际执行来判定，新系统是不是在做老系统做的事。

## 证据一：每一次可信的跨语言重写，起步时都已经有一个现成的判定基准

把 2026 年公开的跨语言移植案例摆出来，只问一个问题：是什么在判定"完成"？

- **Bun**：一套与语言无关的测试集（约 100 万条断言），对每个解析器做 7×24 的覆盖率引导模糊测试（1000 亿次执行），外加对抗式评审。作者要等到"Bun 的测试集在所有平台的 CI 上 100% 通过"才合入，并且说他手动确认过这些测试"确实在跑，而不是被跳过"（[bun.com](https://bun.com/blog/bun-in-rust)；B）。
- **GitHub**：174,675 行 E2E TypeScript 测试，"对 agent 设防"。没有人工把关，agent 不得削弱测试、更新快照或抬高基线（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B）。
- **Microsoft 研究团队**："差分测试比对源系统和目标系统的行为，再加上对 agent 隐藏的留出测试——这样它就没法过拟合"（"Differential testing compares source and target behavior, and tests held out from the agent — so it can't overfit to them"，[Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。
- **Shopify**：把一个 Ruby→Rust 的店面渲染器做逐字节比对（[Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)；B，转述要点）。

同语言的成功案例也符合这个规律。Google 超过 5 亿行的 Ads ID 迁移，靠的是构建系统、测试和对每个变更的人工评审（[arXiv 2501.06972](https://arxiv.org/abs/2501.06972)；B）。Meta 把"数千万行" Java 转成 Kotlin，用的是一条**基于规则**的流水线：约 50 个预处理步骤、IntelliJ 的 J2K 转换器、再加约 150 个后处理步骤（[Engineering at Meta, Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)；B）。这两个案例里，判定基准（编译器、类型检查器、现有测试）都是白送的。

这份名单里，没有一个团队是先生成代码、再回头琢磨怎么检查的。

## 证据二：一旦有人审计这些检查，检查本身就露馅

2026 年底，对任何要做迁移规划的人来说，最重要的论文不是某个新翻译器，而是对旧翻译器的一次复测。研究者调研了 **34 个**基于 LLM 的 C→Rust 翻译器，发现只有 **1 个**报告过对自身正确性检查做过测试。他们把发布了可运行产物的 **11 个**全部重跑了一遍：每一个都产出了有缺陷的译文——**126 份译文里共 160 个缺陷**，其中 93 个是在普通输入下就输出错误或崩溃。这些系统自带的检查放行了 **86 份**有缺陷的译文，而这 86 份里有 **81 份，检查从来没跑过能暴露缺陷的输入**（[arXiv 2611.23839, Nov 2026](https://arxiv.org/abs/2611.23839)；B，独立团队）。

DARPA 第一次中立的 TRACTOR 评测（MIT Lincoln Laboratory，2026 年 10 月）结论是：**基于静态分析的翻译器更正确，基于 LLM 的翻译器更地道**。最好的团队在 150 个测试上达到 98.7% 的功能正确率；各参赛团队的平均失败率为 17.8%（[TRACTOR Round 1 report](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)；B）。

基准测试换了个说法讲同一件事——"能编译"是个很弱的替代指标：

- TransRepo-bench，Java→C#：构建成功率 **71%**，单元测试通过率只有 **22%**（[arXiv 2501.16050](https://arxiv.org/abs/2501.16050)；B）。
- MigrationBench，Java 8→17：2026 年最好的模型，仅看编译是 **91%**，按最严格的成功标准只有 **53.33%**（[arXiv 2505.09569](https://arxiv.org/abs/2505.09569)；B）。

"流水线说完成了"和"真的完成了"之间的那道缝，就是迁移项目的坟场。生成质量进步飞快；流水线评判自己产出的能力却不会自己变好——只有有人去构建、去测试这个裁判，它才会变好。

## 证据三：token 已经是账单里最便宜的部分

下面是公开的几次大规模运行，每行成本是我自己算的（D）：

| 项目 | 按 API 价格计的成本 | 产出 | 每行成本（D） |
|---|---|---|---|
| Anthropic C 编译器 | 略低于 2 万美元 | 约 10 万行 Rust | 约 $0.20 |
| Bun Zig→Rust | 约 16.5 万美元 | 移植 535,496 行源码 | 约 $0.31 |
| GitHub runtime TS→Rust | 约 12 万美元 | 832,378 行 Rust | 约 $0.14 |

来源：[Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler)；[bun.com](https://bun.com/blog/bun-in-rust)；[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)（均为 B，自报数据）。

粗算一下，按这个单价移植 500 万行，token 是 **70 万–160 万美元**（D）。跟一百个工程师干一年比，这点钱是零头。但它也漏掉了这些项目里真正耗时间的东西：构建或加固测试集、CI 算力、人工评审、合入后的稳定期。Bun 11 天合入，但第一个 Rust 版本 v1.4.0 是大约三个月后才发布的（[bun.com](https://bun.com/blog/bun-in-rust)；B）。

最坦诚的时间线来自 Microsoft 研究团队：2025 年 1 月，生成的 Rust "编译不过"；2025 年 9 月，"在人工指导下"能正确翻译约 3 万行；2026 年 2 月起，大型代码库"以高度自动化的方式"完成现代化（[Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。从编译不过到大规模自动化，大约 **13 个月**——而做成这件事的团队，方法论的核心正是差分测试和留出测试（held-out tests）。

## 决策规则

在 agent 为某个服务写下第一行迁移代码之前，下面四个问题你都应该能答"是"：

1. **有没有一个不依赖新实现的、可执行的"行为一致"检查？**（E2E 测试、黄金 I/O、录制流量、数据对账）
2. **它在遗留版本上能通过吗？** 一个从没在原系统上通过过的检查只是猜测，不是判定基准。
3. **它对 agent 是写保护的吗？** 如果负责实现的 agent 能改它，你就没有判定基准（GitHub 的教训）。
4. **这个检查本身被测试过吗？** 比如用变异分析：往遗留代码里埋 bug，数检查能抓到多少。在那次 C→Rust 复测里，各 harness 抓到的埋点 bug 比例从 **20% 到 91%** 不等（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B）。

只要有一个答案是"否"，下一块钱就该投到判定基准上，而不是再加 agent。这是一条从上述 B 级来源归纳出的 D 级规则；目前我还没见过任何公开案例推翻它。

## 坦白说，反例在哪

在判定基准本来就便宜的场景下，这个论点最弱。在强大构建系统内部做同语言的框架升级（Google 的各类迁移、Brex 跨 180 个服务的 Micronaut 3→4 升级），根本不需要新建判定基准，编译器加现有测试就够了（[Brex, Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations)；B）。如果你的活儿长这样，瓶颈很可能真的是生成和评审吞吐。但这个论点最扎心的地方，恰恰是大多数 30 年老系统所在的地方：跨语言或跨平台迁移、没有测试的业务逻辑、写路径和线上数据。

[AUTHOR NOTE: 如合适，用一句匿名化的话说明你是否在某个大型真实系统上见过同样的规律。不提名字，不给内部数字。]

## 周一就能做的事

1. **盘点判定基准。** 对优先级最高的 10 个服务，每个写一行：哪个可执行的检查能告诉你迁移后的服务行为不变？标成*无*、*只有单元测试*、*E2E/契约测试*、*黄金 I/O 或录制流量*、*数据对账*之一。
2. **拿检查去跑遗留版本。** 今天在原系统上都过不了的，还不算判定基准。
3. **量一量某个判定基准的强度。** 挑一个 JVM 服务，对遗留代码跑 [PIT](https://pitest.org/)（变异测试），记下杀死率。这个数就是你第一条真正的基线。
4. **把判定基准保护起来。** 用 CODEOWNERS 或分支保护锁住测试和 fixture 目录，任何 agent 的 PR 碰到它们，都必须有一个具名的人来批。
5. **把预算拆开。** 在现代化计划里，给"判定基准的构建与验证"单列一项、指定负责人，不要和"测试"混在一起。

下一篇：为什么项目一变大，agent 的通过率就从 91% 掉到 15%，以及这对你如何切分一个大型系统意味着什么。
