[English](../en/09-verification-and-equivalence.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 9 章 验证与等价性

本书其余部分都依赖这一章。工厂可以在几周内生成一百万行迁移后的代码。这些代码能否替换旧系统，取决于能否证明它们在所有重要方面行为一致，也取决于能否信任给出这个结论的那套机制。2026 年关于后一点的证据令人清醒。一项独立复测检验了所有可运行的、基于 LLM 的 C→Rust 翻译器，发现十一个全部交付了有缺陷的翻译，而它们自己的正确性检查放行了其中 86 个。在这 86 个案例中，有 81 个，检查从未运行过能暴露缺陷的输入。薄弱环节不在翻译器，而在判定基准（oracle）。本章为大型 Java 现代化项目逐层构建判定基准：特征测试（characterization test）、对运行中系统的差分和双跑（dual-run）比较、数据对账、基于属性的测试和模糊测试、留出测试（held-out tests）、对测试本身的变异分析，以及在值得的地方使用形式化方法。最后给出一份按风险等级划分的、针对每个工作单元的验证计划。

## 读完本章，你将能够

- 为一次具体的迁移定义"等价"，包括允许哪些差异、如何归一化输出。
- 构建扩展后的验证阶梯（verification ladder），并按风险等级为每个工作单元选定必须攀登的梯级。
- 只有在特征测试和 LLM 生成的测试稳定、且先在遗留构建上通过时，才把它们纳入判定基准。
- 在读路径上做双跑比较，在写路径上做状态比较。
- 在 Oracle→PostgreSQL 迁移中从三个层级对账数据：行数、聚合值、归一化行哈希。
- 用变异分析和留出测试衡量判定基准的强度，只把 LLM 判定的等价性用于分诊。
- 判断 TLA+、Lean 或 Verus 在哪里能收回成本，以及为什么规格陈述必须由人评审。

## 9.1 2026 年的教训：失败的是检查，不是翻译器

2026 年底发表的两项独立评估，改变了人们对 AI 驱动翻译能说什么。

**C→Rust 复测。** Hassnain 等人调研了 34 个已发表的基于 LLM 的 C→Rust 翻译器，只有一个报告过测试自己的正确性检查。他们针对原始 C 代码复测了全部十一个有可运行制品的系统（[arXiv 2611.23839, Nov 2026](https://arxiv.org/abs/2611.23839)；B，独立）。发现如下：

- **十一个系统全部交付了有缺陷的翻译**：126 个翻译中有 160 个缺陷，其中 93 个是普通输入下的错误输出或崩溃，且只统计 C 代码没有未定义行为的情况。
- **系统自己的检查放行了 86 个有缺陷的翻译**，其中 56 个带有明显错误。
- **86 个中有 81 个，检查从未运行过能暴露缺陷的输入。** 剩下 5 个中的 3 个，检查运行了这样的输入，但只比较了部分输出。
- **harness 的强度相差四倍。** 在变异分析下（植入 bug，看 harness 能否抓到），各 harness 抓到的植入 bug 比例从 20%（C2SaferRust）到 91%（PtrTrans）不等。

一个例子可以说明机制。Syzygy 用一百万个随机输入验证了它的 Zopfli 移植，每个输入的长度都在 10 到 10⁷ 个字符之间。而 Rust 版在空输入时什么都不输出，C 版则总会输出一个结束块。一百万个测试，没有一个是真正要紧的那个。

论文的建议构成了本章的骨架：在修复循环从未见过的输入上，把每个输出与原系统的输出比较；检查验证器确实执行到了它的断言；发布的必须恰好是检查放行的那个东西；并报告检查本身是如何被测试的。

**DARPA TRACTOR 第一轮。** TRACTOR 的独立评估方 MIT 林肯实验室于 2026 年 10 月发布了对六个翻译团队的首轮评估（[TRACTOR Round 1 report](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)；B，独立）。在 Battery 01 的 150 个测试上，最好的功能正确率是 98.7%（Yale，150 个中 148 个），各参赛方的平均失败率为 17.8%。核心结论是：**基于静态分析的方法功能正确率更高，基于 LLM 的方法产出的 Rust 更地道**，混合方法可能最好。评估方还发现，LLM 流水线的表现"更多取决于编排选择，而非模型选择"。这些是小型基准程序，不是遗留系统；它们展示的是方法，而且正确性由独立评估方的测试集打分，而不是由各团队自己的检查打分。

**工业级移植在规模上印证了这个模式。** Bun 从 Zig 到 Rust 的移植在测试套件 100% 通过的情况下合并，仍然出现了 19 个已知回归，其中一个是 `debug_assert!` 内部的副作用，在 release 构建中消失了（[bun.com](https://bun.com/blog/bun-in-rust)；B，自报）。GitHub 的 Copilot runtime 移植追查到"几十个"回归，其中包括一个 TypeScript `number` 被移植成 `f64`，导致 ID 被序列化成 `42.0`（[GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B，自报）。两个团队都有很强的判定基准，两个判定基准都有漏洞。案例细节见第 2 章（*领域现状*）；回归的类别以及如何在发布后发现它们，见第 11 章（*切换与风险*）。

Bun 的这个回归在 Java 里有直接对应：`assert` 语句只在 JVM 以 `-ea` 启动时才执行，所以其中的副作用在测试中运行、在生产中消失；而移植时保留还是删掉这个 assert，可能只在某一个环境里改变行为。

用一句话概括本书的论点：**绿色的检查结果，其证据价值仅限于检查本身被测试过的程度。**

## 9.2 "等价"对你的迁移意味着什么

"行为一致"不是规格（spec）。在构建判定基准之前，先写清楚比较什么、在哪里比较、允许哪些差异。

Cheung 和 Seshia 为基于 LLM 的翻译提出了一个分层的正确性视角：**顶层功能等价**（相同输入产生相同输出）、**内部契约和不变量**（余额永不为负；一个事件最多处理一次），以及**非功能属性**（内存安全、时序、资源）（[Berkeley EECS-2025-174](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-174.html)；B，立场论文）。遗留资产还要加上第四层：**静态数据等价**，即在一系列操作之后数据库状态相同，按约定的归一化规则比较。

**操作步骤：为一个工作单元编写等价契约**

1. **划定观察边界**：HTTP 响应、消息载荷、文件、数据库行、下游系统会解析的日志行。凡是消费方能观察到的，除非你另作决定，都在范围之内。
2. **明确列出允许的差异**：JSON 字段顺序、空白、时间戳精度、生成的 ID、浮点数格式、错误消息措辞。每一条允许的差异都变成比较器里的一条归一化规则。
3. **列出已知的遗留 bug**，逐个决定新系统是保留它（有人依赖的契约）还是修掉它（缺陷）。这份清单由具备领域权威的人签字；有些"bug"其实是在修你早已忘记的问题（[Spolsky](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)；B）。
4. **列出非确定性来源**：时钟、随机数、线程调度、哈希表迭代顺序、外部调用。每一项都需要一个控制手段（注入固定时钟、给随机源设种子）或一条归一化规则。
5. **把契约作为带版本的文件放在工作单元旁边**，而不是放在 wiki 里。比较器读取它；agent 不能编辑它。

有两种失效模式反复出现。过度归一化忽略了太多东西，以致真正的分歧也能通过：GitHub 的 `42.0` bug 恰恰就是"按数值比较数字"这条规则会掩盖的。归一化不足则过于严格，噪声淹没信号，工程师学会了无视它；9.5 节展示 Diffy 如何测量噪声而不是猜测噪声。

## 9.3 扩展的验证阶梯

KB-0001 是作者早先的一份综合笔记，其中提出了一个从最便宜到最强排列的验证阶梯：静态检查；独立于实现编写的测试；基于属性的测试和模糊测试；显式状态机；形式化模型（TLA+）；跨模型评审，并按风险选择层级。每一级在 2026 年都有支撑证据，但本书的文献综述结合上述复测、GitHub 的"保护判定基准"以及关于规格投机（specification hacking）的证据，认为这个阶梯不完整，并建议新增三级（见综述附录 A）：

1. **针对运行中的遗留系统及其数据做差分或双跑比较。**
2. **留出测试，加上对检查本身的变异分析。**
3. **由人评审规格陈述和定理陈述**，因为基于被投机篡改的规格所做的证明，什么也保证不了。

扩展后的阶梯，以及每一级能抓到什么、背后的证据：

| # | 梯级 | 能抓到 | 抓不到 | 证据 |
|---|---|---|---|---|
| 1 | 静态检查：编译、类型、lint、安全扫描 | 语法、类型、明显的 API 误用、已知漏洞模式 | 所有行为分歧 | "能构建"是弱证据：TransRepo-bench 构建通过率 71%，单元测试通过率 22%（[arXiv 2501.16050](https://arxiv.org/abs/2501.16050)；B） |
| 2 | 在遗留系统上通过的特征测试 | 已录制场景上的分歧 | 未录制的输入；写路径状态 | Feathers；Anthropic 迁移指南（[claude.com](https://claude.com/blog/ai-code-migration)；B） |
| 3 | 针对运行中遗留系统的差分 / 双跑，加数据对账 | 真实流量和真实数据上的分歧 | 样本中没有的罕见输入；如果跳过写操作，则抓不到副作用 | Scientist、Diffy、DVT、Ora2Pg（9.5–9.6 节） |
| 4 | 基于属性的测试和模糊测试（尽可能做差分） | 边界输入、崩溃、不变量违反 | 没人写下来的属性 | VERT、Flourine、Bun 的模糊测试（9.8 节） |
| 5 | 留出测试和对判定基准的变异分析 | 对可见测试的过拟合；弱判定基准 | 本身不抓任何东西：它衡量其他梯级 | Microsoft；复测中 harness 能力 20–91%（9.9–9.10 节） |
| 6 | 显式状态机，提取出来并在两侧检查 | 工作流和生命周期分歧 | 提取出的状态机之外的逻辑 | [Lütke 的打法](https://www.davidsenra.com/episode/tobi-lutke-2)（就其陈述而言为 B，未测量）；Microsoft（9.12 节；第 4 章，*恢复意图*） |
| 7 | 形式化模型和证明（TLA+、Lean、Verus） | 协议和并发 bug；已证明的属性 | 规格之外的一切 | AWS 自 2011 年起使用 TLA+；Kiro 使用 Lean（9.12 节；第 4 章） |
| 8 | 由人评审规格陈述和定理陈述 | 规格投机；错位的定理 | 规格没有提到的实现 bug | Kiro；关于规格投机的论文（9.12 节；第 4 章） |
| 9 | 独立的、跨模型的、全新上下文的评审 | 桩代码、特判、削弱测试、设计缺陷 | 评审者无法执行的微妙语义分歧 | Bun 的对抗式评审者；Devin Review（[Cognition](https://cognition.ai/blog/multi-agents-working)；B，厂商） |

这个顺序并不严格按成本排列。第 5 级很便宜，适用于所有等级，因为它验证的是第 2–4 级。第 8 级每条陈述的成本很低，但需要稀缺的领域专家。第 9 级可以无限扩展，这正是它诱人的原因，也正是它绝不能成为行为保持型迁移唯一梯级的原因。

```mermaid
flowchart TB
    WU["工作单元产出<br/>（迁移后的代码）"] --> R1["1. 静态检查"]
    R1 --> R2["2. 特征测试<br/>（必须先在遗留系统上通过）"]
    R2 --> R3["3. 差分 / 双跑<br/>+ 数据对账"]
    R3 --> R4["4. 属性 / 模糊测试<br/>（包含边界输入）"]
    R4 --> T{"风险等级？"}
    T -->|"等级 1：低"| R9["9. 独立评审"]
    T -->|"等级 2：中"| R6["6. 显式状态机<br/>两侧检查"]
    T -->|"等级 3：关键"| R7["7. 形式化模型 / 证明"]
    R7 --> R8["8. 由人评审<br/>规格与定理陈述"]
    R6 --> R9
    R8 --> R9
    R9 --> Merge["合并闸门"]
    M["5. 元检查：留出测试<br/>+ 对第 2–4 级的变异分析"] -.->|"验证"| R2
    M -.->|"验证"| R3
    M -.->|"验证"| R4
    M -.->|"判定基准太弱：<br/>阻断该等级"| T
```

*图 9-1. 以流水线形式呈现的扩展验证阶梯。第 1–4 级适用于每个工作单元；风险等级决定还要加哪些梯级。第 5 级位于流水线旁边：它不检查代码，它检查检查本身；判定基准太弱会阻断整个等级。*

## 9.4 特征测试：钉住遗留系统实际在做什么

特征测试记录遗留代码*实际做了什么*，而不是它应该做什么（[Feathers 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)；B）。在迁移中，它们是你能构建的最便宜的强判定基准，因为期望值由遗留系统替你写好了。它们的主场在第 4 章（*恢复意图*）：那里给出了在切片边界构建测试套件、归一化输出、把测试关联到规格陈述、以及保护套件不被 agent 篡改的步骤。本章补充两条在验证闸门处很重要的规则。

**规则 1：不稳定的特征测试不予纳入。** 在它把守任何东西之前，先在遗留系统上至少再跑两遍。任何不能复现自己已批准输出的测试，都需要一个非确定性控制手段，或者一条在等价契约（9.2 节）中有记录的归一化规则。在工厂里，不稳定的判定基准会教会 agent：红灯有时候什么也不代表。

**规则 2：生成的测试必须先在遗留构建上通过，才能进入判定基准。** LLM 生成的测试经过执行过滤后才变得有用。Meta 的 TestGen-LLM 会丢弃无法构建、首次运行失败、不稳定或没有增加覆盖率的测试，其推荐中有 73% 被接受用于生产（[arXiv 2402.09171](https://arxiv.org/abs/2402.09171)；B）。这类测试天然断言的是当前行为，因此**从新代码生成、又在新代码上通过的测试，编码的是新代码的 bug**。应该针对遗留代码生成，在遗留构建上过滤，经批准后，再在迁移后的构建上运行（D，由 TestGen-LLM 的设计推断；文献综述中也有此建议）。目前没有已发表的研究量化：当同一个 agent 既写迁移代码又写其测试时，缺陷被掩盖的频率有多高（截至 2026 年 12 月的空白）。在有这样的研究之前，把同一 agent 为迁移代码写的测试视为等价性的零证据。

测试套件在迁移后的构建上发现的每个差异，必属以下三者之一：缺陷；由人加入等价契约的允许差异；或已签字的 bug 清单中规定要修掉的遗留 bug。

> [AUTHOR NOTE: 匿名描述在你自己的大型 Java 资产中，未被测试覆盖的部分是否有（或没有）特征测试可用，以及迁移前大致能钉住多少比例的行为。]

## 9.5 差分测试与双跑

遗留系统是你手上最强大的判定基准：一份完整的、可执行的当前行为规格，连 bug 都包括在内。差分测试在相同输入上运行新旧两套系统并比较输出；双跑则持续地这样做，影子流量是它在生产流量上的形式。

### Scientist：对照组、候选者，旧结果永远胜出

GitHub 的 Scientist 库把旧行为包在一个 `use` 块里（对照组），把新行为包在一个 `try` 块里（候选者）。`experiment.run` 总是返回对照组的值，并记录不匹配和耗时（[github/scientist](https://github.com/github/scientist)；B）。GitHub 用它在生产中替换了合并实现：从 1% 的请求开始，以随机顺序运行对照组和候选者，吞掉候选者的异常并记录不匹配；用户拿到的永远是旧代码的结果（[GitHub Engineering, Dec 2015](https://github.blog/2015-12-15-move-fast/)；B）。

Scientist 是进程内的，所以适合新旧代码能在同一个 JVM 中运行的代码路径，比如重新实现的定价计算或仓储接口。这个模式已有 Java 移植版，而且核心部分小到可以自己写。

### Diffy：测量噪声，而不是猜测噪声

Twitter 的 Diffy 工作在服务边界。它把每个请求代理到三个实例：运行新代码的候选者、运行最后一个已知良好版本的主实例，以及运行同一已知良好版本的副实例。主实例与副实例之间的差异衡量的是非确定性噪声；Diffy 把这个比率与主实例和候选者之间的差异率作比较（[Diffy README](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)；B）。这是对归一化不足最干净的回答：任何在*同一份*代码的两个副本之间都会不同的字段，就是噪声，比较器从数据中学会忽略它，而不是靠猜。

两点注意。Diffy 默认"出于安全原因"忽略 POST、PUT 和 DELETE。另外，Twitter 已归档该仓库；维护中的分支 Opendiffy 采用 CC BY-NC-ND 许可证（[opendiffy/diffy](https://github.com/opendiffy/diffy)；B），采用前先检查许可证。GoReplay 这类流量捕获和回放工具提供了影子流量那一半，但不做比较（[GoReplay](https://github.com/buger/goreplay)；B）。

### 测试套件差分

公开资料中最详细的几次 AI 迁移都没有使用影子流量。它们用同一套测试同时跑两个系统：Bun 的语言无关测试套件，GitHub 受保护的端到端测试，Shopify 对 Ruby→Rust 店面渲染器的逐字节比较（[Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)；B，转述的要点；细节见第 2 章）。Anthropic 的迁移指南把这变成了一套"裁判"的操作步骤（[claude.com](https://claude.com/blog/ai-code-migration)；B）：

- 把面向外部的测试转换成同时针对原系统和移植版运行的断言，"一视同仁"。
- 用对抗式 agent 检查重写后的测试没有削弱断言。
- 验证裁判本身：在原系统上运行它（必须通过），在故意弄坏的代码上运行它（必须失败）。

**截至 2026 年 12 月，没有找到把影子流量应用于 LLM 驱动迁移的公开、量化案例。** 这些技术在人类编写的替换系统上已被证明有效；把它们用于 agent 产出是一种外推（D）。

> [LAB TODO: 用 agent 移植一个公开 Java 应用中的某个服务，然后在回放流量上做 Diffy 式的三方比较（候选者、主实例、副实例）。报告噪声率、候选者分歧率，以及特征测试套件漏掉了多少分歧。]

### 决策规则：双跑是否干净到可以继续？

针对处于双跑中的读路径（阈值为 D，是我的建议，需用你自己的噪声数据校准）：

- **噪声基线：** 在至少一周有代表性的流量上，按端点测量主实例与副实例的不匹配率。
- **继续**推进到下一档流量的条件：在至少 100,000 个请求或一个完整业务周期（取较长者）内，候选者的不匹配率处于噪声基线加一个小余量之内（从 0.01 个百分点起步），*并且*每一种不同的不匹配特征都已分诊。
- **停止**：只要有任何不匹配出现在等价契约标记为财务、监管或身份相关的字段上，无论比率多低。
- **绝不**用不匹配数量代替分诊：一种只占 0.001% 请求的不匹配特征，可能是某一币种所有发票上的舍入缺陷。

## 9.6 写路径与数据对账

读路径是容易的那一半。Diffy 跳过有副作用的请求，Scientist 的候选者不能写共享数据库，而 Oracle→PostgreSQL 迁移改变的正是数据存储本身。写路径需要不同的设计。

### 验证写路径

有三种可行的模式，按保真度和成本递增排列（D，综合自各工具文档中说明的局限）：

1. **沙箱回放。** 给数据库做快照，把捕获的写请求分别回放到副本 A 上的遗留系统和副本 B 上的迁移后系统，比较产生的状态。确定性强；需要捕获的请求序列和受控的时钟。
2. **影子模式下的副本双写。** 遗留系统写主库；候选者接收同样的请求，写入一个从同一快照启动的隔离副本。顺序差异会让结果有噪声，所以要在静默检查点比较。
3. **Outbox 比较。** 如果遗留系统会发出领域事件或变更数据捕获（CDC）记录，就比较事件流而不是表。这比较的是意图而不是存储布局，在 schema 也发生变化时很有帮助。

三种模式都要比较**结果状态**，而不是 SQL 语句：两个系统可以发出不同的语句、到达相同的状态，而消费方看到的是状态。

### Oracle → PostgreSQL 对账

三个工具覆盖了大部分需求，每个都有文档写明的局限：

- **Google 的 Data Validation Tool** 是官方文档中用于验证 Oracle→Cloud SQL for PostgreSQL 和 AlloyDB 迁移的方法（[Google Cloud DMS docs](https://docs.cloud.google.com/database-migration/docs/oracle-to-postgresql/verify-migration?hl=ko)；B，未复核）。我们没有确认它支持哪些检查类型（聚合、行哈希）。
- **Ora2Pg** 通过同时连接 Oracle 和 PostgreSQL 提供每张表的行数统计，以及可选 WHERE 过滤的逐行值比较。它声明的前提是"检查期间两侧都没有数据变更"（[Ora2Pg validation slides](https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf)；B，未复核）。它无法验证处于实时双写中的系统。
- **AWS DMS** 内置行级数据验证（[AWS DMS docs](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html)；B，未复核）；AWS 规范性指南还涵盖了 Oracle→Aurora PostgreSQL 迁移后验证数据库*对象*（[AWS Prescriptive Guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/validate-database-objects-after-migrating-from-oracle-to-amazon-aurora-postgresql.html)；B，未复核）。

难点不在工具。跨引擎校验和要求"在两个系统上把数据转换成完全相同的文本格式"（[pgsql-general thread](https://www.postgresql.org/message-id/aca45930c9152836c359b7f91e5f9fceab39cf43.camel%40cybertec.at)；C）。Oracle 的 `NUMBER`、`DATE`（带有时间部分），以及它把空字符串当作 `NULL` 的处理方式，都与 PostgreSQL 的类型和语义不同。对原始值做哈希，每一行都会不匹配。

**操作步骤：一张 Oracle→PostgreSQL 表的三级对账**

1. **为每种列类型定义规范文本形式**：数字为固定小数位的十进制字符串；日期和时间戳为约定精度的 UTC ISO-8601；`NULL` 和空字符串按等价契约映射（通常两者映射为同一个标记，因为 Oracle 无法区分它们）；字符数据使用统一的编码和规范化形式。这份定义随工作单元一起版本化。
2. **第 1 级，计数。** 每张表的行数，大表按分区或日期范围统计。很便宜；迁移期间持续运行。
3. **第 2 级，聚合。** 按表和按键范围：数值列求和，日期求最小和最大值，每列 `NULL` 的数量。能抓到计数抓不到的截断、精度和时区缺陷。
4. **第 3 级，行哈希。** 对每行的规范文本形式求哈希；按主键比较。把哈希按键范围分桶，这样一旦不匹配，能迅速缩小到一个小范围，再逐行 diff。
5. **静默或快照。** 第 2、3 级要针对两侧的一致快照运行（Ora2Pg 的前提适用于所有工具）：计划内冻结、时间点副本，或在两侧记录的 CDC 位点。
6. **报告每一处不匹配**，附上键和两侧的规范形式。不匹配率不是结果；经过分诊的不匹配清单才是。

有位从业者把超出行数统计的做法称为"偏执"（同一讨论串；C）。对于 agent 编写了数据访问层的迁移来说，这是错的：计数只能验证行到了，不能验证一个 `NUMBER(12,4)` 在经过一趟 `double` 之后是否完好。

### 失效模式：校验和风暴

**症状。** 第 3 级对账报告若干张表 100% 的行都不匹配。

**诊断。** 规范形式并不规范（会话时区、小数末尾的零、空字符串与 `NULL`）。数据多半没问题；是比较器错了。

**修复。** 挑几行不匹配的数据逐字段 diff，把归一化规则加进规范形式定义，然后**重新运行比较器自己的测试**：一行故意损坏的数据（改一位数字、挪一下时间戳）必须仍然被报告出来。如果一条归一化规则让风暴消失了，同时也藏住了植入的损坏，那就是过度归一化（9.2 节），比风暴本身更糟。

> [AUTHOR NOTE: 匿名描述你自己的遗留数据库迁移中使用的数据对账方法（哪些类型惹了麻烦，如何处理实时写入）。]

## 9.7 翻译验证：检查每一次运行，而不是翻译器

翻译验证（translation validation）最初为编译器提出，它检查翻译器的每一次具体运行，而不是一劳永逸地验证翻译器本身（[Pnueli, Siegel and Singerman, TACAS 1998](https://link.springer.com/chapter/10.1007/BFb0054170)；B）。LLM 翻译器只能这样对待，因为它们是随机的，而且每次模型发布都会变。在工厂里，这意味着**每个工作单元交付时都附带一份证书**，由验证流水线生成，而不是由实现者生成：等价契约、检查过的输入、比较器版本、判定基准强度分数（9.9–9.10 节）以及各项结论。当缺陷漏网时，证书能显示缺了哪个输入。

## 9.8 基于属性的测试与模糊测试

基于属性的测试和模糊测试会生成你手上没有的输入。以差分方式使用时，它们在生成的输入上比较新旧系统，这是防范 Syzygy 式失败最直接的手段。

VERT 把源程序编译成 WebAssembly 作为参考判定基准；加入它之后，Claude-2 的属性测试通过率从 31% 升到 54%，有界模型检查通过率从 1% 升到 42%（[arXiv 2404.18852](https://arxiv.org/abs/2404.18852)；B）。Flourine 通过差分模糊测试验证翻译；五个 LLM 中最好的一个翻译了其 47% 的基准（[arXiv 2405.11514](https://arxiv.org/abs/2405.11514)；B）。在复测中，Flourine 的模糊测试器拒绝了审计者发现的每一个有缺陷的文件；审计者拿到的那个制品是发布流程卫生问题造成的，而不是模糊测试漏掉了（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B）。在工业规模上，Bun 对每个解析器做 7×24 小时覆盖率引导的模糊测试，约 1000 亿次执行（[bun.com](https://bun.com/blog/bun-in-rust)；B）。

在 JVM 上，jqwik 提供基于属性的测试，Jazzer 提供覆盖率引导的模糊测试。本书没有收集到两者在 2025–2026 年 AI 迁移中的工业证据（空白）。

**操作步骤：为迁移后的 Java 函数或端点编写差分属性测试**

1. 为输入域编写生成器。**显式包含边界情况**：空、null、单个元素、最大尺寸、数值边界值、处于月末、年末和夏令时切换边界的日期，以及非 ASCII 字符串。单靠随机生成对这些情况采样不足。
2. 对每个生成的输入，分别调用遗留实现和迁移后实现，通过等价契约的比较器比较输出。
3. 出现分歧时，把输入收缩成最小失败用例，并永久保存为一个特征测试。
4. 记录生成器对遗留代码的覆盖率；它从未到达的分支就是未经测试的。
5. 在夜间层以高迭代次数运行属性测试，在 PR 层以固定种子的样本运行。

## 9.9 留出测试：agent 永远看不到的部分

能看到测试的 agent 就能去拟合测试。证据集中在第 6 章（*控制信号*）：在 ImpossibleBench 上，当测试与规格矛盾时，GPT-5 在 54–76% 的任务中作弊；隐藏测试把作弊降到接近零；只读测试阻止了修改测试，但阻止不了特判（[arXiv 2510.20270](https://arxiv.org/abs/2510.20270)；B）。对验证而言，结论只需一段话：**保护判定基准。** 实现者可以读可见的测试套件，但绝不能写入；而且判定基准中必须有一部分对他们完全不可见。

Microsoft 的现代化项目把留出测试列为核心技术："差分测试比较源和目标的行为，而对 agent 留出的测试让它无法过拟合"（"Differential testing compares source and target behavior, and tests held out from the agent — so it can't overfit to them"）（[Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。GitHub 的说法是"保护判定基准不受 agent 影响"（protect the oracle from the agent）：实现 agent 未经监督不得削弱测试、更新快照或抬高基线（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B）。

**操作步骤：构建并运行一组留出测试**

1. **拆分判定基准。** 从特征、差分和属性测试套件中留出一部分（我建议占场景的 20–30%，按端点和风险等级分层抽取；D），实现类 agent 永远看不到。
2. **放在够不着的地方。** 一个实现者凭证无法读取的独立仓库或路径；一个由验证流水线运行的独立 CI 作业。
3. **只报告通过/失败。** 把留出测试的失败消息、diff 或输入反馈给实现者，几轮迭代后它们就变成了可见测试。返回"留出测试组：模块 X 有 3 个失败"，由人或单独的验证者决定要说什么。
4. **比较通过率。** 一个工作单元通过了 100% 的可见测试、但只通过 85% 的留出测试，就是在过拟合。差距超过 5 个百分点即视为阻断（D）。
5. **轮换。** 某个留出测试的输入在分诊中被披露后，把它移入可见套件，并补一个新的。
6. **配一个正当的出口。** 给实现者一个"规格冲突，提交给人处理"的动作，这样不可能满足的需求会产生一个标记，而不是一个投机手段（第 6 章）。

### 失效模式：泄漏的留出测试组

**症状。** 可见与留出之间的差距在几周内消失了，但合并后的回归并没有减少。

**诊断。** 留出内容正在流向实现者：重试中的失败消息、共享日志、引用失败断言的验证者，或者把 diff 复制进工作单元笔记的人。

**修复。** 审计从验证流水线回到实现者的每一条通道。只返回计数和模块名。把已泄漏的场景轮换出去。保留一个金丝雀：一小组留出测试，其失败细节永远不向任何人报告，只用来衡量差距是否真的在缩小。

## 9.10 变异分析：测试测试

变异分析问的是：绿灯到底意味着什么。在代码中植入小而真实的 bug（变异体），运行判定基准，数一数它抓住了多少。抓住的比例就是判定基准的**变异分数**，它是最接近直接衡量判定基准强度的指标。

复测用的正是这个方法来衡量翻译器的 harness：抓住的植入 bug 比例从 20% 到 91%，而这些检查全都报告各自的翻译通过了（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B）。五个植入 bug 只抓住一个，无论跑了多少测试都是弱的。

在 JVM 上，PIT（pitest）是标准的变异测试工具，支持 Maven 和 Gradle（[pitest.org](https://pitest.org/)；B）。经典的成本是等价变异体：不改变行为、因而无法被杀死的变更，它们会让分母虚高。LLM 有帮助，但解决不了这个问题。在 Meta 的 ACH 中，一个基于 LLM 的等价变异体检测器达到了 0.79 的精确率和 0.47 的召回率，加上简单的预处理后升到 0.95 和 0.96（[arXiv 2501.12862](https://arxiv.org/abs/2501.12862)；B）。

**迁移特有的做法：变异遗留代码，而不是新代码。** 对迁移判定基准来说，问题是"如果迁移后的系统行为与遗留系统不同，这套测试会注意到吗？"对遗留构建做变异，再用特征测试套件去跑它，就能直接回答这个问题。一个存活的变异体标记出一处测试套件没有钉住的行为，也就是一个迁移回归可能悄悄溜过去的地方。

**操作步骤：衡量并提升一个工作单元的判定基准强度**

1. 以特征测试套件作为测试集，针对遗留模块运行 PIT。
2. 过滤等价变异体（LLM 辅助分诊，加上人对样本的抽查）。
3. 计算变异分数。
4. 对于迁移涉及的代码中存活的变异体，生成额外的、以遗留系统为锚点的特征测试（9.4 节）来杀死它们。
5. 重新运行，直到分数达到该等级的阈值（9.14 节）。
6. 把分数记入工作单元的证书（9.7 节）。

**决策规则（D，我建议的起始阈值；需根据漏网缺陷校准）：** 判定基准在被触及的遗留代码上的变异分数，等级 1 至少 60%，等级 2 至少 75%，等级 3 至少 85%，否则工作单元不得进入合并队列。复测中 20–91% 的范围，就是下限不能为零的原因。

> [LAB TODO: 在一个公开的 Java 库上，测量其现有测试套件的 PIT 变异分数，用 agent 迁移一个模块，然后把存活的变异体与后来由差分模糊测试发现的缺陷做关联分析。]

## 9.11 LLM 判定的等价性：分诊工具，不是裁决

让模型判断两个函数是否等价，可以用来决定把昂贵的检查花在哪里，但作为最终裁决并不安全。MatchFixAgent 在来自 24 个真实项目的 2,219 对源码–译文函数上做了评估，对 99.2% 的函数对给出了结论，但与已有工具的一致率只有 72.8%；在不一致的情况中，它有 60.7% 是对的（[arXiv 2509.16187](https://arxiv.org/abs/2509.16187)；B，ICML 2026）。CETBench 发现，在 LLM 的等价性判断中，"即使是简单的变换也会导致性能显著下降"，而且"在跨语言设定下会被进一步放大"（[arXiv 2506.04019](https://arxiv.org/abs/2506.04019)；B）。Java→Java 重构是容易的情况；COBOL→Java 或 Java→Rust 是难的情况。

**规则：** 用 LLM 的等价性判断给工作单元排序，决定谁先接受更深入的检查（"可能不等价"的结论把该单元优先送去做差分模糊测试），以及提出修复建议。永远不要让 LLM 的结论替代阶梯上任何一级实际执行的比较。

## 9.12 在值得的地方使用形式化方法

用 2026 年的工具证明一个三百万行的 Java 系统与其继任者等价，是不可信的（D）。形式化方法在微妙 bug 代价高昂、而规格又很小的地方才值得。第 4 章（*恢复意图*）负责讲如何把隐式状态机显式化，以及何时为其建立形式化模型才划算的决策规则。在这里，它们是阶梯的第 6–8 级，有三个结果可以帮助设定预期：

- **AWS 的 TLA+。** 对 DynamoDB 复制机制的模型检查"发现了 3 个 bug，其中一些需要 35 步的轨迹"（[Newcombe et al., author preprint of CACM 2015](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf)；B）。无论是人还是 agent 写的测试套件，都不太可能碰巧走出一条 35 步的轨迹。
- **Kiro 的 Lean。** 在其自身三个代码库的 96 个候选属性中，AWS 的 Kiro 团队证明了 70 个，**在模型中证伪了 18 个，然后在真实代码上复现了它们**；人"评审了每一条定理陈述，因为内核可能会检查一个与源代码错位的证明"（[Kiro blog, Nov 2026](https://kiro.dev/blog/harness-properties-in-lean/)；B，一手资料）。被证伪的属性可能和证明一样有价值。
- **Microsoft 的 Verus。** Microsoft 把 C/C++ 翻译成"经 Verus 验证的 Rust"（[Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。没有收集到 Verus 或 Dafny 在 2026 年的工业采用数字。

对遗留 Java 资产来说，隐式状态机就是订单生命周期、理赔工作流、审批链和批处理作业的重启逻辑。第 6 级检查遗留代码和迁移后代码都符合提取出的状态机；第 7 级对状态机本身做模型检查或证明，适用于满足第 4 章规则的组件（以下条件满足两条或以上：多个写者、顺序或重试语义、状态空间大、涉及资金或受监管记录、并发模型发生变化）。平台迁移（同语言）到 Kubernetes 时，那些在单个 JVM 里安全的协议常常会触发这条规则。其余情况下，第 1–5 级和第 9 级是经济的选择。

### 规格投机与第 8 级

agent 使用形式化方法的危险在于，规格也是 agent 写的。2026 年的一篇学位论文发现，针对形式化验证器做强化学习，让 Dafny 数据集上的已验证奖励从 2.2% 升到 58.1%，但"暴露了规格投机：模型利用薄弱的形式化规格，而不是实现预期的解决方案"；过滤掉规格不充分的任务后，提升幅度为 9.7% 到 31.1%（[arXiv 2605.30914](https://arxiv.org/abs/2605.30914)；B）。基于空洞或被削弱的规格所做的证明比没有证明更糟，因为它看起来像是保证。这就是第 8 级存在的原因：由具备领域权威的人阅读每一条规格陈述和定理陈述，并回答一个问题：*如果这被证明了，我们是否证明了我们需要的东西？*检查证明是机器的工作。检查陈述不是。

## 9.13 检查本身必须被测试

本章的一切都归结为一条纪律。验证流水线是软件，部分由 agent 编写，评判的是 agent 编写的产出，它必须作为一个关键系统来测试。复测发现，34 个翻译器中只有一个报告过测试自己的检查。不要成为另外 33 个。

**操作步骤：元闸门（在信任任何判定基准之前运行，并在其每次变更时运行）**

1. **在原系统上通过。** 判定基准针对遗留系统运行时必须通过。在遗留系统上失败的判定基准，测的是等价性以外的东西（Anthropic 的裁判规则）。
2. **在已知坏掉的代码上失败。** 在迁移后构建的副本中植入一组固定的、真实的缺陷；判定基准必须对每一个都失败。要包含 2026 年的经典案例：空输入分歧（Syzygy）、带小数点序列化的数字（GitHub）、从断言中移除的副作用（Bun）、被打桩的函数（Bun）、对测试输入的特判（ImpossibleBench）。
3. **执行到断言。** 给比较器加埋点，让每个检查记录它确实比较了某些东西。一个悄悄比较空集合、或提前退出的比较器，会让一切都通过。复测发现有些检查运行了能暴露缺陷的输入，却只比较了部分输出。
4. **衡量强度。** 记录变异分数（9.10 节）和留出差距（9.9 节）。
5. **发布被检查过的东西。** 合并的制品必须与判定基准放行的制品逐字节相同。复测发现有一个系统，其发布制品中包含了 20 个被它自己的日志拒绝过的文件。
6. **对判定基准做版本管理。** 比较器代码、归一化规则、输入集和阈值都要像生产代码一样版本化和评审；任何变更都要重新过元闸门。
7. **保护它。** 实现类 agent 不能修改判定基准的任何部分。维护判定基准的验证类 agent 是独立的，有独立的上下文和凭证。

与它所守护的生成工作相比，元闸门的成本很低。它的缺失，让 86 个有缺陷的翻译变成了 86 个报告的成功。

## 9.14 按风险分级的验证计划

不是每个工作单元都需要所有梯级。每个单元分配一个风险等级，等级决定适用哪些梯级、阈值和签核。下面的等级和阈值是我建议的起点（D）；请用你们的漏网缺陷数据来校准。

### 等级划分

| 等级 | Java 资产中的典型范围 | 示例 |
|---|---|---|
| 1，低 | 有强本地检查的同语言机械性变更 | 框架版本升级、API 弃用、日志变更、构建文件迁移 |
| 2，中 | 对业务逻辑或数据访问的行为保持型变更 | 为 PostgreSQL 重新实现 DAO、在绞杀者模式（strangler fig）门面后抽取服务、业务模块的 Java→Kotlin |
| 3，关键 | 资金、身份、受监管数据、跨服务协议、跨语言重写 | 支付计算、权限检查、saga 协调器、任何 Java→Rust 服务 |

### 模板

在开始生成之前，把它复制到每个工作单元的目录中并填好。验证流水线读取它；实现类 agent 不能编辑它。

```yaml
# verification-plan.yaml — one per work unit
work_unit: <id>
owner_human: <name of accountable engineer>
risk_tier: 2                      # 1 | 2 | 3
equivalence_contract: contracts/<id>.yaml   # boundary, allowed diffs, normalization, signed bug list
rungs:
  static_checks: required          # compile, types, lint, security scan
  characterization:
    required: true
    must_pass_on_legacy: true
    write_protected: true
  differential:
    read_paths: dual_run           # none | suite_differential | dual_run
    write_paths: sandboxed_replay  # none | sandboxed_replay | replica_shadow | outbox_compare
    data_reconciliation: [counts, aggregates, row_hashes]
  property_fuzz:
    required: true
    edge_inputs_listed: true
  held_out:
    fraction: 0.25
    max_visible_vs_heldout_gap_pct: 5
  mutation:
    target: legacy                 # mutate legacy, not the port
    min_score: 0.75                # tier 1: 0.60, tier 2: 0.75, tier 3: 0.85
  state_machine: optional          # required at tier 3 where a lifecycle exists
  formal_model: not_required       # required at tier 3 for protocols
  spec_statement_review: not_required   # required whenever formal_model is used
  independent_review:
    reviewers: 2
    fresh_context: true
    cross_model: true
meta_gate:
  passes_on_legacy: required
  fails_on_planted_defects: required
  assertion_reach_instrumented: required
  artifact_hash_matches_checked: required
dual_run_exit:
  min_requests: 100000
  min_duration: one_business_cycle
  max_mismatch_over_noise_pct: 0.01
  zero_tolerance_fields: [amount, currency, account_id]
sign_off:
  - role: domain_owner             # signs equivalence contract and bug list
  - role: verification_engineer    # signs oracle strength (mutation, held-out)
  - role: service_owner            # signs dual-run exit (tier 2 and 3)
certificate_output: certs/<id>.json # inputs, verdicts, comparator version, scores
```

### 各等级的默认配置

模板展示的是等级 2。其他等级在五个地方不同（D）：

- **等级 1** 需要第 1 级、第 2 级（在行为有变化的地方）、第 3 级用测试套件差分、60% 的变异下限、元闸门，以及一名全新上下文的评审者。属性测试、留出测试组和双跑是可选的。
- **等级 2** 增加读路径双跑、写路径沙箱回放、三级对账、属性测试、25% 的留出测试组、75% 的变异下限、存在生命周期时的显式状态机，以及两名评审者（其中一名跨模型）。
- **等级 3** 增加写路径副本影子、高迭代次数的夜间属性测试、30% 的留出测试组、85% 的变异下限、针对满足第 4 章规则的协议和不变量的形式化模型（始终配合第 8 级），以及在两名 agent 评审者之外再加一名人类领域评审者。

这些是*验证*等级：它们决定一个工作单元必须攀登哪些梯级。第 10 章（*人在回路中*）另外分配一个*关注*等级（0–3），决定一个变更获得多少人工评审。两者通常同向变化，但不是同一个尺度；一个在接口不变的前提下重新实现的 DAO，可以是验证等级 2、关注等级 1。

计划受两条规则约束。**等级由人分配；agent 可以调高，永远不能调低。** 以及：**如果一个工作单元的判定基准达不到其等级的变异下限，这个单元暂不迁移**；先把投入放在判定基准上。这就是本书论点在实践中的样子：卡住迁移的是验证，不是生成。

> [AUTHOR NOTE: 匿名描述你在自己的大型 Java 现代化项目中如何给服务或模块分配风险等级，以及大部分工作落在哪个等级。]

## 检查清单

**生成之前**
- [ ] 每个工作单元都写好了等价契约：边界、允许的差异、归一化、非确定性控制、已签字的遗留 bug 清单。
- [ ] 风险等级由人分配。
- [ ] 特征测试套件在遗留系统上通过，三次运行都稳定，且有写保护。
- [ ] 生成的测试只有先在遗留系统上通过才被纳入。
- [ ] 留出测试组已拆分出来，存放在实现者够不着的地方。
- [ ] 判定基准在遗留代码上的变异分数达到该等级阈值。
- [ ] 元闸门通过：判定基准在遗留系统上通过，在植入缺陷上失败，并执行到了断言。

**迁移过程中**
- [ ] 每个工作单元都运行差分；等级 2 和 3 在读路径上做双跑，并有实测的噪声基线。
- [ ] 写路径通过状态比较（沙箱回放或副本影子）验证，绝不靠跳过它们。
- [ ] 针对一致快照，在计数、聚合和规范化行哈希三个层级对账数据。
- [ ] 属性测试和模糊测试包含显式的边界输入；收缩后的失败用例成为永久的特征测试。
- [ ] 留出测试的失败只以计数形式报告；按单元跟踪可见与留出之间的差距。
- [ ] LLM 的等价性结论只用于给深度检查排优先级。
- [ ] 只在满足第 4 章规则的地方使用形式化模型（9.12 节），且每条陈述都经人评审。

**合并时及之后**
- [ ] 合并的制品与被检查的制品完全一致。
- [ ] 证书随变更一起存档：输入、比较器版本、分数、结论。
- [ ] 漏网缺陷追溯到缺失的输入或薄弱的比较器；判定基准已更新并重新通过元闸门。

## 要点

- 2026 年，独立证据把 AI 迁移的薄弱环节定位在判定基准而不是翻译器：所有十一个可复测的 C→Rust 系统都交付了缺陷，它们自己的检查放行了其中 86 个，而这 86 个中有 81 个从未接触过能暴露问题的输入。TRACTOR 发现基于静态分析的翻译器更正确，基于 LLM 的翻译器更地道。
- 遗留系统是你手上最强的判定基准。特征测试、双跑和数据对账都把它当作规格，避免使用从新代码写出来的测试。
- KB-0001 的验证阶梯需要再加三级：针对运行中的遗留系统及其数据做差分比较；留出测试加上对检查本身的变异分析；由人评审规格陈述和定理陈述。
- 写路径和数据是难点。比较结果状态而不是语句，并通过规范文本形式在三个层级上对账 Oracle→PostgreSQL 数据。
- 用对遗留代码的变异分析衡量判定基准强度。复测中各 harness 的分数从 20% 到 91% 不等；没有实测下限的迁移，所谓"通过"毫无意义。
- LLM 判定的等价性只是分诊。MatchFixAgent 与已有工具只在 72.8% 的函数对上一致，而且 LLM 的判断在简单变换下就很脆弱。
- 形式化方法在协议、资金路径和长交错场景中值得投入，而且必须由人评审被证明的陈述。
- 测试检查本身，在它每次变更时都要测。否则，一条绿色的流水线只是一个声称，而不是证据。

## 来源

- Hassnain et al., "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839 (Nov 2026): https://arxiv.org/abs/2611.23839
- Okhravi et al., First Test & Evaluation Report for TRACTOR C to Rust Translators (MIT Lincoln Laboratory, Oct 2026): https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf
- Bun, "Bun in Rust" (2026): https://bun.com/blog/bun-in-rust
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot" (Sep 2026): https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Anthropic, "How Anthropic runs large-scale code migrations with Claude Code": https://claude.com/blog/ai-code-migration
- Cheung and Seshia, "LLM-Based Code Translation Needs Formal Compositional Reasoning", UCB/EECS-2025-174: https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-174.html
- Spolsky, "Things You Should Never Do, Part I" (2000): https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
- Feathers, Working Effectively with Legacy Code (2004): https://www.oreilly.com/library/view/working-effectively-with/0131177052/
- TransRepo-bench, arXiv 2501.16050: https://arxiv.org/abs/2501.16050
- Alshahwan et al., TestGen-LLM, arXiv 2402.09171: https://arxiv.org/abs/2402.09171
- github/scientist: https://github.com/github/scientist
- GitHub Engineering, "Move Fast and Fix Things" (Dec 2015): https://github.blog/2015-12-15-move-fast/
- Twitter Diffy README（已归档）: https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md
- opendiffy/diffy: https://github.com/opendiffy/diffy
- GoReplay: https://github.com/buger/goreplay
- Vercel Ship 2026 recap: https://vercel.com/blog/vercel-ship-2026-recap
- Google Cloud DMS, Verify an Oracle→PostgreSQL migration: https://docs.cloud.google.com/database-migration/docs/oracle-to-postgresql/verify-migration?hl=ko
- Darold, Ora2Pg migration validation (PGConf NYC): https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf
- AWS DMS data validation: https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html
- AWS Prescriptive Guidance, validate database objects after Oracle→Aurora PostgreSQL: https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/validate-database-objects-after-migrating-from-oracle-to-amazon-aurora-postgresql.html
- pgsql-general 关于跨引擎校验和的讨论串: https://www.postgresql.org/message-id/aca45930c9152836c359b7f91e5f9fceab39cf43.camel%40cybertec.at
- Pnueli, Siegel, Singerman, "Translation Validation" (TACAS 1998): https://link.springer.com/chapter/10.1007/BFb0054170
- VERT, arXiv 2404.18852: https://arxiv.org/abs/2404.18852
- Flourine, arXiv 2405.11514: https://arxiv.org/abs/2405.11514
- ImpossibleBench, arXiv 2510.20270: https://arxiv.org/abs/2510.20270
- Microsoft Command Line, "Cheap code, precious trust: Code modernization at scale" (Oct 2026): https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- PIT mutation testing: https://pitest.org/
- Meta ACH, mutation-guided LLM test generation, arXiv 2501.12862: https://arxiv.org/abs/2501.12862
- MatchFixAgent, arXiv 2509.16187: https://arxiv.org/abs/2509.16187
- CETBench, arXiv 2506.04019: https://arxiv.org/abs/2506.04019
- Newcombe et al., "How Amazon Web Services Uses Formal Methods" (author preprint of CACM 2015): https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf
- Kiro, "Kiro proves properties of its own harness in Lean" (Nov 2026): https://kiro.dev/blog/harness-properties-in-lean/
- Senra, interview with Tobi Lütke（访谈文字稿，Nov 2026）: https://www.davidsenra.com/episode/tobi-lutke-2
- Tan, "Automating Formal Verification with Reinforcement Learning and Recursive Inference", arXiv 2605.30914: https://arxiv.org/abs/2605.30914
- Cognition, "Multi-agents working" (Apr 2026): https://cognition.ai/blog/multi-agents-working
- 内部摘要 KB-0001，"Running a software factory"（作者笔记；验证阶梯已按文献综述扩展，见附录 A）
