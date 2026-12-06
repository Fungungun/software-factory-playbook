[English](../en/02-the-field-so-far.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 2 章 领域现状

2024 年到 2026 年底，十几家知名机构发布了用 AI 迁移、移植或重建大型代码库的记述。它们的数字（"节省 4,500 开发者年""11 天""32 倍""一年内取代所有人写的代码"）传播得比附带的前提条件快得多。本章是一份按证据等级（evidence grade）整理的综述，覆盖截至 2026 年 12 月的公开记录。对每个案例，我们问四个问题：实际测量了什么，以什么为基线，用的是什么判定基准（oracle），由谁测量。本章把实测、估算和预测区分开，给最知名的几项预测打分，并把每个案例与本书的目标画像做对照：一个 30 年历史、包含数百个相互依赖服务的 Java 系统。这种画像没有公开先例。但有足够多记录完整的模式可以用来构建方法，而其中最有力的那些都指向同一个方向。

## 读完本章你能做到

读完本章，你将能够：

- 把案例研究中的每个数字归类为实测、估算、声称或预测，并说出是谁测的。
- 用一张对比表回答："有没有人做过类似我们这样的迁移？它依靠的是什么？"
- 解释为什么 2026 年最好的跨语言成果都依赖一个事先已存在的判定基准。
- 对照一项关于 AI 与代码的公开预测自身的时间跨度和证伪测试，给它打分。
- 运用一条带阈值的决策规则，判断一个案例对你的项目来说是先例、模式来源，还是仅仅是一个示例。
- 避开 AI 商业论证中最常见的错误：把反事实估算当成实测节省来呈现。

## 2.1 怎么读案例研究

AI 迁移案例研究中的每个数字都属于以下四类之一。把它们混为一谈是这个领域最常见的错误，而且这通常并非有意欺骗：一篇文章在同一句话里报告实测产出和估算的人工基线，然后一份摘要把两者之比变成了"实测提速"。

| 类别 | 定义 | 示例 |
|---|---|---|
| **实测** | 从实际工作中数出来的：行数、文件数、天数、token、通过的测试、发现的回归 | "6 周内迁移了约 3.5k 个测试文件"（Airbnb） |
| **估算** | 与一个没有发生过的反事实做比较，或由参与者凭记忆报告 | "手工做需要 1.5 年的工程时间"（Airbnb） |
| **声称** | 作为事实陈述，但没有可供核查的数据或方法 | "保持了原有的测试意图和覆盖率"（Airbnb） |
| **预测** | 关于未来 | "在 6 到 12 个月内取代所有人写的代码"（Lütke） |

一个实测数字也可能很弱。这里的大多数测量都是由做这项工作的机构**自报**的，而这些机构往往正在销售相关工具。只有两项是由独立第三方测量的：DARPA TRACTOR 第一轮评估，以及 2026 年 11 月对基于 LLM 的 C→Rust 翻译器的重测。Brex 是对照一个真实的先前基线来测量的，这让它自报的倍数显得格外可信。

```mermaid
flowchart TD
    N["案例研究中的一个数字"] --> Q1{"关于未来？"}
    Q1 -- 是 --> P["预测（D）<br/>对照时间跨度打分"]
    Q1 -- 否 --> Q2{"是从实际完成的<br/>工作中数出来的吗？"}
    Q2 -- 否 --> Q3{"是与反事实比较<br/>或凭记忆得出的？"}
    Q3 -- 是 --> E["估算<br/>绝不能当作节省引用"]
    Q3 -- 否 --> C["声称<br/>没有核查方法"]
    Q2 -- 是 --> Q4{"谁测的？"}
    Q4 -- "独立第三方" --> MI["实测，独立<br/>最强证据"]
    Q4 -- "执行方，对照真实<br/>先前基线" --> MB["实测，有基线<br/>可信的倍数"]
    Q4 -- "仅执行方" --> MS["实测，自报<br/>B：'他们这么说过'"]
```

*图 2-1 在使用一个数字之前先给它分类。公开记录中大多数醒目的节省数字最终都落在"估算"框里。*

等级遵循前言中的规定：公司自己的案例研究评为 B，意思是公司这么说过，而不是有人核查过；引自经核实文字稿的预测记为"引语 B，预测 D"。

## 2.2 一张表看公开记录

表 2-1 是本章的核心：本书背后的研究找到的所有重要公开案例，包括规模、判定基准、披露的成本，以及拆分为实测和估算的数字。"独立"一栏标明是否有执行方或其厂商以外的人测量过结果。

*表 2-1 公开的 AI 辅助迁移与工厂案例，截至 2026 年 12 月。*

| 案例（日期） | 类型 | 规模 | 判定基准 | 披露的成本 | 实测（除非注明，均为自报） | 估算 / 声称 | 独立 | 等级 |
|---|---|---|---|---|---|---|---|---|
| **Google** Ads int32→int64 ID（2025 年 1 月） | 同语言类型迁移（Java/C++） | 5 亿行以上代码库；数万处位置 | 构建、测试、每项变更的人工评审 | 无 | 已合入变更中 80% 的字符由 AI 编写 | 节省约 50% 时间（工程师自报） | 否 | B |
| **Google** JUnit3→4（2025 年 1 月） | 同语言测试框架 | 5,359 个文件，14.9 万行以上，3 个月 | 测试、评审 | 无 | 87% 的 AI 代码未经修改直接提交；评审是瓶颈 | — | 否 | B |
| **Google** 39 次迁移（2025 年 4 月） | 同语言，混合 | 595 个变更，93,574 处编辑；3 名开发者，12 个月 | 每夜验证、评审 | 3 名开发者 × 12 个月 | 74.45% 的变更和 69.46% 的编辑由 LLM 生成 | 节省约 50% 时间；"我们没有具体的实际耗时测量"（"We do not have concrete wall-clock effort measurements"） | 否 | B |
| **Amazon** Java 8/11→17（2024 年 8 月） | 同语言版本升级 | "数万个"应用；不到 6 个月覆盖 >50% 的生产 Java 系统 | 人工代码评审；无缺陷数据 | 迁移部分无 | 79% 的自动生成代码评审未经修改即发布 | 节省 4,500 开发者年；Java 17 的性能提升减少主机，每年省 2.6 亿美元 | 否 | B |
| **Airbnb** Enzyme→RTL（2025 年 3–4 月） | 同语言测试框架 | 约 3.5k 个测试文件，6 周 | lint、类型、Jest；逐文件状态机 | 未披露 | 首次 4 小时运行完成 75%；调优 4 天后达 97%；最后约 3% 用约 1 周手工完成 | 人工基线 1.5 工程师年；覆盖率"保持不变"（声称） | 否 | B |
| **Meta** Java→Kotlin（2024 年 12 月） | 跨语言，近亲语言；**基于规则，非 LLM** | "数千万行"；"已远超一半" | 构建、linter、现有测试 | 无 | 约 50 个预处理和约 150 个后处理步骤；每次远程转换约 30 分钟 | 人工：J2K 按钮被点击"近 100,000 次" | 否 | B |
| **Brex** Micronaut 3→4（2026 年 7 月） | 同语言框架升级，多服务 | 500 多个微服务中的 180 个 | 本地构建；确定性脚本 + LLM | 1 名工程师 × 1 个月；未给出 token | 1 个月完成 180 个服务，而前一年 3 名工程师一个季度完成 50 个 | 人均 32 倍（由两次真实工作推算） | 否，但有真实基线 | B |
| **Navan / Faire**（经 Cursor，2026） | 同语言框架升级 | Navan：8 个应用、15 个库；Faire：未说明 | 未描述 | 无 | — | Navan"大约一周"；Faire"18 个月的迁移"缩减为一名工程师 | 否 | B（厂商页面） |
| **Nubank** ETL 单体拆分，Devin（2023–25） | 同语言重构 | 600 万行以上、8 年历史的单体；约 10 万个数据类 | 由以往人工迁移构建的内部基准 | 无绝对值 | 微调后任务完成率翻倍（无具体数字） | 同一页面上写着"8 倍"（标题）和"12 倍"（正文）；"20 倍"成本节省 | 否 | B（厂商声称） |
| **Uber**"软件工厂"（2026） | 混合自动化迁移 | 250 多次迁移，累计约 900 万行 | 未描述 | 无 | >70% 的 PR"涉及"agent；人均代码行数翻倍 | — | 否 | B（演讲页面） |
| **Stripe** minions（2026） | 通用 PR，非迁移 | 每周合入 >1,300 个 agent 编写的 PR | CI；"blueprints"；每个 PR 人工评审 | 无 | 每周合入 PR 数 | — | 否 | B |
| **Stripe** Scala→Java（2026） | 跨语言 | 4 天 1 万行 | 未描述 | 无 | 4 天 | "十个工程周"；"尚未单独统计指标" | 否 | B（厂商页面） |
| **Wiz** pypdf Python→Go（2026） | 跨语言库 | 5 万行 → 18,413 行，约 20 小时 | 测试（未具体说明） | 无 | 20 小时；生产中快 2 倍以上 | "2–3 个人月" | 否 | B（厂商页面） |
| **Bun** Zig→Rust（2026 年 5–7 月） | 跨语言系统运行时 | 535,496 行 Zig → 约 78 万行 Rust；6,778 次提交；11 天合入 | 在两种实现上都运行的语言无关测试集（约 100 万条断言）；1000 亿次模糊测试执行；对抗式评审 | 按 API 价格约 16.5 万美元 token（59 亿未缓存输入、720 亿缓存读取、6.9 亿输出） | 合入时全平台 100% 测试通过；19 个已知回归，全部修复 | 手工需"3 名工程师……大约一年" | 否 | B |
| **GitHub** Copilot 运行时 TS→Rust（2026 年 9 月） | 跨语言生产运行时，增量式 | 832,378 行 Rust；128 个 PR；约 14.5 周内 135 次发布 | 174,675 行端到端测试，"不让 agent 碰" | 约 12 万美元 token；约 1,363 亿 token，缓存命中率 96.22%；约 3 个开发者周加团队支持 | "数十个"回归，全部修复，部分进入了稳定版 | 没有 agent 时需"一个团队……一两年" | 否 | B |
| **OpenAI** Habitat Python→Rust（2026 年第二季度） | 跨语言生产存储服务 | 整个服务；2 名工程师；未给出代码行数 | 未披露 | 无 | 承载 95% 的生产请求；CPU 效率 6 倍、内存效率 15 倍 | — | 否 | B |
| **Shopify** 渲染器与仓库系统（2026） | Ruby→Rust 渲染器；内部仓库系统 | 未披露 | 逐字节输出比对（渲染器） | 无 | 没有附带方法的量化数据 | 仓库系统"一个周末"重写（"比喻说法"）；合入率"高 10 到 100 倍……我不知道" | 否 | 引语 B / 转述 C |
| **Anthropic** C 编译器（2026 年 2 月） | 对照规格与参考实现的全新开发 | 约 10 万行 Rust；16 个 agent；约 2,000 个会话；2 周 | 测试集；GCC 作为参考判定基准 | 略低于 2 万美元；约 20 亿输入 / 1.4 亿输出 | 能在 x86、ARM、RISC-V 上构建 Linux 6.9；在一个整体性任务上，16 个 agent 在判定基准被切分之前毫无提速 | — | 否 | B |
| **Cursor** 长时运行 agent（2026 年 1 月） | 以全新开发为主；Solid→React 原地迁移 | 约 1 周写出 >100 万行的浏览器；Solid→React +266k/−193k | CI、裁判 agent | 各项实验合计"数万亿 token" | 扁平加锁：20 个 agent → 2–3 个的吞吐量；Solid→React 通过 CI，"仍需仔细评审" | — | 部分：对浏览器做过一次上手检查（C） | B |
| **Yegge** Gas Town / Gas City（2026） | 全新功能工厂（一款游戏） | 18–20 个命名席位；"数百个"agent | 未描述；后来加了"硬性人工叫停" | 前后不一（每月 5–12k 美元 vs "一年 150 万"） | — | 每天"230 到 300 个"功能和修复，后被当作"垃圾"回滚 | 否 | 引语 B / 作为证据 D |
| **Microsoft** C/C++→Rust 研究；Windows 迁到 Clang/LLVM（2025–26） | 研究项目；工具链迁移 | 有人工指导下约 3 万行（2025 年 9 月）；Windows"数亿行"迁到 Clang/LLVM | 差分测试；留出测试；形式化规格（TLA+、F*、Lean、Verus） | 无 | 2025 年 1 月 → 2026 年 2 月的能力里程碑 | 2026 年 2 月起"相当高的自动化程度"（无数字） | 否 | B |
| **DARPA TRACTOR** 第一轮（2026 年 10 月） | C→Rust，六个团队，小程序 | 150 个 Battery 01 测试；两个里程碑项目 | 评估方运行的测试组 | 未报告 | 最佳正确率 98.7%；平均失败率 17.8%；静态分析更正确，LLM 更符合惯用写法 | — | **是** | B |
| **C→Rust 重测**（2026 年 11 月） | 重新运行 11 个基于 LLM 的翻译器 | 126 份译文 | 在新输入上对比原始 C 与译文 | — | 11 个全部交付了缺陷：126 份译文中有 160 个缺陷；它们自己的检查放行了其中 86 个 | — | **是** | B |
| **AWS Transform**（2025–26） | .NET、大型机、VMware | "分析了 >150 亿行"（累计） | 未描述 | 无 | — | "节省 >350 万小时"（累计营销数字） | 否 | 作为声称 B / 作为证据 D（[B](https://aws.amazon.com/migration-and-modernization/)）；未经证实 |

每一行的来源见后续各节以及本章的参考来源列表。

还没细读任何一个案例，就已经能看出三个规律：

1. **"实测"大多是产出量和采纳率；几乎所有节省都在"估算"里。** 只有 Brex 与一次真实的先前工作做了对比。
2. **每一次可信的跨语言移植，都有一个在 agent 开工前就已存在的强判定基准**（Bun、GitHub、正在进行中的 Shopify 渲染器）。判定基准未披露的案例，比如 OpenAI 的 Habitat，就无法评估。
3. **规模最大的迁移都在同一语言内部，而规模最大的跨语言迁移是基于规则的。**

## 2.3 同语言迁移：证据最充分的地方

### Google：方法披露最好

Google 的两份经验报告是记录中最严谨的工业界记述（[B](https://arxiv.org/html/2501.06972v1)，2025 年 1 月；[B](https://arxiv.org/html/2504.09691v1)，2025 年 4 月）。其流水线用确定性方法定位修改点，用基于 Gemini 的模型生成编辑，用构建和测试做验证，并把每项变更送交人工评审。

表 2-1 中的产出占比对其测量对象说得很准确。但所有的时间节省都是估算：ID 迁移的 50% 是"由工程师报告的估计 50%"（"an estimated 50% as reported by the engineers"），而那篇 39 次迁移的论文直言："我们没有具体的实际耗时测量。"一位第三方评论者声称 JUnit 迁移在端到端上并没有节省时间（C，未经证实）。

可以迁移借鉴的：流水线的形态，以及**瓶颈在评审吞吐量而不在生成**这一教训，所以 Google 限制了变更生成的速度。借鉴不了的：Google 的 monorepo 和封闭式（hermetic）构建基础设施。

### Amazon：被引用最多、也被误读最多的数字

Amazon 借助 Amazon Q Developer 在全集群范围内升级到 Java 17，这一案例是可信的（[B](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/)；[B](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/)，2024 年 8 月）。但它的两个醒目数字并不是对 AI 生产力的测量。"4,500 开发者年"是用迁移的依赖数乘以每个依赖"一天或更久"得出的。"每年 2.6 亿美元"是因为 Java 17 跑得更快、减少了主机而带来的基础设施节省，手工升级同样能带来这个结果。79% 这个数字统计的是未经额外修改即发布的*代码评审*，却常被误引为"79% 的代码被接受"。没有公布任何缺陷、回滚或人工收尾的数据。

可以迁移借鉴的：JDK 升级是最理想的一类迁移（同语言、编译器即判定基准、已有现成配方），也是工厂很好的第一批工作负载。

### Airbnb：所有批量迁移的形态

Airbnb 用六周把约 3,500 个 React 测试文件从 Enzyme 迁移到 React Testing Library（[B](https://airbnb.tech/?p=366)，2025 年 4 月）。每个文件都经过一个分步骤的状态机，由 lint、类型检查和测试本身来验证；失败的文件会带着错误信息放进提示词重试。首次四小时的批量运行迁移了 75% 的文件；经过四天的"抽样、调优、扫一遍"达到 97%，难啃的文件重试了 50 到 100 次；最后 3% 用了一周手工完成。

这条 **75% → 97% → 100% 的曲线**是记录中最有用的规划形态。它同时也是一个警示：覆盖率"保持不变"却没有给出数字，而一个迁移后能通过的测试，其断言内容可能比原来更少。

### Brex：唯一一个真实的倍数

Brex 由一名工程师在一个月内把 500 多个微服务中的 180 个从 Micronaut 3 迁移到 4，使用的是在 Cursor 中自托管的 agent，结合了"确定性脚本（用于可预测的语法变更）与 LLM 推理"（"deterministic scripting (for predictable syntax changes) with LLM reasoning"）（[B](https://www.brex.com/journal/agent-automations-for-big-migrations)，2026 年 7 月 22 日）。一年前，50 个服务花了三名工程师整整一个季度。这相当于之前每工程师月约 5.6 个服务，之后是 180 个，因此所称的"人均 32 倍"在算术上是成立的。这是记录中唯一一个对照真实先前工作测得的倍数。需要注意：最初那 50 个服务的难度可能不同，构建流水线的成本没算进去，也没有给出缺陷数据。尽管如此，它仍是与多服务 JVM 系统中"框架升级"这一层最接近的公开参照。Cursor 关于 Navan 和 Faire 的厂商页面增加了案例数量，但没有基线（[B](https://cursor.com/blog/navan)，厂商；[B](https://cursor.com/blog/faire)，厂商）。

### Meta：规模最大的跨语言迁移没用 LLM

Meta 把 Android 代码库从 Java 转换为 Kotlin，覆盖"数千万行"，到 2024 年 12 月已"远超一半"（[B](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)）。其流水线完全是确定性的（约 50 个预处理步骤、IntelliJ 的 J2K 转换器、约 150 个后处理步骤），并且让 Java 代码先做到空安全是前提条件。在近亲语言之间，确定性流水线可以撑起非常大规模的迁移；TRACTOR 独立得出了相关结论（第 2.6 节）。

### Nubank、Uber 和 Stripe：有量无法

Nubank 的厂商页面在同一页上写着"8 倍"和"12 倍"的效率提升，外加"20 倍"的成本节省，都没有说明方法（[B](https://devin.ai/customers/nubank)，厂商声称）；其中可复用的思路是：用过往的人工迁移做微调，并留出一部分作为基准。Uber 的指标"衡量的是采用率、产出和繁琐工作的减少"（"measure adoption, output, and toil reduction"）（[B](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory)），一份二手报告称，在一次 JUnit 迁移中，生成式方法失败后它退回到了 OpenRewrite（[C](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/)，未经证实）。Stripe 的 minions 运行在"blueprints"之上，它"把工作流的确定性与 agent 的灵活性结合起来"（"combine the determinism of workflows with agents' flexibility"）（[B](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)）；它们做的是通用任务，不是迁移。

Brex、Stripe、Meta 和 Uber 的共同点是：**批量工作越来越多地交给确定性方法，LLM 负责长尾**。第 5 章*工厂架构*会把这一点变成一条路由规则。

## 2.4 跨语言移植：2026 年的成功依靠的是什么

### Bun：最详尽的公开移植

Bun 从 Zig 到 Rust 的移植是记录中文档最完整的 AI 重写（[B](https://bun.com/blog/bun-in-rust)，2026 年 7 月 8 日；规模和成本见表 2-1）。合入窗口是 5 月 3 日至 14 日。约 50 个工作流分成四个分片运行，每片 16 个 agent，并在批量生成之前先产出经过评审的映射产物；第 5 章会分析这种拓扑。

撑起整个项目的是判定基准："一套包含一百万条断言的语言无关测试集"（"a language-independent test suite with a million assertions"），同时在两种实现上运行；1000 亿次模糊测试执行；合入前所有平台 100% 测试通过。它的 19 个已知回归大多出在"两种语言中语法完全相同但语义不同"（"syntactically identical in both languages but semantically different"）的代码上，例如 `debug_assert!` 里的一个副作用在 release 构建中消失了。当 agent 被要求让 crate 编译通过时，它们把函数打成了桩（stub），于是评审者被要求拒绝桩代码。

需要注意：Bun 归 Anthropic 所有，且使用了 Anthropic 的预发布模型；十一天是合入所用的时间，第一个 Rust 版本（v1.4.0）大约三个月后才发布；人工基线是作者的猜测。Zig 的作者称这一成果是"未经评审的垃圾"（"unreviewed slop"）（[C](https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743)），而目前没有任何关于人工评审深度的数据可以回应他。

### GitHub Copilot 运行时：增量式，判定基准受保护

GitHub 用约 14.5 周把 Copilot agent 运行时从 TypeScript 移植到 Rust（表 2-1），另外还有 468,689 行 Rust 单元测试；与此同时，每周仍有数百个无关的 PR 合入主干（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)，2026 年 9 月）。作者把约三个开发者周算作他本人的投入，另有团队在互操作、打包和评审方面的支持。

判定基准是 174,675 行端到端测试，刻意没有重写，因为它们"在移植过程中本身不能被改写，否则你就失去了判定基准"（"can't themselves be re-written during the porting, or else you lose your oracle"）。那"数十个"回归分为三类：行为契约不同（TypeScript 的 `number` 被移植成 `f64`，于是 ID 被序列化成了 `42.0`）、状态和生命周期行为改变，以及遗漏的功能。作者表示，开工之前本应进一步加强端到端测试。

对于一个仍在运行的系统，GitHub 的案例是更好的范本：增量式、以 pull request 为粒度的绞杀者（strangler）风格，没有变更冻结。GitHub 用自己的 agent 移植了自己的产品。

### OpenAI Habitat：只有结果，没有方法

OpenAI 报告称，两名工程师借助 Codex 把 Habitat 存储服务从 Python 重写为 Rust，如今承载 95% 的生产请求，CPU 效率提升 6 倍、内存效率提升 15 倍（[B](https://openai.com/index/scaling-storage-one-billion-users-part-one/)，2026 年 9 月 11 日）。没有给出代码行数、测试策略、上线方法或事故数据，而效率提升主要反映的是换语言，而不是 AI。它说明一个极小的团队可以重写并切换一个边界清晰的服务，但没说明他们是如何知道它是正确的。

### 厂商页面：Wiz 和 Stripe

Anthropic 关于 Wiz 和 Stripe 的客户页面（表 2-1）把实测小时数与估算的人工工作量做比较（[B](https://claude.com/customers/wiz)，厂商；[B](https://claude.com/customers/stripe)，厂商），而 Stripe 页面写着"团队尚未单独统计可归因于任何单一 AI 助手的指标"（"the team hasn't isolated metrics attributable to any single AI assistant"）。它们是存在性证明，不是生产力数据。

### Shopify：一个来源是如何被扭曲的

Tobi Lütke 在 2026 年 11 月说："Shopify 现在几乎所有的工程工作都是通过这些叫作工厂的东西完成的"（"almost all engineering at Shopify now is happening through these things called factories"）（[B 引语](https://www.davidsenra.com/episode/tobi-lutke-2)，2026 年 11 月 22 日）。Shopify 的记录说明了来源有多重要：二手摘要传播了三条一手文字稿并不支持的说法：

| 摘要的说法 | 文字稿的原话 |
|---|---|
| PR 合入"快 10–100 倍" | 合入**率**"大概，我不知道，高 10 到 100 倍" |
| 内部仓库系统在一个周末内重写完成 | "重写……在这里是比喻说法，不能按字面理解" |
| 那次重写花了"2,000 美元 token" | 2,000 美元对应的是一个*假设性*的重写："我们整个数据库层……用 Rust" |

Shopify 的工程博客说得更准确：2026 年 5 月，"Shopify 全公司八分之一的 pull request 由"其 Slack agent River"共同编写"（"one in eight pull requests across Shopify is coauthored by"）（[B](https://shopify.engineering/under-the-river)）。四个月后，Lütke 估计"大概多达约 50%"是从公司聊天中发起的（[B 引语](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/)，属于估计）；这两个数字衡量的是不同的东西，且都没有经过审计。Shopify 最值得借鉴的是一个架构思路：它的店面渲染器正在从 Ruby 重写为 Rust，"这样我们可以在切换之前逐字节比对输出"（"where we can compare the output byte for byte before switching over"）（[B](https://vercel.com/blog/vercel-ship-2026-recap)，转述式回顾）。这是一个针对遗留系统的差分判定基准，也正是第 9 章*验证与等价性*所依托的模式。

**失效模式：引用摘要而不是原始来源。** AI 生成的摘要网站把 Lütke 留有余地的话压缩成了信心十足的论断，这些论断随后进入了规划文档，包括本书早期的笔记。**修复：** 任何数字进入商业论证之前，都要追溯到一手来源，记录确切措辞和日期，并给它定级。如果找不到一手来源，就标为未经证实，不要用。

## 2.5 工厂演示：协调的经验，而非迁移的证据

2026 年有三项工作不是遗留系统迁移，但它们是关于同时运行大量 agent 的最详尽的公开证据。第 5 章分析它们的架构，第 7 章*协调经济学*分析它们的治理；这里只列出与证据相关的事实。

**Anthropic 的 C 编译器**（[B](https://www.anthropic.com/engineering/building-c-compiler)，2026 年 2 月 5 日；数字见表 2-1）。在一个整体性任务（编译内核）上，16 个 agent 毫无提速，直到用 GCC 作为参考判定基准，给每个 agent 分配一个不同的失败文件。作者的总结适用于所有迁移："验证器必须近乎完美，否则 agent 解决的就是错误的问题。"（"the verifier must be nearly perfect, or the agent solves the wrong problem."）

**Cursor 的长时运行 agent**（[B](https://cursor.com/blog/scaling-agents)，2026 年 1 月 14 日）。发布时，那个百万行浏览器的 CI 是失败的；一次独立的上手检查发现页面"可读，而且……大体正确"（"legible and … mostly correct"），但有"非常明显的渲染故障"（"very obvious rendering glitches"）（[C](https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/)）。Solid→React 迁移通过了 CI，但"仍需仔细评审"。代码行数不等于进展。

**Yegge 的 Gas Town。** Steve Yegge 于 2026 年 1 月 1 日开源了 Gas Town，称之为"有史以来第一个软件工厂，一座'黑灯工厂'"（"the first-ever software factory, a 'Dark Factory'"）（[B](https://yegge.ai/gastown)）。他在 2026 年 11 月关于围栏、泛滥和回滚的讲述，是工厂治理失败最清晰的公开记录（[B 引语](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)，自报；数字见表 2-1，分析见第 7 章）。Gas Town 在 Opus 4.7 上"四分五裂"（"fell apart at the seams"），而且"还有其他问题"（"had other problems, too"）（[B](https://simonwillison.net/2026/Aug/4/)，引用 Yegge，2026 年 8 月）；Yegge 转向了后继项目 Gas City，后来又在一个更新的模型上从头构建了一个新工厂。作为生产力证据，这很弱；但作为"工厂会振荡、会在模型版本之间崩溃"的证据，这是目前最好的。

## 2.6 研究项目与中立评估

### Microsoft：一条坦诚的能力阶梯

Galen Hunt 2025 年 12 月那篇"2030 年前告别 C/C++"的帖子，几天内就被收回，改称为"一个研究项目"（表 2-2；[C](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html)）。真正有用的是两位 Microsoft CVP 于 2026 年 10 月发表的一篇文章，其中给出了记录中最坦诚的能力时间线（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)）：

| 日期 | Microsoft 翻译研究的状态 |
|---|---|
| 2025 年 1 月 | 生成的 Rust"编译不过"（"didn't compile"） |
| 2025 年 5 月前 | "agent 已经比我们的流水线更会做规划了"（"Agents had become better planners than our pipelines"） |
| 2025 年 6 月 | 代码能编译，但测试不过 |
| 2025 年 9 月 | 约 30,000 行被正确翻译，"在人工指导下"（"with manual guidance"） |
| 2026 年 2 月起 | 大型代码库"以相当高的自动化程度"（"with significant automation"）完成现代化 |

从编译不过到大规模自动化，大约用了 13 个月。有两种方法可以借鉴：按"功能逐个"（"feature by feature"）迁移，而不是逐行迁移；以及使用"对 agent 留出的测试——这样它就无法对测试过拟合"（"tests held out from the agent — so it can't overfit to them"）。把 Windows（"数亿行"）迁到 Clang/LLVM 是一次构建迁移，没有结果指标。

### DARPA TRACTOR：第一份中立成绩单

MIT Lincoln Laboratory 为 DARPA TRACTOR 项目出具的第一份评估报告（2026 年 10 月 13 日），在 150 个 Battery 01 测试上给六个把 C 翻译为安全 Rust 的团队打了分（[B](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)，独立）。最佳功能正确率为 98.7%（Yale）；各参与团队的平均失败率为 17.8%。每个测试中的 unsafe 操作数从约 1.6 到 13.6 不等。最重要的是评估方的结论：**静态分析方法更正确，LLM 方法更符合惯用写法**，而有效的 LLM 流水线的表现"更多取决于编排方式的选择，而非模型的选择"（"driven more by orchestration choices than by model selection"）。这些是小程序，不是遗留系统。

### C→Rust 重测：自报的成功不是证据

2026 年 11 月，一个独立团队调研了 34 个基于 LLM 的 C→Rust 翻译器，并对其中全部十一个公开了可运行产物的翻译器，用新输入与原始 C 进行了重测（[B](https://arxiv.org/abs/2611.23839)，独立）。每一个都交付了有缺陷的译文（126 份译文中有 160 个缺陷），而它们自己的检查放行了其中 86 个。对任何阅读表 2-1 的人来说，这都是关键结论：自报的通过率告诉你的是检查本身的情况，而不是译文的情况。第 9 章会分析这些检查为什么失效，以及如何检验你自己的检查。

### 基准测试：规模惩罚

在 RepoMod-Bench 的隐藏测试上，最佳 agent 的通过率**从 1 万行以下项目的 91.3%，跌到 5 万行以上项目的 15.3%**（[B](https://arxiv.org/abs/2602.22518)，2026 年 2 月）。在 MigrationBench 的 Java 8→17 子集上，最佳最大化迁移得分从 27.33%（2025）升至 53.33%（2026 年 5 月），而仅编译成功率为 91%（[B](https://arxiv.org/abs/2505.09569)）；在 FreshBrew 上，一个 LLM agent 达到 52.3%，而 OpenRewrite 基线为 7.0%（[B](https://arxiv.org/abs/2510.04852)）。Java 升级上的进步很快；"能编译"是"能用"的一个弱代理指标；而在数百万行、多服务的规模上，还不存在任何基准测试。

## 2.7 实测、估算和预测经常被混为一谈

通读整个记录，有三种习惯反复出现。

**节省几乎总是反事实的。** Amazon 的 4,500 开发者年、Google 的 50% 和 89%、Airbnb 的 1.5 年、Bun 的"大约一年"和 GitHub 的"一两年"，都是相对于从未发生的工作的估算。第 12 章*经济账*构建的成本模型改用实测基线。

**回归很少披露，发布后的数据从不披露。** Bun 给了一个数（19），GitHub 给了一个范围（"数十个"）；没有一个案例公布发布后六到十二个月的缺陷或可维护性数据。

**利益冲突无处不在。** Bun 归其所用模型的厂商所有；GitHub 用自己的 agent 移植了自己的产品；Amazon、Microsoft 和 Google 都在销售它们所描述的工具；客户页面是营销材料。

**失效模式：反事实的商业论证。** 一位负责人读到 Amazon 的 4,500 开发者年，以及 Airbnb 用 6 周完成 1.5 年的工作，便假设能节省 10–30 倍。半年后，工厂生成了大量代码，评审积压越来越多，却拿不出节省的证据，因为没人记录过这些工作如果手工做要花多少。**修复：** 先测量你自己的基线，就像 Brex 实际上做的那样：用现有流程迁移一批有代表性的工作并记录真实工时，再让工厂处理下一批可比的工作，报告倍数时把两个数字都列在旁边。

## 2.8 把预测当预测来打分

关于 AI 与代码，被引用最多的预测都是 D 级，而且说话者本人往往也留有余地。一项预测只有在有时间跨度、并且有一个能证明它错误的测试时，才有用处。表 2-2 给截至 2026 年 12 月最知名的几项预测打了分。第 14 章*当 harness 融入模型*讨论它们对规划意味着什么。

*表 2-2 对照各自时间跨度给公开预测打分。*

| 谁，何时 | 预测（尽量逐字引用） | 时间跨度 | 证伪测试 | 2026 年 12 月状态 |
|---|---|---|---|---|
| Dario Amodei，2025 年 3 月 10 日（[引语 B，预测 D](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)） | "三到六个月内我们就会到达那里——AI 写 90% 的代码"（"We'll be there in three to six months—where AI is writing 90 percent of the code"） | 2025 年 6–9 月 | 已合入代码中由 AI 编写的比例，Anthropic 内部或全行业 | **未在其时间跨度内实现**：一份外部分析认为 2025 年 10 月 Anthropic 的比例"更接近 50%"（[B 分析](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais)）；一位发言人后来称是 70–90%（[C](https://fortune.com/2026/01/29/100-percent-of-code-at-anthropic-and-openai-is-now-ai-written-boris-cherny-roon/)，2026 年 1 月）。不存在全行业的测量 |
| Galen Hunt（Microsoft），2025 年 12 月（[帖子的 C 级转述，预测 D](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)） | "到 2030 年消除 Microsoft 的每一行 C 和 C++"（"Eliminate every line of C and C++ from Microsoft by 2030"）；北极星目标"1 名工程师，1 个月，100 万行代码"（"1 engineer, 1 month, 1 million lines of code"） | 2030 | Microsoft 的 C/C++ 代码行数 | 几天内**作为公司层面的说法被撤回**（"一个研究项目"）；研究仍在继续 |
| Tobi Lütke，2026 年 11 月 22 日（[引语 B，预测 D](https://www.davidsenra.com/episode/tobi-lutke-2)） | "我们大概得在接下来大概 6 到 12 个月内，替换掉地球上所有在生产中运行的人写的代码"（"We probably have to replace all human code within the next probably 6 to 12 months that are running in production on planet Earth"）（语境是网络安全"红色警报"） | 2027 年 5–11 月 | 2026 年以前编写、仍在运行的生产代码所占比例 | **待定。** 针对全行业，并非 Shopify 的计划。不存在测量它的机制 |
| Tobi Lütke，同一访谈（引语 B，预测 D） | 软件"基本上将接近没有 bug"（"will basically be near bug-free"），并且"在很多情况下快 100 倍"（"100x faster in many instances"） | 未给出 | 未说明 | **按原话无法证伪** |
| Steve Yegge，2026 年 11 月 24 日（[引语 B，预测 D](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)） | "大概 18 个月到两年"（"Maybe 18 months to two years"），让"所有人都适应"（"everyone to adapt"） | 2028 年 5–11 月 | 未定义（"适应"） | **待定；很难证伪** |
| Steve Yegge，同一访谈（引语 B，预测 D） | "推理成本没有按应有的方式下降"（"Inference costs are not dropping the way that they should"）；未来 18 个月 token（"燃料"）是约束 | 至约 2028 年年中 | 固定能力的单位价格 | **就固定能力而言已部分被推翻**：在六个基准测试上中位数每年下降约 50 倍（[B](https://epoch.ai/data-insights/llm-inference-price-trends)）。前沿模型的开销仍可能构成约束 |
| Andrej Karpathy（[引语 B，预测 D](https://dwarkesh.com/p/andrej-karpathy)） | "agent 的十年"（"decade of agents"）；当前的 agent 因缺乏智能和持续学习而"就是不好使"（"just don't work"） | 约 2035 | agent 在长时间、不可验证任务上的可靠性 | **待定**；主要的怀疑派制衡声音 |
| METR，2026 年 11 月（[数据 B，作为外推 D](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)） | 对任务时间跨度（每 3.61 个月翻倍）做简单外推，将在 2027 年 7 月前后触及测试集 200 小时的上限 | 2027 年 7 月 | METR 自己的测试集 | **待定**；METR 自己也警告能力"越来越难测量"（"getting harder to measure"） |
| GitHub 移植的作者，2026 年 9 月（[引语 B，预测 D](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)） | 预计移植后会出现"零星的边角情况回归"（"a trickle of corner-case regressions"） | 未说明（数月） | 该运行时的公开回归 issue | **待定，且可检验**：一个谦逊而有用的预测范本 |

传播最广的预测最难证伪。最有用的那一条却最少被引用：移植后会出现零星的边角情况回归——这是一个你可以据此安排人手的预测。你自己的预测也应该照这个样子写。

> [AUTHOR NOTE: 可选：加入一两条你自己关于 agent 驱动的 Java 现代化的、带日期且可证伪的预测，明确标为 D，留待后续版本打分。]

## 2.9 有没有哪个案例符合一个 30 年、数百个服务的 Java 系统？

表 2-3 对照目标画像的六个特征（第 1 章*遗留之墙*，第 1.1 节），给最接近的几个公开案例打分。打分是我的判断（D）；"?"表示未披露。

*表 2-3 与目标画像最接近的公开参照。*

| 案例 | 范围 ≥100 万行 | 范围 ≥100 个服务 | JVM 源码 | 平台、数据库或语言变更（不只是版本） | 验证了生产数据 / 写路径 | 真实基线或独立测量 | 得分 |
|---|---|---|---|---|---|---|---|
| Amazon Java 17 | 是 | 是 | 是 | 否（版本升级） | 否 | 否 | 3 |
| Brex Micronaut 3→4 | ? | 是（180） | 是 | 否（框架升级） | 否 | 是（真实基线） | 3 |
| Meta Java→Kotlin | 是 | 否（单一代码库） | 是 | 是（语言） | 否 | 否 | 3 |
| Google Ads ID / JUnit | 是 | 否（monorepo） | 部分 | 否 | 否 | 否 | 1–2 |
| Nubank 单体拆分 | 是 | 否（单体） | ? | 否（重构） | 否 | 否 | 1 |
| Uber 250 多次迁移 | 是（累计） | ? | ? | ? | 否 | 否 | 1 |
| Navan Spring Boot | ? | 否（8 个应用） | 是 | 否 | 否 | 否 | 1 |
| Bun Zig→Rust | 否（535k） | 否 | 否 | 是 | 否 | 否 | 1 |
| GitHub 运行时 TS→Rust | 否（产出 832k） | 否 | 否 | 是 | 否 | 否 | 1 |
| OpenAI Habitat | ? | 否 | 否 | 是 | 部分（95% 流量；方法未披露） | 否 | 1–2 |
| Microsoft Windows 迁到 Clang/LLVM | 是 | 否 | 否 | 部分（工具链） | 否 | 否 | 1–2 |
| DARPA TRACTOR | 否 | 否 | 否 | 是 | 否 | 是（独立） | 2 |

没有一个案例的得分超过 6 分中的 3 分，而得 3 分的那几个恰恰缺了最难的部分：Amazon 和 Brex 是同语言内的升级，且没有缺陷数据；Meta 是用规则在单一代码库内跨语言。具体来说：

- **没有找到任何公开的、有实测数据的、由 agent 驱动迁移到容器和 Kubernetes 的平台迁移案例。**
- **没有找到任何专门由 AI 完成的 Oracle→PostgreSQL 迁移案例。**
- **不存在任何规模相当的公开 Java→Rust（或其他跨语言）重写。**
- **没有任何案例对照遗留系统验证了写路径或生产数据并公布结果。**
- **没有任何案例公布发布后的缺陷数据。**

对于你的目标画像，公开记录提供的是**模式，而不是先例**。这不是等待的理由，而是一个理由：把你自己的项目当作实验，给它装上度量手段，并优先投资那些每个成功案例都依赖的部分。

```mermaid
quadrantChart
    title 公开案例：迁移距离 × 判定基准强度（作者定位，D）
    x-axis "同语言" --> "跨语言"
    y-axis "判定基准弱或未披露" --> "事先存在的强判定基准"
    quadrant-1 "可信的跨语言移植"
    quadrant-2 "最安全的首批工作负载"
    quadrant-3 "有量而无验证证据"
    quadrant-4 "无法验证的重写"
    Bun: [0.9, 0.92]
    GitHub runtime: [0.85, 0.85]
    Shopify renderer: [0.8, 0.7]
    TRACTOR: [0.75, 0.8]
    Meta Kotlin: [0.6, 0.55]
    Google JUnit: [0.15, 0.7]
    Amazon Java 17: [0.1, 0.6]
    Brex Micronaut: [0.15, 0.55]
    Airbnb RTL: [0.2, 0.65]
    Nubank: [0.2, 0.25]
    Uber: [0.25, 0.2]
    OpenAI Habitat: [0.85, 0.2]
    Stripe Scala-Java: [0.7, 0.15]
```

*图 2-2 每个案例所处的位置。可信的成果都在上半部分。今天就开始生成代码的大多数遗留系统，会落在右下方。*

## 2.10 决策规则：一个案例该给多少权重

在规划中引用任何案例之前，先用表 2-3 的六列评分，套用到*你自己的*画像上（D，阈值是我的提议）：

- **得分 ≥ 4：先例。** 可以把它的成本和工期数字按你的规模缩放后作为初步估算，并注明它的判定基准条件。
- **得分 2–3：模式来源。** 采用它的方法（流水线形态、判定基准设计、角色），但不要借用它的倍数或成本。
- **得分 ≤ 1：示例。** 只能用来说明某件事是可能的，绝不能当作估算。

无论得分如何，都适用两条覆盖规则：

- **如果判定基准未披露，该案例最高只能算"示例"。** 你无法判断它的产出是否正确。
- **如果节省是估算的，绝不能当作节省来引用。** 引用实测的产出量，并单独说明反事实。

> [LAB TODO: 为本章的表格产出一个 A 级数据点：在一个公开的多模块 Java 项目上运行一次范围有限的同语言迁移（例如 JUnit 4→5 或 Java 11→17 升级），分为一个人工基线批次和一个工厂批次，记录工时、token、被留出测试集捕获的回归，以及评审时间。]

## 行动手册：七步读懂一个案例研究

每当有人把一个案例研究当作证据提出时，就用这套流程。每个案例大约需要一小时。

1. **找到一手来源。** 把论断追溯到论文、第一方工程博文或逐字文字稿。如果你手上只有摘要，就停下来，把论断标为未经证实。
2. **列出每个数字并分类**为实测、估算、声称或预测（图 2-1）。注明每个数字是谁测的。
3. **确定判定基准。** 是什么决定了"正确"？它是在 agent 开工之前就存在的吗？agent 能修改它吗？如果未披露，该案例最高只能算示例。
4. **确定基线。** 有没有任何比较是对照一次真实的先前工作，还是对照一个猜测？如果是猜测，是谁猜的？
5. **记录成本。** token、按什么价格算的美元、人工工时，以及排除了哪些（判定基准建设、CI、评审、稳定化）。
6. **记录披露的失败。** 回归、回滚、桩代码、人工收尾。完全没有任何失败数据，这本身就是一个发现。
7. **评估可迁移性。** 用表 2-3 的各列对照你的画像打分，并应用第 2.10 节的决策规则。

把结果按固定格式记录在案例档案中，以便证据库可以被复核。

## 检查清单

- [ ] 我们规划中引用的每个案例都已追溯到一手来源并定级。
- [ ] 来自案例的每个数字都标注了实测、估算、声称或预测。
- [ ] 我们的商业论证中没有任何估算的节省被当作实测节省。
- [ ] 对于我们引用的每个案例，我们都知道它的判定基准是什么，以及 agent 能否修改它。
- [ ] 我们已对照自己的画像给每个引用的案例打分，知道哪些是先例、模式来源或示例。
- [ ] 在扩大工厂规模之前，我们已规划了一个有实测数据的基线批次。
- [ ] 我们自己的预测都有带日期的时间跨度和证伪测试。
- [ ] 我们计划（至少在内部）公布回归和发布后的缺陷数据，这是任何公开案例都没有提供的。

## 要点

- 截至 2026 年 12 月，公开记录中有大量自报的 AI 迁移、两项独立评估（TRACTOR 第一轮、C→Rust 重测），以及一个有真实基线的倍数（Brex，框架升级上人均 32 倍）。
- 规模最大的迁移都是同语言的；规模最大的跨语言迁移，Meta 的 Java→Kotlin，是基于规则的。批量工作越来越多地交给确定性方法，LLM 负责长尾。
- 2026 年每一次可信的跨语言移植（Bun、GitHub），都依靠一个事先存在、agent 无法改写的行为判定基准。判定基准未披露，案例就无法评估。
- 自报的成功是弱证据：一项独立重测发现，每一个可重测的基于 LLM 的 C→Rust 翻译器都交付了缺陷，而它们自己的检查放行了其中 86 个。
- 大多数醒目的节省（Amazon 的 4,500 开发者年、Google 的 50%）都是反事实估算。测量你自己的基线。
- 最知名的预测都是 D 级；有几项已错过其时间跨度或已被撤回，而被引用最多的那些最难证伪。
- 没有任何公开案例符合一个 30 年、数百万行、多服务、要迁往容器、Kubernetes、PostgreSQL 或新语言的 Java 系统。公开记录提供的是模式，而不是先例。

## 参考来源

- Nikolov et al. "How is Google using AI for internal code migrations?" arXiv 2501.06972, January 2025. https://arxiv.org/html/2501.06972v1
- Ziftci et al. "Migrating Code At Scale With LLMs At Google", arXiv 2504.09691, FSE Companion 2025. https://arxiv.org/html/2504.09691v1
- AWS DevOps Blog, "Amazon Q Developer just reached a $260 million dollar milestone", August 2024. https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/
- Willison, S. quoting Andy Jassy, 24 August 2024. https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/
- AWS Migration and Modernization (AWS Transform claims). https://aws.amazon.com/migration-and-modernization/
- Covey-Brandt, C. "Accelerating large-scale test migration with LLMs", Airbnb Tech, 2025. https://airbnb.tech/?p=366
- Engineering at Meta, "Translating Java to Kotlin at Scale", 18 December 2024. https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- de Souza Gonçalves, S. "Agent automations for big migrations", Brex, 22 July 2026. https://www.brex.com/journal/agent-automations-for-big-migrations
- Cursor, "Navan", 16 October 2026. https://cursor.com/blog/navan
- Cursor, "Faire", 26 May 2026. https://cursor.com/blog/faire
- Devin, "Nubank" customer story. https://devin.ai/customers/nubank
- AI Engineer, "Agentic SDLC at Uber". https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory
- zylos.ai, LLM-powered code migration at scale（二手来源）. https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/
- Stripe, "Minions" Part 2. https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- Claude customer story, Stripe. https://claude.com/customers/stripe
- Claude customer story, Wiz. https://claude.com/customers/wiz
- Sumner, J. "Rewriting Bun in Rust", 8 July 2026. https://bun.com/blog/bun-in-rust
- The Register, Zig creator criticism, 14 July 2026. https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743
- Toub, S. "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, September 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- OpenAI, "Rapidly scaling online storage to serve over 1 billion ChatGPT users" (part one), 11 September 2026. https://openai.com/index/scaling-storage-one-billion-users-part-one/
- David Senra podcast, "Tobi Lütke (2)", 22 November 2026. https://www.davidsenra.com/episode/tobi-lutke-2
- The Knowledge Project, Tobi Lütke, September 2026. https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- Shopify Engineering, "Under the River", 28 May 2026. https://shopify.engineering/under-the-river
- Vercel, "Vercel Ship 2026 recap", 15 October 2026. https://vercel.com/blog/vercel-ship-2026-recap
- Carlini, N. "Building a C compiler with a team of parallel Claudes", Anthropic, 5 February 2026. https://www.anthropic.com/engineering/building-c-compiler
- Lin, W. "Scaling long-running autonomous coding", Cursor, 14 January 2026. https://cursor.com/blog/scaling-agents
- Willison, S. hands-on check of Cursor's browser, 19 January 2026. https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/
- Yegge, S. Gas Town. https://yegge.ai/gastown
- Software Engineering Daily #1980, Steve Yegge, transcript, 24 November 2026. https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Willison, S. quoting Yegge, 4 August 2026. https://simonwillison.net/2026/Aug/4/
- The Register, Microsoft Rust migration post, 24 December 2025. https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration
- InfoWorld, "Microsoft is not rewriting Windows in Rust", 24 December 2025. https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html
- Rajamani, S. and Bozarth, T. "Cheap code, precious trust", Microsoft Command Line, 26 October 2026. https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- MIT Lincoln Laboratory, First TRACTOR Evaluation Report, 13 October 2026. https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf
- Hassnain et al. "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839. https://arxiv.org/abs/2611.23839
- RepoMod-Bench, arXiv 2602.22518. https://arxiv.org/abs/2602.22518
- MigrationBench, arXiv 2505.09569. https://arxiv.org/abs/2505.09569
- FreshBrew, arXiv 2510.04852. https://arxiv.org/abs/2510.04852
- Council on Foreign Relations, Dario Amodei, 10 March 2025. https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic
- Greenblatt, R. "Is 90% of code at Anthropic being written by AIs?", LessWrong, October 2025. https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais
- Fortune, 29 January 2026. https://fortune.com/2026/01/29/100-percent-of-code-at-anthropic-and-openai-is-now-ai-written-boris-cherny-roon/
- Epoch AI, LLM inference price trends. https://epoch.ai/data-insights/llm-inference-price-trends
- Dwarkesh Patel, interview with Andrej Karpathy. https://dwarkesh.com/p/andrej-karpathy
- METR, Q4 2026 capability update, 20 November 2026. https://metr.org/blog/2026-11-20-q4-2026-capability-update/
