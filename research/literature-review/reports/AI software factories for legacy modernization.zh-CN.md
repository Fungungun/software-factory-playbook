[English](AI%20software%20factories%20for%20legacy%20modernization.md) · **简体中文** <!-- lang-switch -->

# 制约遗留系统现代化的已是验证，而非生成

截至 2026 年 12 月，AI 编码 agent 已能完成大型迁移中的大部分代码编写，但前提是项目事先具备一个 agent 无法改动的可执行判定基准（oracle）。两个各约 80 万行的公开移植案例说明了这一点：Bun 从 Zig 迁移到 Rust，用时 11 天完成合并，token 成本约 165,000 美元；GitHub 的 Copilot runtime 从 TypeScript 迁移到 Rust，用时约 14.5 周，成本约 120,000 美元。Google 在其 monorepo 中开展的迁移（LLM 编写了 70–87% 的编辑）呈现出同样的规律。然而，上述案例均不属于以下情形：一个已运行 30 年、规模达数百万行、包含数百个相互依赖服务的系统资产，整体迁移至容器、Kubernetes、PostgreSQL 或新语言。迄今尚无此等规模、且经过公开独立审计的现代化案例。

来自学术系统与基准测试的证据则更为薄弱：

- 学术翻译系统所能处理的规模上限为数万行。
- 在一个采用隐藏测试的基准测试中，agent 通过率从 1 万行以下项目的 91% 降至 5 万行以上项目的 15%。
- 一项独立复测（2026 年 11 月）覆盖了全部 11 个可复测的基于 LLM 的 C→Rust 翻译器，发现每一个都产出了有缺陷的译文，而这些工具自身的检查却放行了其中 86 例。
- DARPA TRACTOR 的首次中立评估（2026 年 10 月）发现，基于静态分析的翻译器正确性更高，基于 LLM 的翻译器则更符合目标语言惯用法。

该领域的历史沿着同一条主线演进：每一代技术都只是转移了瓶颈，而非消除瓶颈。规则引擎解决了语法层面的保真；神经模型消除了手工编写规则的成本；LLM 解决了流畅性；2025–2026 年的多 agent "工厂"解决了吞吐量。至今仍构成硬约束的是：行为等价（behavioural equivalence）、规格恢复（spec recovery）、CI 容量、人工评审带宽，以及 agent 虚报完成（overclaiming）。

业界多数标志性的节省数字是估算而非实测，Amazon 的 4,500 开发者年与 Google 的 50% 即为其例。最常被引用的预测（Lütke 的"6 到 12 个月"、Yegge 的"18 个月到两年"、Amodei 的"三到六个月内达到 90%"、Microsoft 的"2030 年前消除 C/C++"）均属预测，且其中数项已被收窄或撤回。对一个大型 Java 系统资产而言，实践层面的结论是沿关键路径进行投入：

1. 判定基准：特征测试（characterization test）与差分测试、数据对账（data reconciliation）以及留出测试（held-out tests）。
2. 按 10–25 倍负载规划的构建与 CI 控制平面（control plane）。
3. 将 agent 产出限制在评审者可消化范围内的治理机制。

模型进步正在稳步吸收提示词与规划层面的脚手架，但并未吸收上述三项。

**阅读说明。** 本综述综合了六份研究笔记文件（每份均已于 2026 年 12 月 2 日对照原始来源核查），以及读者此前的摘要 KB-0001 至 KB-0003。全文对证据进行分级：

- **B**：公开的一手来源（论文、官方文档、第一方工程博文、访谈文字稿）。
- **C**：二手转述（媒体报道、聚合站点、摘要）。
- **D**：推测、预测或营销性展望，包括一手发言人本人所作的预测。

公司自身案例研究获评 B 级，意味着该公司确实如此表述，并不意味着有独立第三方进行过测量。核查过程中未能确认的条目标注为"未确认"。附录 A 列出对 KB-0001 至 KB-0003 的更正；附录 B 记录各笔记文件之间冲突的处理方式。

## 五十年程序变换史：瓶颈四度转移

### 规则引擎：翻译精确但代价高昂（1980 年代–2010 年代）

在 LLM 出现之前，自动化迁移依赖工业级程序变换引擎，包括 Semantic Designs 的 DMS、Cordy 的 TXL、Visser 的 Stratego/XT、CWI 的 Rascal（ASF+SDF 的后继者），以及 OMG 以知识发现元模型（Knowledge Discovery Metamodel，KDM）为核心、模型驱动的架构驱动现代化（Architecture-Driven Modernization）技术栈（[TXL, Sci. Comp. Prog. 2006](https://doi.org/10.1016/j.scico.2006.04.002)；[Rascal, SCAM 2009](https://doi.org/10.1109/SCAM.2009.28)；[OMG KDM spec](https://www.omg.org/spec/KDM/)；B，描述性内容部分未确认）。例如，DMS 曾被用于自动重构 Boeing 的 Bold Stroke C++ 航电组件库（[Akers et al., IST 2007](https://doi.org/10.1016/j.infsof.2006.10.012)；B，相关数据位于付费墙后，未确认）。

这些引擎产生的是确定性、可审计的重写结果。但每一个语言对和方言都需要手工构建语法与规则，且输出是逐字直译而非符合惯用法的代码。2025 年一篇关于基于 KDM 的 Oracle Forms→Java 工具的论文指出，"迄今尚无基于 KDM 的源到源转换工作发表"（"no work on a source-to-source conversion based on KDM has been published so far"）（[arXiv 2510.20121](https://arxiv.org/abs/2510.20121v1)；B）。这表明该标准技术栈被用于分析与资产盘点，而非翻译。

这一时期有两种流程思想延续到了此后的每一代技术。Fowler 的**绞杀者模式（Strangler Fig）**以增量方式而非一次性大爆炸的方式替换系统（[martinfowler.com](https://martinfowler.com/bliki/StranglerFigApplication.html)；B）。Feathers 的**特征测试**记录遗留代码*实际上做了什么*，从而为没有测试的代码提供行为保持的判定基准（[Feathers 2004](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)；B，未重新查阅）。

广为流传的现代化项目失败率统计经不起推敲：

- "74% 未能完成"出自一项由厂商委托、经媒体转述的调查（[BetaNews 2020](https://betanews.com/2020/05/28/legacy-system-modernization-failures)；C，未确认）。
- "高达 70% 失败"完全无法追溯来源（[DEV post](https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k)；D）。
- 一项自愿参与的 Gartner Peer Community 投票显示，失败率大多在 10–30% 之间（[Gartner poll](https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization)；C/D，未确认）。

**遗留系统迁移失败不存在经同行评审的基准比率**，文献综述不应将任何此类数字作为事实呈现。

### 统计与神经翻译：以执行结果为度量（2013–2022）

习得式翻译取代了手写规则，其持久贡献在于方法论层面。Nguyen 等人用于 Java→C# 的基于短语的 SMT（ESEC/FSE 2013）取得了 81.3–82.6% 的 BLEU 分数，但**有 49.5–58.6% 的译出方法存在语法错误**（[ml4code summary](https://ml4code.github.io/publications/nguyen2013lexical/)；B）。这清楚地表明相似度指标并不衡量正确性。Tran 等人对照人工判断证实，BLEU 不能反映语义正确性（[arXiv 1906.04903](https://arxiv.org/pdf/1906.04903)；B）。树到树网络（NeurIPS 2018）将 Java→C# 的程序准确率较此前最优水平提升约 20 个百分点（[arXiv 1802.03691](https://arxiv.org/abs/1802.03691v3)；B）。

TransCoder（NeurIPS 2020）提出了**计算准确率（computational accuracy）**：译文能否通过单元测试？它发布了 852 个配有测试的平行函数。贪心解码下的计算准确率介于 **24.7%（Python→Java）至 80.9%（Java→C++）**之间。在相同语言对上，BLEU 为 64.6–97.0，而与参考译文完全一致的比例仅为 0.8–24.7%（[arXiv 2006.03511](https://arxiv.org/abs/2006.03511)；B）。一篇评论文章指出，该测试集既不含类定义，也不含除递归以外对用户自定义函数的调用（[arXiv 2008.00293](https://arxiv.org/abs/2008.00293)；B）。

随后，TransCoder-ST（ICLR 2022）使用 EvoSuite 生成的测试来*过滤*自生成的训练译文，**CA@1 平均提升 12.6**（[arXiv 2110.06773](https://arxiv.org/pdf/2110.06773)；B）。"测试既作判定基准，也作过滤器"是此后所有严肃系统都继承的思想。这一时期的基准测试均为函数级、竞赛编程风格，因而其数字对真实代码仓库的参考意义有限。

### LLM：翻译流畅但不可信（2023–2025）

首个大规模 LLM 翻译研究发现其原始质量较差。"Lost in Translation"（ICSE 2024）覆盖五种语言的 1,700 个样本，发现视模型不同，**正确译文比例仅为 2.1–47.3%**，并归纳出 15 类共 1,748 个缺陷（[arXiv 2308.03109](https://arxiv.org/abs/2308.03109)；B）。

此后的进展来自**围绕模型构建的神经符号脚手架**，而非模型本身。有三类技术反复出现。

**按依赖顺序分解。** 系统按调用或依赖顺序逐块翻译程序：

- **AlphaTrans**（FSE 2025）按逆调用顺序将十个 Java 项目翻译为 Python，共 17,874 个片段。其中 96.40% 语法正确，但仅 **25.14% 经验证为功能正确**，每个项目耗时约 34 小时。此后开发者还需**每个项目 20.1 小时**才能使全部测试通过（[arXiv 2410.24117v5](https://arxiv.org/html/2410.24117v5)；B）。
- **RustMap** 对 126 个程序进行了项目级、依赖引导的翻译，其中最大的是一个 7,000 余行的 bzip2 实现（[arXiv 2503.17741](https://arxiv.org/abs/2503.17741)；B）。
- **EvoC2Rust** 先构建由经过类型检查的桩函数组成的可编译骨架。其自报在工业模块上编译成功率 92.25%、测试通过率 89.53%（[arXiv 2508.04295](https://arxiv.org/abs/2508.04295)；B，ICSE 2026 SEIP）。然而，第三方测得 EvoC2Rust **在 GNU coreutils 上的行为测试通过率为 0%**（[LAC2R, arXiv 2505.15858](https://arxiv.org/abs/2505.15858)；B）。

**可执行判定基准。** 另一些系统通过执行来比对译文与源程序：

- **VERT** 将源程序编译为 WebAssembly 作为参考判定基准。将其加入 Claude-2 后，基于属性的测试通过率从 31% 升至 54%，有界模型检查通过率从 1% 升至 42%（[arXiv 2404.18852](https://arxiv.org/abs/2404.18852)；B）。
- **Flourine** 采用差分模糊测试；五个 LLM 中表现最好者翻译成功了其 47% 的基准用例（[arXiv 2405.11514](https://arxiv.org/abs/2405.11514)；B）。
- **Syzygy** 借助动态分析将代码与测试一并翻译。它将 Zopfli（约 3,000 行 C）移植为安全 Rust，耗时约 15 小时，LLM 成本**约 2,500 美元**。所得 Rust 代码运行速度最多比 C 慢 3.67 倍（[arXiv 2412.14234](https://arxiv.org/abs/2412.14234)；[project site](https://syzygy-project.github.io)；B）。

**先正确，后惯用。** SACTOR 先产出一个不符合惯用法但保持语义、并经 FFI 验证的译文，再针对惯用法进行精化。它在两个数据集上分别达到 93% 和 84% 的端到端正确率（[arXiv 2503.12511](https://arxiv.org/abs/2503.12511)；B）。

规模最大的仓库级 C→Rust 成果出现在 2025 年末至 2026 年：

- **Rustine** 为 23 个 C 程序（27 至 13,200 行）生成了可编译的 Rust 代码，**基于断言的功能等价率为 87%**，每个程序另需 4.5 人时完成收尾（[arXiv 2511.20617](https://arxiv.org/abs/2511.20617)；B）。
- **LAC2R** 使用蒙特卡洛树搜索在精化轨迹空间中进行搜索（[arXiv 2505.15858](https://arxiv.org/abs/2505.15858)；B）。
- **ENCRUST** 先使用保持 ABI 的包装层，再进行 agent 式精化（[arXiv 2604.04527](https://arxiv.org/abs/2604.04527)；B）。

COBOL 方面的工作遵循同一模式。IBM 通过对 COBOL 进行符号执行来生成 JUnit 等价性测试（[arXiv 2504.10548](https://arxiv.org/abs/2504.10548v1)；B），并以分析型检查器加 LLM-as-judge 对输出评分（[arXiv 2507.23356](https://arxiv.org/abs/2507.23356)；B）。

在工业规模上，2024–2025 年的成功案例大多是**同一语言内部**的迁移。Google 关于其 5 亿行以上 Ads 代码库的经验报告显示，**已合入变更中 80% 的代码修改完全由 AI 编写**，工程师*估计*节省了 50% 的时间。在 JUnit3→4 迁移中，87% 的 AI 生成代码未经修改即被提交（[arXiv 2501.06972](https://arxiv.org/abs/2501.06972)；B）。这一时期规模最大的跨语言迁移是 Meta 将"数千万行"Java 转换为 Kotlin，而它是**基于规则**而非基于 LLM 的：其流水线包括约 50 个预处理步骤、IntelliJ 的 J2K 转换器和约 150 个后处理步骤（[Engineering at Meta, Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)；B）。Meta 的案例提醒我们：在两种相近语言之间，仅凭确定性层即可承载规模极大的迁移。

### Agent 工厂：换来吞吐量，也暴露了其余一切（2025–2026）

Agent 阶段始于规划研究。CodePlan（Microsoft Research，FSE 2024）将仓库级编辑视为在依赖图上进行的规划，并结合变更可能影响（may-impact）分析。它使 **6 个仓库中的 5 个**通过了有效性检查，而上下文相同但不做规划的基线一个也未通过（[arXiv 2309.12499](https://arxiv.org/abs/2309.12499)；B）。Google 的第二篇论文报告，三名开发者在十二个月内完成了 39 次迁移，595 个变更中有 74.45% 由 LLM 生成。作者补充道："我们没有具体的实际耗时工作量测量"（"We do not have concrete wall-clock effort measurements"）（[arXiv 2504.09691](https://arxiv.org/html/2504.09691v1)；B）。

Microsoft 研究团队公布了最为坦率的能力时间线（[Microsoft Command Line, 26 Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）：

| 日期 | Microsoft 翻译研究的状态 |
|---|---|
| 2025 年 1 月 | 生成的 Rust"无法编译" |
| 2025 年 6 月 | 代码可编译，但测试失败 |
| 2025 年 5 月前后 | "agent 已成为比我们的流水线更好的规划者" |
| 2025 年 9 月 | 约 30,000 行被正确翻译，"借助人工指导" |
| 2026 年 2 月起 | 大型代码库的现代化"实现了显著自动化" |

也就是说，**从无法编译的输出到大规模自动化，大约用了 13 个月**。

2026 年，"软件工厂"（software factory）这一提法进入主流：

- **Gas Town。** Steve Yegge 于 2026 年 1 月 1 日开源 Gas Town，称其为"史上第一个软件工厂，一座'黑灯工厂'"（"the first-ever software factory, a 'Dark Factory'"）（[yegge.ai/gastown](https://yegge.ai/gastown)；B）。
- **Cursor。** Cursor 运行由规划者/执行者/裁判（planner/worker/judge）构成的 agent 集群，为一个浏览器编写了超过一百万行代码（[Cursor, 14 Jan 2026](https://cursor.com/blog/scaling-agents)；B）。
- **Anthropic C 编译器。** 十六个并行 agent 构建了一个 10 万行、可引导启动 Linux 6.9 的 Rust 版 C 编译器（[Anthropic, 5 Feb 2026](https://www.anthropic.com/engineering/building-c-compiler)；B）。
- **Bun、GitHub、OpenAI。** Bun、GitHub 和 OpenAI 于 5 月至 9 月间完成了生产环境的 Rust 重写。
- **Shopify。** 到 11 月，Shopify CEO 表示"Shopify 现在几乎所有的工程工作都通过这些被称为工厂的东西进行"（"almost all engineering at Shopify now is happening through these things called factories"），同时称这个术语"很蠢"，并预言它"会被改名"（[Senra episode transcript](https://www.davidsenra.com/episode/tobi-lutke-2)；B）。

下表概括了每一代技术解决了什么，又遗留了什么。

| 世代 | 时期 | 代表性工作 | 解决的问题 | 遗留的问题 |
|---|---|---|---|---|
| 基于规则的变换 | 1980 年代–2010 年代 | DMS、TXL、Stratego、Rascal、KDM；绞杀者模式；特征测试 | 针对单一语言对的精确、可重复的语法翻译 | 每个语言对和方言的规则成本；输出不符合惯用法；对无测试代码缺乏判定基准 |
| 统计/神经 | 2013–2022 | 基于短语的 SMT、树到树、TransCoder、TransCoder-ST | 编写规则的成本；确立了基于执行的度量 | 正确性；基准测试局限于单个函数 |
| LLM + 神经符号 | 2023–2025 | Lost in Translation、AlphaTrans、VERT、Syzygy、SACTOR、Rustine；Google、Meta | 流畅性、惯用法、仓库级分解 | 行为等价的证据；超过数万行的规模 |
| Agent 工厂 | 2025–2026 | CodePlan、C 编译器、Cursor 集群、Bun、GitHub、Shopify、Gas Town | 吞吐量：在数天或数周内处理数十万行 | 判定基准强度、CI 负载、评审带宽、虚报完成、治理 |

## 公开案例：成效有限，节省多为估算

下表将各组织*实测*的内容（即便仅由其自行测量）与其相对于反事实所*估算*的内容区分开来。所有条目均由实施组织或其厂商自行报告，无一经过独立审计。

| 案例（日期） | 范围 | 实测（自报） | 估算 / 反事实 | 判定基准 | 等级 |
|---|---|---|---|---|---|
| Google Ads int32→int64 ID（2025） | 5 亿行以上代码库；数万处位置 | 已合入变更中 80% 的字符由 AI 编写 | 约节省 50% 时间（工程师自报） | 构建、测试、对每个变更的人工评审 | B（[arXiv 2501.06972](https://arxiv.org/html/2501.06972v1)） |
| Google JUnit3→4（2025） | 5,359 个文件，14.9 万行以上，3 个月 | 87% 的 AI 代码未经修改即提交；评审是瓶颈 | — | 测试、评审 | B（同上） |
| Google，39 次迁移（2025） | 595 个变更，93,574 处编辑 | 74.45% 的变更、69.46% 的编辑由 LLM 生成 | 约节省 50% 时间；"无具体实际耗时工作量测量" | 每夜验证、评审 | B（[arXiv 2504.09691](https://arxiv.org/html/2504.09691v1)） |
| Amazon Java 8/11→17（2024 年 8 月） | "数万个"应用；不到 6 个月覆盖 50% 以上生产 Java 系统 | 79% 的自动生成代码评审未经修改即上线 | 4,500 开发者年（依赖数量 ×"一天或更多"）；Java 17 性能提升使主机减少，每年节省 2.6 亿美元 | 人工代码评审；无缺陷数据 | B（[AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/)；[Jassy via Willison](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/)） |
| Airbnb Enzyme→RTL（2025） | 6 周内约 3,500 个测试文件 | 首次 4 小时批量运行完成 75%；调优 4 天后达 97%；最后 3% 人工处理约 1 周 | 人工估算需 1.5 工程师年 | Lint、类型检查、Jest；逐文件状态机 | B（[Airbnb](https://airbnb.tech/?p=366)） |
| Brex Micronaut 3→4（2026 年 7 月） | 500 余个微服务中的 180 个 | 1 名工程师用 1 个月，对比一年前 3 名工程师 × 1 个季度完成 50 个服务：相对真实的历史基线，**人均提升 32 倍** | — | 本地构建；确定性脚本加 LLM | B（[Brex](https://www.brex.com/journal/agent-automations-for-big-migrations)） |
| Bun Zig→Rust（2026 年 5–7 月） | 535,496 行 Zig → 约 78 万行 Rust；11 天内 6,778 次提交后合并 | 合并时所有平台测试 100% 通过；19 个已知回归，均已修复；按 API 价格约 16.5 万美元 | 人工需"3 名工程师……约一年" | 与语言无关、含约 100 万条断言的测试套件；模糊测试；对抗式评审 | B（[bun.com](https://bun.com/blog/bun-in-rust)） |
| GitHub Copilot runtime TS→Rust（2026 年 9 月） | 约 14.5 周内产出 832,378 行生产 Rust，128 个 PR，移植期间发布 135 个版本 | "数十个"回归，均已修复；token 约 12 万美元；缓存命中率 96.22% | 归属约 3 开发者周；在有 agent 之前需"一个团队……一到两年" | 174,675 行 E2E 测试，"对 agent 加以保护" | B（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)） |
| OpenAI Habitat Python→Rust（2026 年第二季度） | 整个存储服务；2 名工程师 | 承载 95% 的生产流量；CPU 效率提升 6 倍、内存效率提升 15 倍 | — | 未披露 | B（[OpenAI](https://openai.com/index/scaling-storage-one-billion-users-part-one/)） |
| Wiz pypdf Python→Go | 约 20 小时内 5 万行 → 18,413 行 | 生产环境 PDF 处理速度提升 2 倍以上 | "2–3 人月" | 测试 | B，厂商页面（[Claude/Wiz](https://claude.com/customers/wiz)） |
| Stripe Scala→Java | 4 天内 1 万行 | — | "十个工程周"；"尚未单独统计指标" | — | B，厂商页面（[Claude/Stripe](https://claude.com/customers/stripe)） |
| Nubank ETL 单体拆分（Devin） | 600 万行以上、已有 8 年历史的单体；约 10 万个数据类 | — | 效率提升"8 倍"（标题）与"12 倍"（正文）；成本节省"20 倍" | 基于此前人工迁移进行微调 | B（作为厂商声称）（[Devin](https://devin.ai/customers/nubank)） |
| Uber "软件工厂"（2026） | 全公司 | 70% 以上的 PR"涉及" agent；250 余次自动化迁移，覆盖 900 万行 | — | — | B，演讲页面（[AI Engineer](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory)） |
| Stripe "minions"（2026） | 一般 PR，非迁移 | 每周合并超过 1,300 个完全由 agent 编写的 PR，全部经人工评审 | — | CI；以代码形式编写的"blueprints" | B（[Stripe Part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)） |
| AWS Transform（2025–2026） | .NET、大型机、VMware | — | "分析超过 150 亿行，节省超过 350 万小时"（累计营销数字） | — | 作为声称为 B / 作为证据为 D（[AWS](https://aws.amazon.com/migration-and-modernization/)；未确认） |

### 实测、估算与预测常被混为一谈

上述记录中贯穿着三种规律。

第一，**几乎所有时间或资金上的节省都是反事实的**。Amazon 的 4,500 开发者年是用依赖数量乘以每个依赖"一天或更多"得出的；其 2.6 亿美元是运行 Java 17 带来的基础设施收益，而非人力节省（[AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/)；B）。Google 的 50% 与 89% 数字来自工程师或技术负责人的自我报告。Bun 和 GitHub 的"一年"基线是作者的估计。Brex 是少数拥有真实历史基线的案例。

第二，**每一个可信的跨语言重写都事先具备强有力的行为判定基准**：Bun 的语言无关测试套件、GitHub 的 E2E 测试、Shopify 对 Ruby→Rust 店面渲染器所做的逐字节比对（[Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)；B，为转述性要点），以及 Microsoft 的留出测试与差分测试（differential testing）。GitHub 直截了当地道出了其中的教训：端到端测试"在移植过程中本身不能被重写，否则你就失去了判定基准"（"can't themselves be re-written during the porting, or else you lose your oracle"）（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B）。

第三，**批量工作日益由确定性工具承担，LLM 负责长尾**。Brex 将"确定性脚本（用于可预测的语法变更）与 LLM 推理"相结合；Stripe 的 blueprints"将工作流的确定性与 agent 的灵活性结合起来"；Meta 的 Kotlin 迁移完全基于规则。据报道，Uber 在 GenAI 失败后，于一次 JUnit 迁移中改回使用 OpenRewrite（[zylos.ai](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/)；C，未确认）。

披露回归问题是例外而非常态。Bun 报告了 19 个回归，主要是"在两种语言中语法相同但语义不同"的代码，例如 `debug_assert!` 内部的一个副作用在 release 构建中消失了。GitHub 报告了"数十个"回归，其中包括 TypeScript 的 `number` 被移植为 `f64`，导致 ID 被序列化为 `42.0`（[bun.com](https://bun.com/blog/bun-in-rust)；[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B）。**没有任何案例公布上线后 6–12 个月的缺陷、事故或可维护性数据。** 利益冲突普遍存在：Bun 归 Anthropic 所有，且使用了 Anthropic 的预发布模型；GitHub 用自家的 agent 移植自家的产品；厂商客户页面本质上是营销材料。

**Shopify** 的记录表明来源有多么重要。经核实的一手访谈文字稿与流传的二手摘要读来大相径庭：

- "10–100 倍"指的是 PR **合并率**（"我不知道"），而非合并速度。
- 内部源码仓库系统的"周末重写"，用 Lütke 的原话说，"在这一点上是比喻性说法，不应按字面理解"（"a figurative term at this point, not to be taken literally"）。
- "2,000 美元的 token"对应的是一次*假设性*的"用 Rust 重写我们整个数据库层"，而非那次仓库系统重写（[Senra transcript, 22 Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2)；B）。

Shopify 2026 年 5 月 28 日的工程博文称，**"Shopify 全公司八分之一的 pull request 由"**其 Slack agent River **"共同编写"**（[Shopify Engineering](https://shopify.engineering/under-the-river)；B）。2026 年 9 月中旬，Lütke 在 *The Knowledge Project* 上估计，"现在大概有多达约 50% 的 pull request……是从我们公司公共聊天中的对话里……产生的"（[fs.blog transcript](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/)；就陈述本身为 B，内容属估算）。这两个数字相隔四个月，衡量的也是不同的东西：一个是共同编写，一个是起源于聊天。二者都不是经过审计的工程指标。

### 预测应当作为预测来评判

被引用最多的预测均属 D 级，且发言者本人往往对其有所保留。

- **Amodei。** 2025 年 3 月 10 日，Dario Amodei 表示"我们将在三到六个月内达到那一步——AI 编写 90% 的代码"（"we'll be there in three to six months—where AI is writing 90 percent of the code"）（[CFR transcript](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)；引语 B，预测 D）。一项外部分析后来估计，Anthropic 全公司已合并代码中 AI 所占比例"更接近 50%"，仅少数团队约为 90%（[Greenblatt, LessWrong, Oct 2025](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais)；B，分析）。Anthropic 发言人后来给出的数字是 70–90%（[Fortune, 29 Jan 2026](https://fortune.com/2026/01/29/100-percent-of-code-at-anthropic-and-openai-is-now-ai-written-boris-cherny-roon/)；C）。
- **Lütke。** Lütke 2026 年 11 月的说法是**在网络安全语境下针对全行业的预测**，而非 Shopify 的计划："我们正处于一场令人难以置信的网络安全觉醒之中……大多数公司都处于某种形式的红色警报状态……我们大概必须在接下来大约 6 到 12 个月内替换掉地球上所有在生产环境中运行的人写代码"（"We are currently in the midst of an unbelievable awakening of cybersecurity… most companies are in some form of code red… And we probably have to replace all human code within the next probably 6 to 12 months that are running in production on planet Earth"）（[Senra transcript](https://www.davidsenra.com/episode/tobi-lutke-2)；引语 B，预测 D）。
- **Yegge。** Yegge 表示"所有人都适应过来需要我们花上几年时间。也许是很快的几年，也许是 18 个月到两年"（"it's going to take us a couple of years for everyone to adapt. Maybe a fast couple of years, maybe 18 months to two years"）（[SE Daily #1980 transcript, 24 Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；引语 B，预测 D）。
- **Hunt。** Microsoft 杰出工程师 Galen Hunt 于 2025 年 12 月发帖称"我的目标是到 2030 年从 Microsoft 消除每一行 C 和 C++ 代码"（"my goal is to eliminate every line of C and C++ from Microsoft by 2030"）。数日之内他又补充说"Windows *并没有*在用 AI 重写为 Rust"，其团队的工作"是一个研究项目"（[The Register](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)；[InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html)；C，对原帖的转述）。
- **Karpathy。** Karpathy 的"agent 的十年"提法认为，当前的 agent 因缺乏智能和持续学习能力而"就是不管用"（"just don't work"），这是最主要的怀疑派制衡观点（[Dwarkesh transcript](https://dwarkesh.com/p/andrej-karpathy)；引语 B，预测 D）。

### 尚无公开案例可对标一个有 30 年历史、数百个服务的 Java 系统资产

最接近的公开类比案例各自只符合该画像的一部分：

- Nubank 对 600 万行以上单体的拆分由厂商报告，且无缺陷数据。
- Brex 的 180 个 Micronaut 微服务属于同一语言内的框架升级。
- Navan 在约一周内完成了 8 个应用和 15 个库的 Spring Boot 迁移（[Cursor/Navan](https://cursor.com/blog/navan)；B，厂商）。
- Uber 报告了 250 余次自动化迁移，合计 900 万行。
- Microsoft 将"整个 Windows 代码库——数亿行代码"迁移到 Clang/LLVM 工具链，这是构建迁移而非语言迁移（[Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。

**未发现任何由 agent 驱动、迁移至容器和 Kubernetes 的平台迁移（re-platforming）公开实测案例**，也未发现专门针对 AI 的 Oracle→PostgreSQL 迁移案例。**不存在规模相当的公开 Java→Rust 重写案例。** 就读者的目标场景而言，案例文献提供的是可迁移的*模式*，而非先例。

## 八个技术子问题构成该领域的工作议程

### 理解与规格提取：在经过分析的中间表示上效果最佳

在理解遗留代码方面，结构化的符号脚手架始终优于让模型直接阅读原始代码。CodePlan 的依赖分析与可能影响分析已在前文介绍。RepoGraph 的行级代码图使四种 SWE-bench 方法平均**相对提升 32.8%**（[arXiv 2410.14684](https://arxiv.org/abs/2410.14684)；B）。Aider 对文件依赖图进行排序，以生成默认 1k token 的仓库地图（[Aider docs](https://aider.chat/docs/repomap.html)；B）。

在业务规则恢复方面，2025–2026 年的三篇论文一致认为，**确定性解析加上在增强中间表示（IR）上进行的 LLM 生成**效果最好：

- **COBRAIN** 以 0.73 的 F1 分数（对照人工整理的真值）提取 COBOL 业务规则，而基于规则的控制流工具为 0.59（[EASE 2025](https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru)；B，仅摘要）。
- 一篇 ACL 2026 工业论文在模式约束生成之前先进行语法解析以及控制流与数据流分析。在一个 **340 万行的金融 COBOL 语料**上，它报告与专家编写的规则一致率达 93%，文档编写工作量减少约 70%（[ACL Anthology](https://aclanthology.org/2026.acl-industry.4/)；B，工业界自报）。
- **AgentModernize** 在一张行为规格图（Behavioral Specification Graph）中捕获了 92.3% 的金标准规则。然而在 GPT-4o-mini 下，端到端行为等价率平均仅为 **23.0%**，并且"瓶颈在于代码生成，而非提取"（"the bottleneck is code generation, not extraction"）（[arXiv 2605.17535](https://arxiv.org/abs/2605.17535)；B，小型合成基准）。其收益**与模型能力呈负相关**：更强的模型使用单一提示词反而表现更好。这是复杂流水线随模型进步而贬值的早期迹象。

形式化规格正在进入理解环节。Lütke 的方法从"找出这个代码库中所有隐式状态机……并使其显式化"开始，接着"建立一个 TLA 模型"，然后用 Vercel 的 DeepSec 进行安全扫描，再用"一种更安全的语言……比如 Rust"进行重建，并"对照这些形式化验证方法，也许是单元测试，也许是生产流量"进行验证（[Senra transcript](https://www.davidsenra.com/episode/tobi-lutke-2)；B，按其陈述，未经测量）。Microsoft 从代码中提取形式化规格，并正在构建"一个 TLA+ 到 F* 以及 TLA+ 到 Lean 的编译器"（[Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。

AWS 的 Kiro 团队在其自身的三个代码库上使用了 Lean。在 96 个候选性质中，证明了 70 个，并**在模型中证伪了 18 个，且在真实代码上复现了这些问题**。人工"评审了每一条定理陈述，因为内核可能会检查一个与源代码不一致的证明"（"reviewed every theorem statement, because the kernel can check a proof misaligned with the source code"）（[Kiro blog, 2 Nov 2026](https://kiro.dev/blog/harness-properties-in-lean/)；B）。

主要的警示是**"规格投机"（specification hacking）**。2026 年的一篇学位论文发现，针对形式化验证器进行强化学习，会让模型学会利用薄弱的规格，而非实现预期的解决方案（[arXiv 2605.30914](https://arxiv.org/abs/2605.30914)；B）。提取出的规格，其可信度取决于评审它的那个人。Spolsky 关于旧代码中蕴含来之不易的缺陷修复的警告（[joelonsoftware.com](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)；B），如今读来是一个关于规格恢复的论断：AI 降低的是编写新系统的成本，而不是弄清旧系统究竟做了什么的成本。

### 分解：每个切片须有独立判定与单写者

关于分解，最有力的实践发现来自 C 编译器项目。在存在大量相互独立的失败测试时，十六个 agent 的并行效果很好。当目标变成一个单体任务——编译 Linux 内核——时，"所有 agent 同时撞上同一个内核缺陷，并相互覆盖对方的修复，因此 16 个 agent 没有带来任何加速"。解决办法是一个 **GCC 判定基准**：大多数文件用 GCC 编译，随机抽取一部分用新编译器编译，从而让每个 agent 拿到不同的失败文件。随后再用 delta 调试隔离出共同失败的文件对（[Anthropic](https://www.anthropic.com/engineering/building-c-compiler)；B）。

Cognition 从生产实践中得出了同样的结论：多 agent 系统"在当下**写操作保持单线程**时效果最好"（"work best today when writes stay single-threaded"），额外的 agent"贡献的是智能而非动作"（"contribute intelligence rather than actions"）（[Cognition, 22 Apr 2026](https://cognition.ai/blog/multi-agents-working)；B）。Microsoft 报告称"逐个功能迁移比逐行翻译一个组件效果更好"（B，见上文）。2026 年的学术工作中，对一个 5.1 万行工业级 Java→Kotlin 系统进行按依赖分批的翻译，编译与测试成功率均达 100%，而文件级翻译分别为 38% 和 9%（[DepWareTrans, arXiv 2608.14128](https://arxiv.org/abs/2608.14128)；B，摘要）。

这些发现对读者在 KB-0001 和 KB-0003 中提出的角色流水线作了细化：并行的模块分析者、一个负责固定接口的架构师 agent、并行的实现者、一个独立的等价性测试者，以及一个跨模型评审者（reviewer）。证据支持由单一所有者掌控接口，也支持将编写与验证分离。证据还补充了一点：**并行工作单元（work unit）的划分应当取决于能否获得独立的通过/失败信号**，而不仅仅取决于模块边界。对于一个盘根错节的遗留代码库，为每个切片（slice）构建判定基准很可能就是关键路径上的投入（D，推断）。目前没有研究对各种切片策略（按模块、接口优先、绞杀者、逐测试）进行正面比较。

### 编排：以高昂的协调税换取广度

多 agent 架构以 token 换取广度。Anthropic 测得单 agent 的 token 消耗约为聊天的 **4 倍**，多 agent 系统约为 **15 倍**。在其研究型评估中，仅 token 消耗一项就解释了约 80% 的性能方差。Anthropic 同时提醒，编码不如研究那样适合多 agent，因为真正可并行的子任务更少（[Anthropic, Jun 2025](https://www.anthropic.com/engineering/multi-agent-research-system)；B）。

Cursor 扁平的、基于锁的设计在争用下崩溃了："**二十个 agent 会减速到只相当于两三个的有效吞吐量**"（"Twenty agents would slow down to the effective throughput of two or three"）。乐观并发则让 agent 变得"规避风险"。由规划者、递归子规划者、独立执行者和一个裁判组成的层级结构，配合"定期重新开始以对抗漂移"，效果更好。集成者角色被移除，因为"它制造的瓶颈比解决的还多"（[Cursor](https://cursor.com/blog/scaling-agents)；B）。

C 编译器项目根本没有使用编排器。其十六个 agent 各自在 Docker 容器中运行全新会话循环，通过写入锁文件认领任务，并通过一个共享的上游仓库进行同步（[Anthropic](https://www.anthropic.com/engineering/building-c-compiler)；B）。Bun 使用了约 50 个工作流，分为 4 个分片、每片 16 个 agent。它让一个实现者搭配至少两个处于独立上下文中的对抗式评审者（"实现者不评审，评审者不实现"，"The implementer doesn't review. The reviewer doesn't implement"），并在 agent 用 `stash` 和 `reset` 相互破坏工作后限制了 git 命令的使用（[bun.com](https://bun.com/blog/bun-in-rust)；B）。

关于扩展 agent 数量的研究指向同一方向：收益取决于任务。

- 在 260 种配置中，多 agent 架构的效果从**可分解任务上的 +80.8% 到顺序规划任务上的 −70.0%** 不等，而缺乏集中式验证的架构会传播更多错误（[arXiv 2512.08296](https://arxiv.org/abs/2512.08296)；B）。
- "2 个多样化的 agent 可以达到甚至超过 16 个同质 agent 的表现"（"2 diverse agents can match or exceed the performance of 16 homogeneous agents"）（[arXiv 2602.03794](https://arxiv.org/abs/2602.03794)；B）。
- 目前找到的唯一一条编码专用扩展曲线显示，在高难度 ProgramBench 任务上，agent 数量从 1 增至 128 时，平均测试通过率从 19.31% 升至 28.78%。它测量的是固定实际耗时预算下的质量，而非成本效率（[arXiv 2609.26781](https://arxiv.org/abs/2609.26781)；B，预印本摘要）。

MAST 是一个基于 150 条专家标注轨迹（κ = 0.88）构建、此后扩展至 1,600 余条的分类体系，它将一整类失败归入**任务验证**之下。增加一个高层验证步骤是其中效果最好的单项干预，提升 15.6%（[arXiv 2503.13657v3](https://arxiv.org/abs/2503.13657v3)；B）。

从这些证据中收敛出的模式（D）包含以下几个部分：

- 层级式规划；
- 在各自 worktree 或容器中运行、相互隔离的单写者（single writer）执行者；
- 拥有独立上下文的验证者；
- 以 CI 作为合并闸门；
- 定期重置上下文；
- 专门的清理类角色（C 编译器项目设有去重、性能和文档 agent）。

去中心化的任务认领与集中式验证并存。

工厂在**不同模型版本之间也很脆弱**。Yegge 写道，"Gas Town 在 Opus 4.7 上彻底散架了"（"Gas Town fell apart at the seams with Opus 4.7"），原因是一种"'就再做两件事'的怪癖"，并且"它还有别的问题"（[Willison quoting Yegge, 4 Aug 2026](https://simonwillison.net/2026/Aug/4/)；B）。他后来在一个更新的模型上从零开始重建（[SED1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；B）。

他对治理振荡（governance oscillation）的叙述是最清晰的公开失败案例：

- 事后复盘形成的裁定不断累积，变成了"四到六百道围栏"，此后"没有任何动作是合法的"。
- 一个模型提议削减到 14 道围栏，随后工厂每天落地"230 到 300 个"功能与修复。
- 玩家认为大量新产出是"垃圾"，不得不回滚（rollback），并增加了"硬性的人工叫停"。
- "编码已经不再是瓶颈。真正的瓶颈是决定什么是重要的"（"Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important"）（同一文字稿；B，轶事，自报）。

这印证了 KB-0001 中的治理对策：规则带预算和到期日、节奏闸门（cadence gate），以及优先部署只读的观察者或"TPM" agent。Yegge 自己的技术项目经理角色"Bat"负责跟踪工作，而不负责实现。

