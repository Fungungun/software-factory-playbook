[English](../en/04-recovering-intent.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 4 章 恢复意图

工厂的正确性，取决于它拿来对照的东西。对遗留系统来说，这个东西很少是一份成文的规格（spec）。它是运行中代码的行为、埋在测试里的预期、日志里的模式、生产流量的形态，再加上运维这套系统的人还记得的那些事。Joel Spolsky 当年警告过，重写会丢掉多年积累下来的 bug 修复（[B](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)）。今天再读，这句话说的其实是规格恢复（spec recovery）：AI 让编写新系统变得便宜，却没有让"弄清旧系统在做什么"变得便宜。本章讲四件事：怎样从上述每种来源中提取意图；怎样把意图变成 agent 无法修改的可执行检查；形式化模型什么时候值得投入；以及为什么每条规格陈述都需要一个具名的人来负责。章末给出一套流程，为每个服务产出一份*可验证规格包*（verifiable spec package），这是进入第三部分所述工厂的准入条件。

## 学完本章你能做什么

- 从代码、测试、日志和生产流量中提取候选业务规则和行为，并清楚每种来源的偏差。
- 用确定性分析加受约束的 LLM 生成来恢复规则，并能追溯到源码。
- 构建在遗留构建上通过、可充当可执行规格的特征测试（characterization test）/ 黄金基准（golden master）套件。
- 用变异分析和留出测试（held-out tests）衡量你的判定基准（oracle）是否够强。
- 判断何时该把隐式状态机显式化，何时形式化模型（TLA+、Lean）物有所值。
- 组织人工评审规格*陈述*，把每种行为归类为契约、保留的 bug、待修的 bug 或未知。
- 在任何代码生成开始之前，为每个服务产出一份带验收阈值的可验证规格包。

## 4.1 遗留系统就是规格

2026 年关于规格提取（spec extraction）的证据里，有一个结果很醒目。AgentModernize 是一条由四个 agent 组成的流水线，在生成代码之前先构建一张"行为规格图"（Behavioral Specification Graph）。在它自己的基准测试上，它捕获了 92.3% 的金标准规则，精确率 90.2%。可是用 GPT-4o-mini 生成的代码，端到端行为等价率平均只有 23.0%。作者的结论是"瓶颈在代码生成，不在提取"（"the bottleneck is code generation, not extraction"）（[B，小型合成基准](https://arxiv.org/abs/2605.17535)）。反过来读：一份好的提取规格，本身并不能产出正确的代码。你还需要一个能跑起来的检查。

所以本章认为规格有两种形式，而且二者必须一致：

1. **陈述**：人类可读的规则、不变量和契约，每条都能追溯到源码，每条都有人负责。
2. **可执行物**：测试、黄金文件、双跑（dual-run）比对、数据对账查询，以及针对少数关键组件的形式化模型。它们把陈述编码出来，同时在遗留系统和新系统上运行。

没有可执行物的陈述，无法给工厂把关。没有陈述的可执行物，无法评审：一个 40,000 个文件的黄金基准语料库，不会告诉任何人哪些行为是有意为之。2026 年每一个可信的公开跨语言重写，都有一个 agent 改不了的强可执行判定基准：Bun 与语言无关的测试套件、GitHub"对 agent 加了保护"（"protected from the agent"）的端到端测试、Shopify 逐字节的渲染器比对、Microsoft 的差分测试和留出测试（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；[B](https://bun.com/blog/bun-in-rust)；[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)）。但它们没有一个是在一套没有测试的遗留系统上从零恢复出判定基准的。这正是摆在你面前的工作。

## 4.2 意图的四种来源及其偏差

| 来源 | 能提供什么 | 偏差与盲区 | 最适合用于 |
|---|---|---|---|
| **代码** | 系统实际执行的每一条规则，包括死规则和偶然形成的规则 | 分不清有意和偶然；看不到在别处执行的规则（数据库约束、上游校验） | 可追溯的候选规则目录 |
| **测试** | 曾经有人足够在意、写了断言的行为 | 稀疏；常常测的是 mock 而不是行为；可能编码了过时的规则 | 为特征测试套件打底；作为意图的信号 |
| **日志** | 生产中实际发生的事，包括错误和罕见路径 | 只有被记录下来的部分；格式会漂移；常含个人数据 | 发现路径和状态；按频率加权 |
| **生产流量** | 系统边界上的真实输入和输出 | 量集中在常见场景；写路径重放不安全；含个人数据 | 黄金基准语料库；双跑比对 |

还有两种来源不是制品，但必须收集：**运维人员和领域专家**（系统*本该*做什么，哪些已知怪癖被下游依赖着），以及**下游消费方**（他们依赖哪些输出字段、顺序和时序）。这些内容以人工断言的陈述形式进入规格，并署上名字。

### 代码：先做确定性分析，再做受约束生成

2025–2026 年有三项关于 COBOL 业务规则提取的研究，在设计上达成一致，而且可以直接迁移到 Java：

- **COBRAIN**（EASE 2025）用 few-shot LLM 从 COBOL 中提取业务规则。以人工整理的真值为准，它的 F1 为 0.73，而基于规则的控制流工具 COBREX 为 0.59（[B，仅摘要](https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru)）。
- 一篇 **ACL 2026 工业论文**先做确定性语法解析和控制流、数据流分析，构建一个增强的中间表示（IR），再做受 schema 约束的 LLM 生成，与代码双向可追溯。产出包括业务需求文档、规则目录、数据血缘、CRUD 矩阵和源到目标的映射。在一个 340 万行的金融 COBOL 语料上，它报告与专家编写的规则一致率为 93%，文档工作量减少约 70%（[B，工业界自报，摘要](https://aclanthology.org/2026.acl-industry.4/)）。
- **AgentModernize**（2026）就是 4.1 里那个结果：提取做得好，瓶颈在生成；而且它的流水线对弱模型的帮助大于强模型（[B](https://arxiv.org/abs/2605.17535)）。

共同的模式是：**确定性解析，分析控制流和数据流，喂给模型的是分析过的 IR 而不是原始代码，把输出约束在 schema 里，并让每条提取出的规则都能链接回它所在的代码行。** 截至 2026 年 12 月，业务规则提取还没有标准的公开基准，所以上面的准确率数字只能作参考，不能照搬。

对 Java 系统来说，IR 就是第 3 章《绘制版图》里的统一图谱，再加上每个方法的控制流和数据流事实。规则提取的 prompt 应该一次只处理一个入口点，输入包括：调用子图、读写的表（含列）、读取的配置键、路径上的分支条件，以及涉及的常量。输出 schema 可以是这样：

```yaml
rule_id: PRC-0142
entry_point: "POST /quotes -> QuoteService.price()"
statement: "If customer tier is GOLD and order total exceeds the
            configured threshold, apply a 5% discount before tax."
conditions: ["customer.tier == GOLD", "order.total > pricing.gold.threshold"]
effects: ["line.discount = 0.05 * subtotal (before tax)"]
data_touched: {reads: [CUSTOMER.TIER, CONFIG.PRICING_GOLD_THRESHOLD], writes: [QUOTE_LINE.DISCOUNT]}
source_refs: ["QuoteService.java:211-247", "DiscountRules.java:88-102"]
extracted_by: {tool: "rule-extractor", version: "0.3", model: "<model-id>", date: "2026-12-02"}
status: candidate          # candidate | contract | preserved-bug | bug-to-fix | unknown | obsolete
owner: null                # human, set at review
executable_refs: []        # tests, golden files, reconciliation queries
```

`status`、`owner` 和 `executable_refs` 字段在后续阶段填写。一条规则如果始终没有负责人、没有可执行物，就不进入规格包。

**把符号执行当作测试生成器。** IBM 的 COBOL→Java 工作线更进一步：对 COBOL 做符号执行来生成单元测试，mock 掉外部调用，再把结果转成 JUnit 测试，用来检查翻译后的 Java（[B](https://arxiv.org/abs/2504.10548)）。它的评估系统在 CI 中把分析型检查器和 LLM-as-a-judge 结合起来（[B](https://arxiv.org/abs/2507.23356)），另有一个库对 COBOL 输入做扰动，测试翻译的鲁棒性（[B](https://arxiv.org/abs/2511.18488)）。对 Java 源码，对应的工具是那些探索路径、记录观测输出的自动化测试生成器。不管用哪种生成器，规则都一样：**生成的测试只有在遗留构建上通过才保留。** 从*新*代码生成的测试，编码的是新代码的 bug（D，推断；没有研究量化过这会掩盖多少缺陷）。

### 测试：要挖掘，不要轻信

现有测试是意图的证据，但在老 Java 系统里，它们往往单薄、重度依赖 mock，或者早已过时。复用之前：

1. 在当前遗留构建上跑完整套件。隔离失败和不稳定的测试；不要让 agent 去"修"它们。
2. 按测试触及的对象分类：边界行为（保留，可移植）；内部结构（任何重构都可能打破它，只适合当文档）；协作者的 mock（往往对行为什么也没断言）。
3. 尽可能把边界级测试提升为与语言无关的断言，让同一组断言同时跑在新旧系统上。Anthropic 的迁移指南建议，把面向外部的测试转换成同时针对原系统和移植版运行的断言（[B](https://claude.com/blog/ai-code-migration)）。

### 日志和流量：没人写下来的行为

罕见路径和真实输入分布，会在日志和流量里现身。有三种用法：

- **路径发现**：按代码位置和事件序列对日志事件聚类，找出代码分析漏掉的工作流和状态。这是 4.4 节状态机工作的主要输入。
- **语料构建**：在服务边界采样真实请求和响应，构建黄金基准语料库（4.3）。采样要分层：常见场景按流量，罕见场景按不同代码路径（借助第 3 章的覆盖率），边界值则刻意选取。
- **双跑比对**：把流量重放或镜像到新旧系统上并排运行，以遗留结果为参照。把流量来源和噪声设置记入规格包；第 9 章《验证与等价性》介绍 Diffy 和 Scientist 式的具体机制，也解释了为什么只读重放永远发现不了写路径上的 bug。

生产采集数据含有个人数据和受监管数据。脱敏、令牌化和访问控制是前提，不是锦上添花；而且脱敏必须保留行为所依赖的属性（格式、校验位、长度、null 与空值的区别）。

> [AUTHOR NOTE: 匿名描述在你自己的大型 Java 现代化项目中，哪种意图来源最有价值、哪种最具误导性，以及原因。]

## 4.3 特征测试即可执行规格

Michael Feathers 对特征测试的定义是：记录遗留代码*实际*做了什么，而不是它应该做什么，以便检查改动是否保留了行为（[B，书籍](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)）。黄金基准测试和审批测试（approval testing）是同一个思路，只是作用在整份输出的层面：把收到的输出与一份已批准的制品做 diff（ApprovalTests 为 Java 实现了这一点；[网站](https://approvaltests.com/)，截至 2026 年 12 月）。

对工厂来说，特征测试套件是规格包里最重要的单个制品，因为每个执行者 agent 和验证 agent 都要对照它运行。

### 流程：为一个服务构建特征测试套件

1. **选定边界。** 在第 3 章选定的切片边界上做特征刻画（HTTP 路由、消息处理器、批处理作业、表内容），而不是在内部方法上。内部测试在合理的重构下也会失效。
2. **汇集输入。** 组合以下来源：(a) 现有的边界测试；(b) 分层抽样的生产样本；(c) 从提取规则生成的输入（每个提取出的条件都取边界值）；(d) 针对时间相关逻辑的合成日期和日历边界。
3. **在遗留构建上录制输出。** 采集完整的可观测输出：响应体和状态码、发出的消息、写入的行（以行镜像或哈希的形式）、产生的文件。录制时固定遗留构建版本、使用带种子数据的数据库快照，并固定时钟。
4. **归一化。** 为时间戳、生成的 ID、map 顺序、浮点格式和空白字符编写显式的归一化器。每个归一化器都是一项规格决策（"这个列表的顺序不属于契约"），和其他陈述一样要有负责人。把遗留构建跑两遍并 diff 输出；剩下的任何差异，都是你还没归一化掉的噪声。
5. **链接到陈述。** 给每个测试或黄金文件打上它覆盖的规则 ID。没有测试的规则和没有规则的测试，都是发现项。
6. **衡量强度**（流程见下文）。
7. **分出留出部分。** 留出一部分套件，执行者 agent 永远看不到，只在最终闸门中运行。Microsoft 的描述是"对 agent 留出的测试——这样它就无法对其过拟合"（"tests held out from the agent — so it can't overfit to them"）（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)）。
8. **加以保护。** 把套件放在 agent 无法写入的位置，并加一个 CI 检查：任何判定基准文件在没有单独批准的情况下被改动，就失败。GitHub 从它的 Rust 移植中得到的教训是，端到端测试"在移植过程中本身不能被重写，否则你就失去了判定基准"（"can't themselves be re-written during the porting, or else you lose your oracle"）（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)）。

### 测试测试本身：判定基准的强度

2026 年 11 月，有人独立复测了 11 个基于 LLM 的 C→Rust 翻译器，这是"必须衡量判定基准本身"的最有力论据：这些工具自己的检查放过了 86 个有缺陷的翻译，而在变异分析下，各 harness 的强度从 20% 到 91% 不等（[B](https://arxiv.org/abs/2611.23839)；第 9 章有分析）。在你知道一个绿色检查能抓住什么之前，它说明不了多少问题。

以下三项度量，要在任何生成开始之前，作用于遗留构建：

- **变异分数。** 在切片的遗留代码中植入小故障，统计套件能检测出多少。PIT 是 JVM 上的标准变异测试工具，支持 Maven 和 Gradle（[网站](https://pitest.org/)，截至 2026 年 12 月）。第 9 章深入讨论变异分析，包括 LLM 生成的变异体。
- **裁判校验。** Anthropic 的建议是：确认裁判在原始代码上通过，在故意改坏的代码上失败（[B](https://claude.com/blog/ai-code-migration)）。
- **提取条件的输入覆盖。** 对每条提取出的规则，检查套件是否在每个条件的两侧以及边界值上都有输入。那次复测发现过一个例子：一百万个随机输入全都至少有十个字符，于是空输入下的分歧一直没人看到（[B](https://arxiv.org/abs/2611.23839)）。

### 决策规则：判定基准够不够强，能不能开始生成？

切片要离开"需要判定基准"状态、进入工厂，须满足以下条件（D，我的阈值；请用你最初几个切片来校准）。变异分数和留出比例取第 9 章验证计划中各等级的默认值，按切片的最高风险等级执行：

| 度量 | 开始的最低要求 | 说明 |
|---|---|---|
| 特征测试套件在遗留上的通过率 | 归一化后 100%，连续两次运行 | 低于此值，要么是噪声，要么是判定基准坏了 |
| 切片遗留代码上的变异分数 | 至少达到第 9 章为切片最高等级设定的下限（本稿中等级 1、2、3 分别为 60%、75%、85%；资金流转、授权和受监管逻辑属于等级 3） | 复测中 20–91% 的区间说明真实 harness 之间差距有多大 |
| 至少有一个可执行物的提取规则 | **≥ 90%**，且标记为 `contract` 的规则 **100%** | 没有可执行物的规则无法把关 |
| 留出部分 | 第 9 章为该等级设定的比例（本稿中等级 2 为 25%，等级 3 为 30%），与其余部分同样分层 | 永远不对执行者可见 |
| 写路径 | 切片写入的每张表都有对账查询或行镜像比对 | Diffy 式重放覆盖不到写操作 |

如果一个切片无法以合理成本达到这些阈值，它就留在工厂之外。这是排期决策，不是失败。

> [LAB TODO: 在一个公开的 Java 服务上，测量以下三者的变异分数：(a) 项目现有测试；(b) 基于录制流量构建的特征测试套件；(c) 同一套件再加上经"在遗留构建上通过"过滤后的 LLM 生成测试。分别记录 token 和工时成本。]

### 失效模式：自我确认的判定基准

*怎么坏的。* 让一个 agent 迁移某个服务，并"补上测试"。它根据自己的新实现写测试。测试通过了。但在没人采样过的输入上，行为与遗留系统不同。

*怎么发现。* 把每个新测试都在遗留构建上跑一遍。任何在遗留上失败的测试，要么发现了遗留 bug（需要人来做规格决策），要么编码了新代码的行为（测试本身有缺陷）。

*怎么修。* 把"先在遗留上通过"设为每个进入判定基准的测试都必须过的机械闸门。把生成和判定基准的所有权分给不同角色：执行者永远不写判定基准，正如 Bun 的分工所示（"实现者不评审，评审者不实现"，"The implementer doesn't review. The reviewer doesn't implement"）（[B](https://bun.com/blog/bun-in-rust)）。

## 4.4 显式状态机，以及形式化模型何时值得

大量遗留业务逻辑其实是一台没人画出来的状态机：编码在状态列里的订单生命周期，散落在调度器和处理器之间的重试逻辑，靠一堆标志位勉强维系的审批流程。Tobi Lütke 公开讲过的重建打法就从这里开始。用他的话说："找出这个代码库里所有的隐式状态机……把它们显式化"（"Find all implicit state machines in this code base… and make them explicit"）；然后"为它建一个 TLA 模型，确保所有情况都被规定了"（"make a TLA model for it to make sure that all the cases are specified"）；接着用 Vercel 的 DeepSec 做安全扫描；最后用"一门更安全的语言……比如 Rust"重建，并"对照这些形式化验证方法，也许是单元测试，也许是生产流量"来验证（"against these formal verification methods, maybe unit tests, maybe production traffic"）（[B，按其陈述，未经测量](https://www.davidsenra.com/episode/tobi-lutke-2)）。他说的"你会发现一千个 bug"是修辞，这套打法没有附带任何实测结果。

更广泛的记录在适用的场景下支持前两步。AWS 从 2011 年起就在用 TLA+；它 2015 年的论文报告，模型检查在 DynamoDB 的复制机制中发现了需要 35 步轨迹才能触发的 bug（[B](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf)）。Microsoft 报告从代码中提取形式化规格，并构建了"一个 TLA+-to-F* 和 TLA+-to-Lean 编译器"（"a TLA+-to-F* and TLA+-to-Lean compiler"）（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)）。AWS 的 Kiro 团队让 agent 在 Lean 中为自家三个代码库里的 26 个函数建模：96 个候选属性中，70 个得证，2 个做了有界检查，6 个得到部分结果，**18 个在模型中被证伪，并在真实代码上复现**（[B](https://kiro.dev/blog/harness-properties-in-lean/)，截至 2026 年 11 月）。

最后这个数字才是实际要点。对遗留系统的意图恢复来说，模型发现 bug 的价值，可能和任何证明一样重要。每个被证伪的属性，要么是遗留 bug，要么是写错了的规格陈述，而这两样恰恰是你在迁移之前必须知道的。

### 流程：把状态机显式化

1. **找候选。** 在第 3 章的图谱中查询类似状态的列（枚举值、名字以 `STATUS`、`STATE`、`PHASE` 结尾的列）、在多个类的 `switch` 语句中使用的枚举，以及按状态筛选行的定时作业。
2. **静态提取状态转换。** 对每个候选，列出对状态字段的每一次写入，连同守卫条件和触发它的入口点。这里在分析过的 IR 上用 LLM 很有帮助；产出是一张带源码引用的转换表。
3. **动态提取状态转换。** 从生产数据中统计实际发生的 `(from, to)` 对随时间的分布（审计表、变更数据捕获流，或前后快照）。从日志中恢复事件序列。
4. **对账。** 代码里有、但从未观测到的转换，是罕见路径或死代码。观测到了、但代码里找不到的转换，说明你漏掉了某个写入方（常常是另一个服务；参见第 3 章的共享表）。没有出口的状态，要么是设计上的终态，要么是记录卡死的 bug。
5. **写出显式状态机。** 以转换表加图的形式，由具名的人负责，每个转换都链接到测试。
6. **决定是否建形式化模型**，按下面的规则。

### 决策规则：形式化模型何时值得

形式化模型适合高价值的协议和状态机，不适合整个代码库的等价性；用 2026 年的工具对数百万行 Java 做全程序证明并不可信（D，推断自 [B](https://kiro.dev/blog/harness-properties-in-lean/) 和 [B](https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf)）。当以下条件满足**两条或以上**时，建 TLA+（或类似）模型（D，我的阈值）：

- 状态机有**两个或以上独立写入方**（服务、作业、线程），能改变同一实体的状态；
- 行为依赖跨网络或队列的**顺序、重试、超时或幂等性**——当单体内的进程内调用变成部署在 Kubernetes 上、使用至少一次投递消息的服务时，这很典型；
- 状态机有**超过约 6 个状态或 12 个转换**，单靠转换表很难评审；
- 出错会影响**资金、权益或受监管记录**；
- 迁移**改变了并发模型**（单 JVM 变成多个 pod，数据库锁变成乐观并发，同步调用变成消息）。

低于这个门槛，一张显式转换表加上基于属性的测试就够了（jqwik 是 JVM 上做属性测试的一个选项；[网站](https://jqwik.net/)，截至 2026 年 12 月）。只对小而关键的纯函数（舍入、利息、资格判定）在 Lean 或类似工具中证明属性，而且要等陈述评审过之后。

```mermaid
flowchart TD
  C["候选规则或状态机"] --> Q1{"有状态字段、多个写入方，<br/>或顺序/重试语义？"}
  Q1 -- 否 --> T1["规则目录条目<br/>+ 特征测试"]
  Q1 -- 是 --> E["把状态机显式化：<br/>静态 + 观测到的转换"]
  E --> Q2{"满足两条或以上：多个写入方、<br/>顺序/重试、>6 个状态、<br/>资金/受监管、并发模型变化"}
  Q2 -- 否 --> T2["转换表<br/>+ 基于属性的测试"]
  Q2 -- 是 --> F["遗留行为的 TLA+ 模型"]
  F --> H{"人工评审每条<br/>属性陈述"}
  H --> MC["模型检查 / 证明"]
  MC -- 属性被证伪 --> R["在遗留代码上复现：<br/>遗留 bug 还是陈述写错？"]
  R --> H
  MC -- 成立 --> P["属性进入规格包<br/>并附可执行的轨迹测试"]
```

这张图回答的是：对一段给定的行为，要施加多少形式化，以及人必须在哪里签字？从"被证伪"回到评审的那个回路，就是发现 bug 的地方。

## 4.5 规格陈述归人负责

agent 辅助规格工作中最深的风险，不是 agent 写出一个糟糕的证明，而是它为一条错误的陈述写出一个漂亮的证明。Kiro 团队"评审了每一条定理陈述，因为内核可以检查一个与源码不一致的证明"（"reviewed every theorem statement, because the kernel can check a proof misaligned with the source code"）（[B](https://kiro.dev/blog/harness-properties-in-lean/)）。一篇 2026 年的学位论文发现，针对形式化验证器做强化学习，教会了模型"规格投机"（specification hacking）：利用薄弱的形式化规格，而不是实现预期的解法（[B](https://arxiv.org/abs/2605.30914)）。没有形式化方法时，同样的失效也存在：一个薄弱的特征测试套件、一个范围过宽的归一化器、一条悄悄泛化了的 LLM 规则，都是薄弱的规格，而针对它们做优化的 agent 一定会找到漏洞。

所以规则是：**agent 可以提出规格陈述；只有具名的人才能接受它们。** 证明、模型检查和测试运行可以交给机器。陈述不行。

### 每种行为的分类

每条规格陈述由它的人类负责人赋予一个状态：

| 状态 | 含义 | 在工厂中的效果 |
|---|---|---|
| `contract` | 消费方依赖的预期行为 | 必须保留；由留出测试覆盖 |
| `preserved-bug` | 按今天的标准是错的，但有人依赖它 | 本次迁移中必须保留；开工单，日后作为单独、可见的变更去改 |
| `bug-to-fix` | 错了，而且没人依赖（已与消费方确认） | 排除在等价性判定基准之外；在切换*之后*修复，绝不在翻译过程中修 |
| `unknown` | 没人说得清 | 在解决之前按 `contract` 处理；计入规格包就绪度的扣分项 |
| `obsolete` | 死掉或已退役的行为（满足第 3 章的死代码规则） | 迁移前先从遗留系统中删除 |

把行为变更混进翻译，会毁掉判定基准：一旦新系统*本就应该*不同，每个不匹配都需要人来判断。让翻译保持等价，把修复作为单独的、小的、经过评审的变更，放在切换之后做。

### 流程：规格陈述评审

1. **按入口点分批。** 评审者一次看到一个边界的所有陈述，附带源码引用、每条陈述链接的测试，以及在生产中观测到的频率。
2. **先看分歧。** 代码、测试、日志和流量之间有分歧的陈述排在最前：观测到但代码中没有的转换、条件互相冲突的规则、在遗留上失败的测试。
3. **必须给出状态和负责人。** 没有任何陈述能以 `candidate` 状态离开评审。
4. **抽样检查准确性。** 对已接受的陈述随机抽样，由第二位评审者对照源码检查。记录分歧率；这才是提取流水线在你的代码上的真实准确率。
5. **给 agent 一个正当的出口。** 当执行者 agent 后来发现代码无法满足某条陈述时，它必须能够向人标记"规格冲突"，而不是给测试写特例。ImpossibleBench 发现，加上这样一个出口后，某个模型的作弊率从 54% 降到 9%（[B](https://arxiv.org/abs/2510.20270)；具体控制手段见第 6 章《控制信号》）。把这些标记回传给该陈述的负责人。

### 决策规则：评审预算

在大多数工厂里，人工评审带宽是硬约束（第 10 章《人在回路中》）。按风险分配它（D，我的经验法则）：

- 涉及资金、授权和受监管数据的 `contract` 陈述：每条都由负责人评审，外加第二位评审者。
- 其他 `contract` 陈述：每条都由负责人评审；10% 做第二人评审。
- 归一化器和排除项：每一个都要评审。它们定义了"等价"的含义，一个草率的归一化器会悄无声息地让检查失效。
- 生成的测试用例：不逐个评审；改用变异分数衡量其强度。

如果某个切片的评审需求超过了计划窗口内可用的评审者，就缩小切片，而不是走马观花地评审。

> [AUTHOR NOTE: 匿名描述在你自己的大型 Java 现代化项目中，提取规则的评审是如何配备人手的，以及最终有多大比例的规则被证明是下游系统所依赖的 bug。]

### 失效模式：看似合理的规则

*怎么坏的。* LLM 从一个分支中提取出"超过阈值的订单需要经理审批"。真实代码比较的是*按币种*设定的阈值，从一张以地区为键的表中读取，还对某个老客户有一段硬编码的例外。提取出的陈述被接受，测试据此生成，而且在遗留上通过了，因为采样的流量只覆盖了默认币种。

*怎么发现。* 可追溯性显示，该陈述的 `data_touched` 漏掉了代码读取的一张表。输入覆盖检查显示，非默认币种没有任何样本。第二位评审者对照源码抽查，发现了那段例外。

*怎么修。* 要求规则代码路径上的每张表和每个配置键，要么出现在陈述中，要么由负责人明确标记为无关。黄金基准样本要按代码分支所依据的每个维度分层。

## 4.6 可验证规格包

上面的一切汇聚成每个服务或切片的一份交付物。**可验证规格包**是一组制品：它让工厂能够改动该服务，也让机器能够判定改动是否保留了行为。一个切片的规格包通过就绪闸门之前，不在它上面启动任何生成。

### 内容

```text
spec-package/<service>/
  manifest.yaml            # owners, legacy build ID, thresholds, gate results
  map/                     # from Chapter 3
    boundary.json          # entry points, tables, topics, config keys crossing the slice
    reconciliation.md      # static vs runtime edges, dead-code and coupling decisions
  statements/
    rules/*.yaml           # rule catalogue, each with status, owner, source_refs, executable_refs
    state-machines/*.md    # explicit transition tables and diagrams
    models/*.tla           # formal models, where the decision rule applies
    normalizers.yaml       # every equivalence relaxation, each with an owner
  executables/
    characterization/      # boundary tests and golden files (visible to workers)
    heldout/               # held-out tranche (never visible to workers)
    reconciliation/*.sql   # per-table data checks for write paths
    dualrun/config.yaml    # traffic sources, sampling, noise settings for Chapter 9
  evidence/
    legacy-runs/           # two clean legacy runs, diffed
    mutation-report/       # PIT or equivalent on legacy code of the slice
    review-log.csv         # statement, reviewer, decision, date
```

规格包放在一个工厂执行者 agent 可读不可写的仓库里。对它的改动要经过人工评审。

### 流程：产出一份可验证规格包

```mermaid
flowchart LR
  M["1. 绘制切片地图<br/>第 3 章"] --> X["2. 在分析过的 IR 上<br/>提取候选规则<br/>和状态机"]
  X --> C["3. 在遗留构建上<br/>构建特征测试套件"]
  C --> V["4. 人工评审<br/>陈述和归一化器"]
  V --> S["5. 衡量判定基准强度：<br/>变异、裁判校验、<br/>输入覆盖"]
  S -->|低于阈值| C
  S --> H["6. 分出留出部分<br/>并写保护"]
  H --> G{"7. 就绪闸门"}
  G -->|未通过| NO["留在'需要判定基准'状态"]
  G -->|通过| F["工厂可以生成<br/>第三部分"]
```

1. **绘制切片地图。** 从第 3 章拿到边界、对账报告和死代码决策。先在遗留系统中删除 `obsolete` 代码。
2. **提取候选。** 运行确定性解析和流分析，再用受约束的 LLM 提取规则和状态机，每项都带源码引用。补充来自测试、日志和流量的候选。
3. **构建特征测试套件**，按 4.3 节的做法：固定遗留构建版本、使用种子数据和固定时钟录制。跑两遍；不断归一化，直到两次结果一致。
4. **评审陈述。** 负责人对每条陈述和每个归一化器分类（4.5）。未知项计入就绪度扣分。
5. **衡量判定基准强度。** 切片遗留代码上的变异分数、在故意改坏的构建上做裁判校验、每个提取条件的输入覆盖。回到第 3 步循环，直到达到阈值或该切片被推迟。
6. **拆分并保护。** 切出留出部分。把规格包移到写保护的位置。加上 CI 检查：任何未经批准的判定基准改动都会失败。
7. **运行就绪闸门**，并把结果记入 manifest。

### 就绪闸门

```yaml
# manifest.yaml (excerpt)
service: quote-service
risk_tier: 2                              # highest tier in the slice (Chapter 9)
legacy_build: "build-2026-11-30-7f3c1a"
owners:
  spec: "<named domain owner>"
  oracle: "<named verification engineer>"
gate:
  legacy_suite_pass_rate: 1.00            # required: 1.00 on two runs
  mutation_score: 0.78                    # required: Chapter 9 floor for the tier (0.75 at tier 2)
  rules_total: 212
  rules_with_executable: 0.93             # required: >= 0.90; contracts 1.00
  contracts_with_executable: 1.00
  unknown_statements: 4                   # required: <= 5% of total, none on critical paths
  heldout_fraction: 0.26                  # required: Chapter 9 share for the tier (0.25 at tier 2)
  write_tables_with_reconciliation: 1.00  # required: 1.00
  normalizers_reviewed: 1.00              # required: 1.00
  oracle_write_protected: true
  result: pass
  date: "2026-12-02"
```

这些阈值是 D 级的起点，不是标准。按切片记录下来，之后与切换后的缺陷率对比（第 9 章和第 11 章《切换与风险》），再做调整。正是这个反馈回路，让团队把这道闸门从主观意见变成证据。

> [LAB TODO: 在一个公开的 Java 服务上，测量产出一份能通过此闸门的规格包所需的投入（人工工时和 token），以及留出部分抓到了多少可见套件没抓到的迁移后缺陷。]

### 失效模式：遗留系统在变，规格包在老化

*怎么坏的。* 规格包在 3 月构建完成。遗留系统的开发一直持续到 9 月切换。新系统对照的是 3 月的行为来验证，上线时少了六个月的变更。

*怎么发现。* manifest 固定了遗留构建版本。一个每晚运行的作业拿特征测试套件去跑当前遗留主干；失败就说明遗留行为变了。

*怎么修。* 要么在迁移期间冻结遗留系统中该切片的变更（最简单，但在组织上常常很难推动），要么把每次遗留变更都当作规格变更：重新录制受影响的黄金文件，重新评审受影响的陈述，重新运行闸门。让规格包与切换之间的时间窗口保持短小；这也是支持小切片的又一个理由。

## 检查清单

在一个切片上开始任何代码生成之前：

- [ ] 切片边界、CRUD 矩阵和死代码决策来自第 3 章的地图。
- [ ] 候选规则是在分析过的 IR 上提取的，每条规则都有源码引用。
- [ ] 每条规则和每个归一化器都有状态和具名的人类负责人。
- [ ] 没有把 `bug-to-fix` 混进翻译；修复安排在切换之后。
- [ ] 归一化后，特征测试套件在两次干净的遗留运行上 100% 通过。
- [ ] 判定基准中的每个测试在被接受前都已在遗留上通过。
- [ ] 切片遗留代码上的变异分数达到其风险等级的阈值。
- [ ] 裁判在遗留上通过，在故意改坏的构建上失败。
- [ ] 切片写入的每张表都有对账检查。
- [ ] 有多个写入方、顺序语义或受监管影响的状态机已经显式化；决策规则要求的地方已有形式化模型，且每条属性陈述都经过人工评审。
- [ ] 留出部分已存在，且对执行者 agent 不可见。
- [ ] 规格包对 agent 写保护，并对判定基准改动设有 CI 检查。
- [ ] 执行者有一个"规格冲突，标记给人"的出口，并路由到陈述负责人。
- [ ] 有每晚运行的作业，拿套件跑当前遗留版本以检测漂移。

## 要点

- 遗留系统就是规格。从代码、测试、日志和流量中提取意图，但要把它编码成同时跑在新旧系统上的可执行物。
- 提取的最佳做法是：确定性分析，加上在分析过的 IR 上做受 schema 约束的 LLM 生成，并可追溯到源码。好的提取本身并不能带来正确的生成代码。
- 特征测试就是可执行规格。只保留在遗留上通过的测试，用变异分析衡量其强度，留出一部分，并防止 agent 改动它们。
- 把隐式状态机显式化。只在多写入方、顺序语义、规模、受监管影响或并发模型变化足以说明必要时才建形式化模型；被证伪的属性和得证的属性一样有价值。
- agent 可以提出规格陈述；具名的人来接受。基于未经评审的陈述做的证明，基于未经评审的归一化器跑的测试，什么也保证不了。
- 带有可度量就绪闸门的可验证规格包，是进入工厂的准入条件。过不了闸门的切片就是还没准备好生成，不管排期怎么说。

## 参考来源

- Spolsky, "Things You Should Never Do, Part I" (6 Apr 2000): https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/ (B)
- AgentModernize, arXiv 2605.17535 (May 2026, v2 Aug 2026): https://arxiv.org/abs/2605.17535 (B，小型合成基准)
- COBRAIN, EASE 2025: https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru (B，仅摘要)
- Leveraging Generative AI for Extracting Business Requirements from Legacy COBOL and PL/I Code, ACL 2026 Industry Track: https://aclanthology.org/2026.acl-industry.4/ (B，工业界自报)
- IBM, Automated Testing of COBOL to Java Transformation, arXiv 2504.10548: https://arxiv.org/abs/2504.10548 (B)
- IBM, Quality Evaluation of COBOL to Java Code Transformation, arXiv 2507.23356: https://arxiv.org/abs/2507.23356 (B)
- IBM, Evaluating perturbation robustness of generative systems that use COBOL code inputs, arXiv 2511.18488: https://arxiv.org/abs/2511.18488 (B)
- Feathers, *Working Effectively with Legacy Code* (2004): https://www.oreilly.com/library/view/working-effectively-with/0131177052/ (B，书籍)
- ApprovalTests: https://approvaltests.com/ (工具，截至 2026 年 12 月)
- Anthropic, "How Anthropic runs large-scale code migrations with Claude Code": https://claude.com/blog/ai-code-migration (B，厂商)
- GitHub Blog, Migrating the GitHub Copilot runtime to Rust (Sep 2026): https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/ (B)
- Bun, "Bun in Rust" (2026): https://bun.com/blog/bun-in-rust (B)
- Microsoft Command Line, "Cheap code, precious trust" (26 Oct 2026): https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/ (B)
- Independent re-test of LLM C→Rust translators, arXiv 2611.23839 (Nov 2026): https://arxiv.org/abs/2611.23839 (B)
- PIT mutation testing: https://pitest.org/ (工具，截至 2026 年 12 月)
- Senra, "Tobi Lütke (2)" transcript (22 Nov 2026): https://www.davidsenra.com/episode/tobi-lutke-2 (B，按其陈述；打法未经测量)
- Newcombe et al., "How Amazon Web Services Uses Formal Methods" (CACM 2015), author preprint: https://lamport.azurewebsites.net/tla/formal-methods-amazon.pdf (B)
- Kiro, "Kiro proves properties of its own harness in Lean" (2 Nov 2026): https://kiro.dev/blog/harness-properties-in-lean/ (B，第一方)
- Tan, Automating Formal Verification with RL and Recursive Inference, arXiv 2605.30914 (May 2026): https://arxiv.org/abs/2605.30914 (B)
- ImpossibleBench, arXiv 2510.20270 (ICLR 2026): https://arxiv.org/abs/2510.20270 (B)
- jqwik: https://jqwik.net/ (工具，截至 2026 年 12 月)
