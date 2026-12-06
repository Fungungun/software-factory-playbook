---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2027-01-07
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
[English](2027-01-07-six-step-plan-30-year-java-estate.md) · **简体中文** <!-- lang-switch -->

# 用 AI 工厂现代化一个 30 年 Java 系统：六步计划

*证据等级：**B** = 一手公开来源；**C** = 二手转述；**D** = 我的推断或预测。这个计划本身是 D：它是从公开证据归纳出来的，不是实测结果。工具引用 [as of 2026-12]。*

先描绘一下这个系统：大约 30 岁，数百万行 Java，几百个服务以没人完整画清过的方式互相调用，底下是 Oracle 数据库。任务是：迁到容器、Kubernetes、云、PostgreSQL，部分服务或许还要换语言。

先说实话。**在这个规模上，还没有一次公开的、经过独立审计的 AI 迁移。** 最接近的几个公开案例，每个都只符合一部分画像：Nubank 拆分 600 万+ 行单体，是供应商报告的，没有缺陷数据（[Devin](https://devin.ai/customers/nubank)；作为说法评 B）；Brex 在同一语言内升级了 180 个 Micronaut 服务（[Brex](https://www.brex.com/journal/agent-automations-for-big-migrations)；B）；Uber 报告了 250 多次自动化迁移，覆盖 900 万行（[AI Engineer](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory)；B，演讲页）。我没有找到任何公开的、有实测数据的、由 agent 驱动的 Kubernetes 平台迁移案例，没有 AI 专门做 Oracle→PostgreSQL 的案例，也没有可比规模的 Java→Rust 重写。

所以这不是从某个做成了的人那里抄来的配方，而是公开证据所指向的顺序。顺序本身就是重点：它跟着关键路径走，而不是跟着最让人兴奋的部分走。

## 六步一览

| 步骤 | 做什么 | 退出标准（D） | 主要证据 |
|---|---|---|---|
| 1 | 先建判定基准，再生成任何东西 | 每个服务的判定基准在遗留版本上通过、写保护、有实测的变异分数 | Bun、GitHub、Microsoft、C→Rust 复测（B） |
| 2 | 按 10–25 倍负载规划 CI 和构建 | 跨 worktree 缓存命中；合并队列；经过验证的 25 倍负载方案 | Anthropic、Shopify、Gradle 文档（B） |
| 3 | 沿绞杀者边界、按验证器切分；先做同语言 | 每个切片都有自己的判定结论；第一波是同语言 | RepoMod-Bench、Google、Brex、DepWareTrans（B） |
| 4 | 单写者执行者、接口负责人、对抗式评审者、批量改动用确定性配方 | 没有 agent 评审自己的产出；批量模式交给 codemod | Bun、Cognition、Meta、Brex、Stripe（B） |
| 5 | 把 agent 产出限制在实测评审能力之内 | WIP 上限与评审吞吐挂钩；强制执行风险等级 | Google、Faros、Yegge（B） |
| 6 | 记录每个已验证变更的成本和每个文件的来源 | 第一天就有看板 | 主文献综述；许可证纠纷（B/C） |

```mermaid
flowchart LR
    S1["1. 判定基准"] --> S2["2. CI 控制平面"]
    S2 --> S3["3. 按验证器切分"]
    S3 --> S4["4. 执行者 + 评审者"]
    S4 --> S5["5. 产出预算"]
    S5 --> S6["6. 成本 + 来源台账"]
    S6 -. 反馈薄弱切片<br/>和成本异常值 .-> S1
    S5 -. 评审能力 .-> S4
```

*读图说明：第 1–3 步大体要在 agent 大批量产出迁移代码之前完成。第 4–6 步持续运行，它们的测量结果会反馈回来，指出判定基准哪里需要加强。*

## 第 1 步：先建判定基准，再生成任何东西

2026 年每一次可信的大型重写，起步时都有一个 agent 改不了的可执行判定基准（oracle）：Bun 约 100 万条断言的测试集，GitHub 174,675 行受保护的 E2E 测试，Microsoft 的差分测试和留出测试（[bun.com](https://bun.com/blog/bun-in-rust)；[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；[Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。一个 30 年的系统很少有这样的东西。要从正在运行的遗留系统里把它建出来：

- **特征测试（characterization test）**（Feathers 所说的黄金基准，golden master），在遗留版本上通过。
- **读路径的双跑（dual-run）harness**，参照 GitHub 的 Scientist（永远返回旧结果，记录不一致；GitHub 替换合并引擎时从 1% 的请求开始）或 Twitter 的 Diffy（把候选版本与两个已知正确的实例比对，以抵消非确定性噪声，并且"出于安全原因"默认跳过 POST/PUT/DELETE）（[GitHub, 2015](https://github.blog/2015-12-15-move-fast/)；[Diffy README](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)；B）。
- **写路径用基于副本的状态比对**，因为在生产环境里对写操作做影子流量是不安全的（D）。
- **Oracle→PostgreSQL 数据对账**：行数、哈希和格式归一化后的比对，可用 Google 的 Data Validation Tool、Ora2Pg 的校验（要求"校验期间两侧都没有数据变更"）或 AWS DMS 校验（B，未复核）。
- **对测试集本身做变异分析。** 在 C→Rust 复测里，各 harness 抓到的埋点 bug 比例从 20% 到 91% 不等（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B）。
- **一批 agent 从未见过的留出测试。**

注意公开证据里缺了什么：**没有找到任何公开的、量化的、把影子流量验证用于 LLM 驱动迁移的案例。** 这部分证据，你得自己产出。

## 第 2 步：按 10–25 倍负载规划构建与 CI 控制平面

Anthropic 的 CI 任务量六个月涨了 25 倍；Shopify 的 CI "几乎一夜之间就得扩容一个数量级"（[Anthropic](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；[Shopify Engineering](https://shopify.engineering/under-the-river)；B）。对 Java 系统来说，这意味着：在 agent worktree 之间共享的、可重定位的 Gradle 或 Maven 缓存（未声明路径敏感度的 Gradle 输入默认是 ABSOLUTE，换个路径就不命中）、配合每晚全量运行的预测性测试选择（Meta 靠它把测试基础设施成本砍掉一半）、推测式合并队列，以及每个 agent 独立的环境（[Gradle docs](https://docs.gradle.org/current/userguide/build_cache_concepts.html)；[arXiv 1810.05286](https://arxiv.org/abs/1810.05286)；B）。

## 第 3 步：沿绞杀者边界、按验证器切分；先做同语言

在 RepoMod-Bench 上，agent 通过率从 1 万行以下的 **91.3%** 跌到 5 万行以上的 **15.3%**（[arXiv 2602.22518](https://arxiv.org/abs/2602.22518)；B）。对一个 5.1 万行的工业级 Java→Kotlin 系统按依赖分批翻译，编译和测试成功率达到 100%，而逐文件翻译只有 38% 和 9%（[arXiv 2608.14128](https://arxiv.org/abs/2608.14128)；B，摘要）。所以：

- 用 Fowler 的**绞杀者模式（strangler fig）**做增量替换，并且按是否有**独立的通过/失败信号**来界定每个切片，而不仅仅是按模块边界。
- **先做同语言的平台迁移**：容器、Kubernetes 清单、框架升级、数据库访问层。最强的证据都在这里（Google 的同语言迁移；Brex 相对真实基线的 32 倍；据 [Cursor/Navan](https://cursor.com/blog/navan)，Navan 用大约一周把 Spring Boot 迁移做完，覆盖 8 个应用和 15 个库；B，供应商）。
- **只对判定基准够强的服务做跨语言重写。** 在 RepoTransBench 上，动态类型→静态类型的翻译得分低于 10%（[arXiv 2412.17744](https://arxiv.org/abs/2412.17744)；B），而且在这个规模上没有任何公开的 Java→Rust 先例。

## 第 4 步：单写者执行者、接口负责人、对抗式评审者、确定性配方

- **每个切片只有一个写者（single writer）**，在自己的 worktree 或容器里。Cognition：多 agent 系统"目前在写操作保持单线程时效果最好"（[Cognition](https://cognition.ai/blog/multi-agents-working)；B）。
- **切片之间的接口只有一个负责人**，可以是人，也可以是一个由人签字确认的架构 agent。
- **实现者与评审者分离。** Bun："实现者不评审，评审者不实现。"
- **批量模式用确定性配方。** Meta 把数千万行 Java 转成 Kotlin 用的是基于规则的方法；Brex 把"确定性脚本（处理可预测的语法变化）和 LLM 推理"结合起来（[Meta](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)；[Brex](https://www.brex.com/journal/agent-automations-for-big-migrations)；B）。对 Java 来说，批量部分显然该用 OpenRewrite 式的配方，长尾交给 LLM。
- **安全闸门。** Veracode 发现，LLM 生成的代码在 45% 的测试用例中引入了 OWASP Top 10 漏洞，其中 Java 风险最高，超过 70%（[Veracode, Jul 2025](https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/)；B，供应商）。

## 第 5 步：把 agent 产出限制在实测评审能力之内

Google 对变更生成做了限流，以免压垮评审者；Faros 遥测显示，2026 年 4 月评审耗时中位数上涨了 441.5%（[arXiv 2501.06972](https://arxiv.org/abs/2501.06972)；[Faros](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways)；B）。根据实测的评审吞吐设定 WIP 上限，并按风险等级分配人的注意力：契约、接口、数据和鉴权要两个人看；有判定基准覆盖的机械性改动，可以自动合并并抽样审计。

## 第 6 步：记录每个已验证变更的成本和每个文件的来源

每个*已验证*变更（通过了受保护的判定基准）的 token 成本，是告诉你工厂到底行不行的那个数。目前还没有关于它的公开基准；公开的参考点是 GitHub、C 编译器和 Bun 这几次运行，每行大约 $0.14–0.31（D，由 B 级来源计算）。来源也要记录：哪个文件由哪个源文件翻译而来、用的哪个模型、人写了多少。关于通过 LLM 重写来"洗"许可证，目前还没有任何法院判决，chardet 的重新授权纠纷是最主要的试金石案例（[Phoronix](https://phoronix.com/news/chardet-llm-rewrite-relicense)；C）。

## 什么会改变这个计划

如果 METR 的任务时长跨度继续每约 3.6 个月翻一番（[METR Q4 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)；B），第 3 步和第 4 步会变简单：切片更大，编排更少。第 1、2、5、6 步不会。它们编码的是关于你的系统和你的组织的事实，这些事实没有哪个模型拥有。

[AUTHOR NOTE: 可选：用一句匿名化的话说说，在大型系统上你见过团队最常跳过哪一步，后果是什么。只做泛化表述。]

## 周一就能做的事

1. **盘点判定基准**，覆盖你前 20 个服务：无 / 只有单元测试 / E2E 或契约测试 / 黄金 I/O / 双跑 / 数据对账。
2. **选一个试点切片**：要小（验证范围 <1 万行）、同语言、拥有你找到的最强判定基准。
3. **在任何 agent 开跑之前，给 CI 和评审建基线**（每日任务数、缓存命中率、每人每周评审的 PR 数）。
4. **写下完成的定义**：受保护的判定基准通过、留出测试通过、附上证据包、经过与风险等级相匹配的人工评审。
5. **启动台账**：从第一个 PR 开始，记录每个已验证变更的成本和每个文件的来源。

本系列到此结束。贯穿始终的那条线是：2027 年，一个现代化项目的优势，与其说来自它的 agent 能写多少代码，不如说来自它能多快证明结果是对的。
