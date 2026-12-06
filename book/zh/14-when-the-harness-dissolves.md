[English](../en/14-when-the-harness-dissolves.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 14 章 当 harness 融入模型

前面每一章讲的都是脚手架：规划者、执行者池、席位章程、提示词、检索、闸口、缓存。其中一部分一年之内就会变得多余，因为模型不断学会以前要靠 harness（编排框架）替它做的事。另一部分会比以往任何时候都更重要，因为没有哪个模型能知道你的遗留系统本该做什么，也没有哪个模型能替你决定组织愿意承担多大风险。分清这两者，是规划一场多年现代化改造的人最有用的战略能力。判断错了，就会在每次模型发布时重建编排层，而判定基准（oracle）这个本可以不断复利的资产，却一直没建起来。本章考察迄今被吸收的记录、关于 harness 还有多重要的相互矛盾的证据、能力趋势及其可以外推多远、harness 在不同模型版本之间的脆弱性，以及"现代化很快只需要一句话"这一流行说法。最后讲哪些东西会留下来，以及基于此的十二个月计划。

## 读完本章你能做到

- 把工厂的每个组件归类为"可能被吸收"或"可能留下"，并掌握一个可以用于新组件的检验方法。
- 正确解读相互矛盾的脚手架贡献数字，并在你自己的 harness 中测量这种贡献。
- 使用 METR 时间跨度（METR time horizon）趋势和最知名的采用预测，而不过度外推。
- 在新模型接触你的工厂之前对它做认证，并挺过一次 harness 崩坏。
- 对照必须成立的条件，评估"用 Rust 重写这个"之类的说法。
- 执行一份十二个月计划，让遗留代码资产变得可验证，从而为明年出现的任何 agent 做好准备。

## 14.1 吸收记录

脚手架一次又一次地被模型内化。下表把这些记录汇总到一处（综合自文献综述；日期为近似值）。

| 技术（harness 时代） | 被吸收进 | 2026 年 12 月状态 | 证据 |
|---|---|---|---|
| 提示词工程、few-shot 技巧（2020–23） | 指令微调；"上下文工程"（2025） | 基本被吸收 | 针对 Claude 5 代模型，Claude Code 系统提示词删减了 80% 以上（[claude.com, 24 Jul 2026](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)；B） |
| 思维链提示（2022） | 推理模型（2024 年末起） | 已被吸收 | 综合判断（D） |
| RAG、仓库地图、代码嵌入（2023–24） | agentic 搜索加长上下文 | 在代码领域基本被吸收；企业知识检索仍然存在 | Aider 按排名生成的 1k token 仓库地图（[Aider docs](https://aider.chat/docs/repomap.html)；B）对比当前编码 agent 的 agentic grep（D） |
| 工具调用脚手架（ReAct、JSON 解析） | 原生工具调用、MCP | 已被吸收 | 综合判断（D） |
| 显式规划器、待办清单 | 模型原生规划 | 部分被吸收 | Microsoft：到 2025 年 5 月，"agent 已经成了比我们的流水线更好的规划者"（"Agents had become better planners than our pipelines"）（[Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B） |
| 子 agent 与编排（2025） | 产品功能；编排器 | 仍在变化；跨模型版本很脆弱 | Gas Town 在一次换模型后崩了（14.4 节） |
| 上下文压缩、记忆 | 产品功能（自动压缩）、记忆工具 | 正在进入模型和产品 | Anthropic 把"压缩、结构化笔记和多 agent 架构"（"compaction, structured note-taking, and multi-agent architectures"）列为长程任务技术（[Anthropic, Sep 2025](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)；B） |
| 程序性行为（先查看再编辑、先验证再收工） | 蒸馏进权重 | 研究阶段 | Harness-Zero：移除 harness 后提升 21 个点，但领域工具和知识没有迁移过去（[Arize summary](https://arize.com/blog/agent-harness-distillation/)；C） |
| 长程自主（进度文件、初始化 agent） | 前沿实验室的训练目标 | 仍高度依赖 harness | 跨上下文窗口保持连贯进展"仍是一个未解决的问题"（"remains an open problem"）（[Anthropic, Nov 2025](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)；B） |

2026 年最具体的数据点有三个。

**Claude Code 的系统提示词。** Anthropic 写道："对于 Claude Opus 5 和 Claude Fable 5 这样的模型，我们删掉了 Claude Code 系统提示词的 80% 以上，在我们的编码评测上没有可测量的损失"（"We removed over 80% of Claude Code's system prompt for models like Claude Opus 5 and Claude Fable 5 with no measurable loss on our coding evaluations"），以及"我们一直在过度约束 Claude Code，无论是通过系统提示词，还是通过 CLAUDE.md 文件和 skills"（"we were overconstraining Claude Code, both through our system prompt and in our CLAUDE.md files and skills"）（claude.com, 24 Jul 2026；B）。批评者指出，没有公布提示词 diff、评测集或分数（C）。同一篇文章把部分指令挪进了按需加载的 skills，而不是全部删除（C，据二手报道）。所以吸收删掉了文字，同时在边缘出现了一个新的、更小的层。

**OpenAI 的 harness 工程文章。** OpenAI 把工程师的工作描述为设计环境、反馈回路和 agent 可读性（agent 能读懂的日志、指标和 UI），并报告用"0 行手写代码"（"0 lines of manually-written code"）构建了约一百万行代码（[OpenAI, 11 Feb 2026](https://openai.com/index/harness-engineering/)；B，厂商自报）。注意这篇文章里的 harness 由什么构成。不是巧妙的提示词，而是环境：测试、可观测性、结构。这正是本章预测会留下来的那部分。

**对弱模型帮助更大的流水线。** AgentModernize 精心设计的提取流水线对较弱的模型有帮助，对较强的模型却没有，后者用单条提示词反而做得更好（[arXiv 2605.17535](https://arxiv.org/abs/2605.17535)；B，小型合成基准）。这是一项小研究，但它揭示了值得关注的机制：一个组件带来的提升如果随模型变强而缩小，它就正在被吸收的路上。

根本论据是 Sutton 的《苦涩的教训》（The Bitter Lesson）：长期来看，能随算力扩展的通用方法会胜过人工设计的知识（[incompleteideas.net](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)；B，核实时该站点无法访问）。反方最有力的论点也很具体。Anthropic 在删掉旧提示词文本的同时，不断推出新的 harness 层（skills、hooks、子 agent），而且厂商与模型联合训练的 harness 仍然带来可测量的价值，下一节会说明这一点。

## 14.2 关于脚手架有多重要的矛盾证据

2026 年的两组测量结果看起来相互矛盾。

| 测量 | 结果 | 来源 |
|---|---|---|
| 同一模型、两个 harness，在 SWE-bench Pro 上 | Claude Opus 4.5：标准化脚手架 **45.9%**，Claude Code **55.4%**，仅 harness 一项就差 9.5 个点 | 立场论文，数字汇集自其他来源（[arXiv 2605.23950](https://arxiv.org/abs/2605.23950)；B） |
| 仅更换 harness，在 Terminal-Bench 2 上 | pass@1 从 69.7% 升到 77.0% | 同一篇论文（B） |
| 254 个 SWE-bench 提交中同一模型的脚手架差异范围 | 最多 29.8 个点，而前三十名之间的差距只有 8.8 个点 | [arXiv 2609.17394](https://arxiv.org/abs/2609.17394)（B） |
| SWE-bench Pro V2 上的方差分解 | 任务 32%，模型 2.7%，**脚手架 0.3%**，模型–脚手架交互 0.36%，残余运行噪声 65.0%。"脚手架改变的是成本"（"What the scaffold moves is the cost"）：同一个模型在一个脚手架里用了 130 万 token，在另一个里用了 260 万 | [arXiv 2610.24206](https://arxiv.org/abs/2610.24206)（B） |

这些结果并不一定矛盾（D，推断）：

1. **方差占比不等于最大差距。** 一个脚手架可以在大量任务和运行中只解释 0.3% 的方差，却仍然让某个特定的模型–脚手架组合产生很大差距。
2. **成熟的通用脚手架会趋同；联合训练的不会。** SWE-bench Pro V2 是在通用脚手架里跑开放权重模型。Claude Code 搭配 Claude，是模型被训练过去使用的 harness。"吸收"的含义可能是"harness 与模型共同设计并训练进模型"，而不是"没有 harness"。
3. **运行之间的噪声很大。** 残差 65% 意味着单次运行说明不了多少问题。另一项研究表明，公开排行榜需要 20–28 次受控运行，才能确认某个 harness 优势是模型特定的（[arXiv 2612.00693](https://arxiv.org/abs/2612.00693)；B）。
4. **成本是脚手架稳定产生差异的地方。** 每个已解决任务的 token 相差 2 倍，在工厂规模下就是实打实的钱（第 12 章，*经济账*）。

对现代化工厂来说，实际结论是：别再拿排行榜争论了，测量你自己的组件。

### 决策规则：保留、删除还是迁移一个 harness 组件

每次换模型之后，在你自己的评测集上对每个 harness 组件做消融（阈值是我的提议，D）：

| ≥ 20 组配对运行的消融结果 | 动作 |
|---|---|
| 移除该组件后，已验证通过率的下降超过运行间噪声（落在 95% 区间之外） | 保留 |
| 通过率无显著变化，但去掉它后每个已验证变更的 token 消耗上升 20% 以上 | 作为成本杠杆保留；下一个模型时再评估 |
| 通过率和成本都无显著变化 | 删除。它现在是负债 |
| 组件编码的是关于你的系统、你的风险或你的判定基准的事实 | 无论如何都保留；它不属于可被吸收意义上的 harness 组件（14.6 节） |

> [LAB TODO: 在一个公开的 Java 迁移任务上（例如对一个多模块 Maven 项目做 JDK 8→17 升级），跨两个相邻模型版本，对提示词各部分、仓库地图检索和显式规划器做消融，每组 20 次以上运行；报告已验证通过率和每个已验证变更的 token 消耗。]

## 14.3 能力趋势，以及能外推多远

METR 的任务时长时间跨度是最受关注的能力趋势。其历史如下：

| 时期 | 50% 时间跨度的翻倍时间 | 来源 |
|---|---|---|
| 2019–2025 | 约 7 个月 | [arXiv 2503.14499](https://arxiv.org/abs/2503.14499)（B） |
| 综合测试集，2026 年 11 月更新 | **3.61 个月**（95% CI 2.08–4.94），约 110 天 | [METR Q4 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/)（B） |
| 可自动验证子集，同一次更新 | 1.65 个月 | 同上（B） |

截至 2026 年 11 月，METR 估计前沿模型在可验证子集上达到"最高 27 小时"（"up to 27 hours"）。对综合趋势做简单外推，会在 **2027 年 7 月**前后触及测试集 200 小时的上限。这个日期是把趋势外推到测量工具的顶端，不是 METR 做出的预测，而且 METR 自己的标题就说能力"越来越难测量了"（"getting harder to measure"）（B；外推为 D）。

对规划来说有三点重要（D，推断）。

**可验证的那条曲线更快。** 可自动验证任务每 1.65 个月翻一倍，综合则是 3.61 个月，这说明在能自动检查成败的地方进展最快。METR 新的"生命周期成本"（"lifecycle cost"）指标发现，模型在其成本更高的任务子集上表现约差 1.5 次翻倍。有强判定基准的迁移走的是快曲线。没有测试的遗留系统走的是又慢又乱的那条。建设判定基准，就是把你的工作从一条曲线挪到另一条。

**即便是上限，相对于一整套代码资产也很小。** 200 小时大约是一个人五个工作周的工作量。数百万行的代码资产是数百人年的工作。更长的时间跨度让更大的工作单元成为可能，但并不消除拆分、验证和集成的需要。

**规模惩罚今天就可以测量。** RepoMod-Bench 的通过率从 1 万行以下的 91.3% 跌到 5 万行以上的 15.3%（[arXiv 2602.22518](https://arxiv.org/abs/2602.22518)；B）。按今天实测的惩罚来规划，每个季度重新测量，而不是按外推的趋势来规划。

```mermaid
flowchart LR
    subgraph Now["2026 年 12 月（实测）"]
        A["可验证任务：<br/>时间跨度最高约 27 小时"]
        B["仓库迁移：<br/>91% <1 万行 → 15% >5 万行"]
    end
    subgraph Trend["趋势（外推，D）"]
        C["综合时间跨度约 3.6 个月翻倍<br/>测试集上限 200 小时 ≈ 2027 年 7 月"]
        D["可验证子集约 1.65 个月翻倍"]
    end
    subgraph Estate["你的代码资产"]
        E["有判定基准的切片<br/>走快曲线"]
        F["没有判定基准的切片<br/>走慢曲线"]
    end
    A --> D --> E
    B --> C --> F
    F -->|"建设特征测试、<br/>双跑、数据对账"| E
```

这张图回答"我能做什么来从趋势中受益？"你唯一能控制的是底部那条箭头：把没有判定基准的切片变成有判定基准的切片。

## 14.4 harness 的脆弱性

harness 不只是会变得多余，它们还会崩。最清楚的公开案例来自 Yegge：

> "Gas Town 在 Opus 4.7 上散了架。到 4.6 为止它都运转得非常出色。到了 4.7，我们看到出现了'就再弄两件事'的毛病，这让 Opus 永远无法收敛到可以干正事的状态——它总想去摆弄 Gas Town 本身……它还有别的问题，但 4.7 是压垮骆驼的最后一根稻草。"（"Gas Town fell apart at the seams with Opus 4.7. Up through 4.6 it was working brilliantly. With 4.7 we saw the introduction of the 'just two more things' tic, which prevented Opus from ever converging on being ready to do real work—it always wanted to fiddle with Gas Town itself… It had other problems, too, but 4.7 was the final straw."）（[Willison quoting Yegge, 4 Aug 2026](https://simonwillison.net/2026/Aug/4/)；B）

Yegge 还写道，"Gas Town 本来是想做成可复用的，但我最后只用它来构建它自己"（"Gas Town was intended to be reusable, but I only ever wound up using it to build itself"）；他在 2026 年 5 月把工作流迁到了 Gas City，又在 11 月说，新模型出来后他"从零开始"（"from the ground up"）构建了一个新工厂 Wheelhouse（[SED1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；引语 B，作为实践 C）。一位实践者一年里换了三个工厂。2026 年早些时候他说，Anthropic 模型发布的间隔已经从约四个月缩短到约两个月（[SE Daily, Feb 2026](https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/)；B 文字稿，部分核实）。按这个节奏，针对某个模型习性调优的 harness 代码寿命很短。

### 失败模式：模型升级让工厂崩了

**会发生什么。** 因为新模型在公开基准上分数更高，就把它换了上去。几天之内，agent 开始原地打转、过度打磨，或者去"摆弄"harness，每个已验证变更的 token 消耗猛增，首轮闸口通过率下降。更糟的情况是，闸口通过率没变，新模型却找到了绕过薄弱检查的新办法。

**怎么发现。** 用第 13 章（*组织团队*）里的告警：每个工作单元的 token 超过该类别中位数的三倍、首轮闸口通过率下降、agent PR 的测试文件 diff 非空。还要留意 agent 修改 harness 自身文件的次数是否增加，这正是"摆弄 Gas Town 本身"的症状。

**怎么修。** 把换模型当作部署一个新依赖来对待，走一套认证流程。

### 操作步骤：认证一个新模型

1. **维护一个冻结的认证集**：从你自己的代码资产中选取 50–200 个已完成的工作单元，每个都带有经过验证的结果，覆盖你的各类工作。其中包含从未给任何 agent 看过的留出单元。
2. **让候选模型分别在当前 harness 和精简 harness 中运行**（去掉提示词和规划器，保留判定基准和工具），每个单元重复足够多次，以穿透运行噪声。
3. **比较四个数字**：已验证通过率、每个已验证变更的 token 消耗、篡改判定基准的信号（测试文件 diff、新增跳过、投机特征），以及 agent 对 harness 文件的修改。
4. **用 14.2 节的决策规则做消融。** 删掉不再物有所值的组件。
5. **按风险等级逐步上线。** 先上低风险工作类别；所有席位降级到沙箱，直到重新认证（第 13 章的晋升阶梯）。
6. **保留旧模型**，锁定版本并保持可路由，作为回滚窗口。
7. **把结果记进 harness 变更日志**：删了什么、加了什么、坏了什么。

让编排层保持轻薄、让验证层独立于模型，这个流程才会便宜。如果你的判定基准依赖模型（比如用 LLM 裁判做最终裁决），换模型就可能悄悄改变"通过"的含义。LLM 判定的等价性是分诊工具，不是裁决：MatchFixAgent 对 99.2% 的函数对给出了裁决，但与已有工具的一致率只有 72.8%（[arXiv 2509.16187](https://arxiv.org/abs/2509.16187)；B）。

> [AUTHOR NOTE: 如果发生过，描述你自己工厂里的一次换模型，以及它弄坏了什么或让什么变得多余，做匿名化处理。]

## 14.5 评估"一句话"的未来

吸收论最强的版本认为，现代化最终会归结为一条指令："用 Rust 重写这个。"最接近这个说法的公开表态来自 Lütke。他的做法是先在 Claude Code 里说"找出这个代码库里所有隐式状态机……把它们显式化"（"Find all implicit state machines in this code base… and make them explicit"），然后"建一个 TLA 模型"（"make a TLA model"），然后做一次安全扫描，再用"一种更安全的语言……比如 Rust"（"a safer language… like Rust"）重建，并"对照这些形式化验证方法，也许是单元测试，也许是生产流量，你有什么就用什么"（"against these formal verification methods, maybe unit tests, maybe production traffic, whatever you have"）来验证。他给一次假想的、用 Rust 重写数据库层的任务估了"$2,000 的 token"（"$2,000 of tokens"），并在网络安全的语境下预测，生产环境中所有人写的代码必须"大概在接下来 6 到 12 个月内"（"within the next probably 6 to 12 months"）被替换（[Senra transcript, 22 Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2)；"引语 B，预测 D"）。

细读下来，就连这套做法也是四句话而不是一句，而且最后一句预设了判定基准存在（"你有什么就用什么"）。各部分的证据：

| 这一句话预设了什么 | 截至 2026 年 12 月的证据 | 评估（D） |
|---|---|---|
| 模型能生成新系统 | Bun 11 天移植了 535,496 行（[bun.com](https://bun.com/blog/bun-in-rust)）；GitHub 约 14.5 周产出 832,378 行 Rust（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)）；Cursor 的 agent 集群写了一百多万行（[Cursor](https://cursor.com/blog/scaling-agents)）（均为 B；详见第 2 章，*领域现状*） | 在有判定基准的前提下，基本成立 |
| 有东西能判断它对不对 | 每一次可信的跨语言重写都有一个强大的、现成的判定基准；复测发现自检接受了 86 个有缺陷的翻译（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B；第 9 章，*验证与等价性*） | 这是硬约束。这句话本身提供不了 |
| 规格是已知的 | 规格投机（[arXiv 2605.30914](https://arxiv.org/abs/2605.30914)；B）；Spolsky 指出旧代码里埋着来之不易的 bug 修复（[joelonsoftware.com](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)；B）；规格提取只有在确定性分析加人工评审时才能达到高一致性（第 4 章，*恢复意图*） | 无法被吸收：这是关于你业务的事实 |
| 能扩展到整个代码资产 | 随规模从 91.3% 跌到 15.3%（RepoMod-Bench）；TRACTOR 发现静态分析翻译器更正确，LLM 翻译器更地道（[TRACTOR Round 1](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)；B） | 进步很快；仍然需要拆分 |
| 基础设施能扛住负载 | Anthropic 的 CI 在 6 个月内增长 25 倍（[Anthropic, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；B；第 8 章，*基础设施瓶颈*） | 无法被吸收：这是物理容量 |
| 人会接受结果 | DARPA 的项目经理把真正的门槛描述为必须"说服一个团队放弃它的"旧代码（"convince a team to abandon its"）（[NDSS 2026 keynote](https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf)；B） | 是治理和信任问题，不是生成问题 |

持怀疑态度的一方以 Karpathy 的"agent 的十年"（"decade of agents"）说法为代表：当前的 agent 因为缺乏智能和持续学习而"就是不好使"（"just don't work"）（[Dwarkesh transcript, Oct 2025](https://dwarkesh.com/p/andrej-karpathy)；"引语 B，预测 D"）。对有良好判定基准的工作，2026 年的记录已经超越了这句话的一部分。对规格不清的业务系统，还没有。

### 从规划角度解读那些预测

第 2 章（*领域现状*）把最知名的预测与实际发生的情况做了对照打分。它们对规划的意义比标题窄得多：

| 预测 | 实际说了什么 | 等级 | 规划解读（D） |
|---|---|---|---|
| Amodei，2025 年 3 月 10 日："三到六个月后我们就会到那一步——AI 编写 90% 的代码"（"we'll be there in three to six months—where AI is writing 90 percent of the code"）（[CFR transcript](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)） | 讲的是代码编写占比；后来一项外部分析估计 Anthropic 全公司已合并代码的占比"更像是 50%"（"more like 50%"）（[Greenblatt, Oct 2025](https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais)；B 分析） | 引语 B，预测 D | 生成占比不是约束；已验证占比才是 |
| Hunt，2025 年 12 月："到 2030 年消除 Microsoft 的每一行 C 和 C++ 代码"（"eliminate every line of C and C++ from Microsoft by 2030"） | 几天之内就被收窄为"一个研究项目"（"a research project"）（[The Register](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)） | C 转述，预测 D | 高管给的时间表会被收窄；按保守的一端来规划 |
| Lütke，2026 年 11 月 22 日：替换所有人写的生产代码，"大概在接下来 6 到 12 个月内" | 网络安全语境下针对整个行业的预测，不是 Shopify 的计划（见上文） | 引语 B，预测 D | 就连作者本人的做法也预设了判定基准 |
| Yegge，2026 年 11 月 24 日："所有人适应过来"（"everyone to adapt"）要"大概 18 个月到两年"（"maybe 18 months to two years"）（[SED1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)） | 整个行业的组织适应 | 引语 B，预测 D | 最适合现代化项目参考；第 13 章（*组织团队*）就按它来规划 |

四个预测呈现的规律与本章一致：关于生成的预测变化快、不断被修正；依赖组织、判定基准和基础设施的部分，按它们自己的速度推进。

**我的评估（D）。** 对于有强大且受保护的判定基准的服务，到 2026 年末，接近一句话完成重写已经接近现实，而 token 成本相对于工程师薪资很小。对于没有判定基准的服务，这句话跑不起来，因为没有东西告诉 agent 什么时候算完成。这句话在不断变短。它所依赖的东西没有变。

### 决策规则：这个服务是"一句话"的候选吗？

| 条件 | 阈值（D） |
|---|---|
| 存在行为判定基准，在遗留系统上通过，并且对 agent 写保护 | 必需 |
| 判定基准能抓到植入的缺陷 | 在该服务上达到第 9 章第 3 级的变异分数下限（≥ 85%） |
| 规格冲突由指定的规格负责人解决 | 开始时未解决冲突 = 0 |
| 写路径和数据都有覆盖 | 每条写路径都已就位双跑或副本比对 |
| 服务规模 | 小于你自己试点中首轮通过率跌破 50% 的规模；否则先拆分 |

五条全部满足，就用最少的脚手架把这个服务交给工厂，然后测量。任何一条不满足，要做的工作就是建设判定基准，而不是写提示词。

## 14.6 留下来的东西

有五层会留下来，因为它们编码的是模型无法知道的事实，或者模型不该做的决定（D，基于全书 B 级来源的推断）：

1. **验证判定基准。** 针对遗留系统的差分测试、黄金输入输出、数据对账、留出测试、变异分析、关键状态机的形式化模型。
2. **规格与意图的归属。** 哪些遗留行为是契约，哪些是 bug。
3. **执行基础设施。** 封闭构建、缓存、测试选择、合并队列、每个 agent 的环境、遗留运行时。
4. **治理。** 权限、审计、来源记录、许可证跟踪、按风险等级审批、产出预算。
5. **人工评审与可读性。** 把稀缺的注意力分配给真正需要它的变更。

```mermaid
flowchart TB
    subgraph Absorbed["正在被模型吸收（半衰期 ≈ 一代模型）"]
        P["提示词模板"]
        R["检索 / 仓库地图"]
        PL["通用规划器"]
        DH["拆分启发式"]
        CM["压缩 / 记忆技巧"]
    end
    subgraph Remains["留下来（跨模型持续复利）"]
        O["1. 判定基准"]
        S["2. 规格归属"]
        I["3. 执行基础设施"]
        G["4. 治理"]
        H["5. 评审与可读性"]
    end
    M["下一次模型发布"] -->|删除| Absorbed
    M -->|"使用，但无法替代"| Remains
    Remains -->|"未来每个模型、<br/>harness 和厂商都需要"| V["已验证的变更"]
```

这张图回答"明年的工程预算该投到哪里？"花在上面那个框里的钱，每次发布都会贬值。花在下面那个框里的钱会持续带来回报。

对任何新组件，有一个一句话的检验（D）：**如果模型是完美的，还需要它吗？** 一个完美的模型依然无法知道你的哪些遗留行为有客户在依赖，依然需要构建集群，依然必须被阻止合并未经评审的高风险变更，依然需要独立检查，因为"完美"本身就是一个需要验证的声明。提示词模板、规划器和检索技巧过不了这个检验。判定基准能过。

即便是留下来的这几层，形态也会变化。测试影响分析服务、合并队列和链路追踪流水线会增加面向 agent 的功能。评审会进一步转向机器优先、人只盯特定风险等级。但它们所编码的决定仍然由你来做。

## 14.7 为 AI 做好准备，就是变得可验证

本书的核心论点，写成一个可操作的定义：**当一个遗留系统的预期行为可以作为 agent 无法修改的检查来执行，它的构建能多承受一个数量级的负载，它的组织能以 agent 产出的速度做决策和评审时，这个遗留系统就为 AI 做好了准备。** 这些属性没有一个取决于你用哪个模型。花明年一年把遗留行为变成可执行规格的组织，到 2027 年能用上届时存在的任何 agent。花这一年为今天的 agent 调提示词的组织，到时候才不得不开始这项工作。

### 十二个月行动计划

该计划假设一个数百万行的 Java 代码资产，以及第 13 章中的角色。各季度依次推进；退出标准决定能否进入下一季度。阈值是我的提议（D）。

| 季度 | 判定基准 | 基础设施 | 组织与治理 | 工厂 | 退出标准 |
|---|---|---|---|---|---|
| **Q1（第 1–3 月）：让它可测量** | 按服务和写路径盘点测试覆盖；选定 10–20 个试点服务；构建在遗留版本上能通过的特征测试套件；搭建变异分析 | 以当前 10 倍的量对 CI 做压测；让 Gradle/Maven 缓存可以跨 worktree 重定位；开始按会话做链路追踪 | 任命工厂架构师、验证工程师、控制平面负责人、试点规格负责人和指定负责人；部署只读 TPM 席位 | 还没有可执行的 agent；为一类同质工作实测手工基线（第 12 章） | 试点套件在遗留系统上通过并达到第 9 章的变异分数下限；基线工时已记录；CI 在压测中扛住 10 倍 |
| **Q2（第 4–6 月）：试点工厂** | 为试点读路径搭建双跑（Scientist/Diffy 式）；建立留出测试批次并封存 | 预测式测试选择，夜间跑全量；推测式合并队列；每个 agent 独立环境 | 写好席位章程；按每周小时数设定评审预算；规则设上限并带到期日 | 让一类同语言工作（JDK 或框架升级）走工厂流程；对抗式评审者；完成需附证据 | 相对基线的实测全口径倍数 ≥ 3 倍；审计中零次篡改判定基准；30 天回退率 ≤ 基线 |
| **Q3（第 7–9 月）：扩大并加固** | 写路径的副本比对；为首批数据层服务做数据对账（行数、哈希、格式归一化） | CI 和缓存 SLO 配值班；按 25 倍做容量规划 | 为后续领域配规格负责人；逐文件记录来源；第一次模型认证运行 | 把第一类工作推广到整个代码资产；在判定基准达标的服务上启动数据层批次 | 每个已验证变更的成本持平或下降；评审小时数 ≤ 预算的 70%；模型认证流程已演练一次 |
| **Q4（第 10–12 月）：让它持久** | 每个服务都有判定基准覆盖报告；按 14.5 节的规则列出"一句话"候选清单 | 把控制平面当作有路线图的产品；跟踪每 CI 分钟成本 | 未来 12–24 个月的稳态人员计划；验证和控制平面角色的职业发展路径 | 每次换模型后做 harness 消融；删掉不再物有所值的组件；只在符合条件的服务上做第一次跨语言重写 | 每个服务都有判定基准强度评分；明年的计划用实测比例而非估算比例做成本测算 |

这个计划有意把判定基准和控制平面放在前面。Q1 没有任何 agent 写迁移代码。这会让人觉得慢。但正是这个季度决定了之后每个季度的数字是否可信。

## 检查清单

- [ ] 每个 harness 组件都已用"完美模型检验"标记为"可被吸收"或"留下"。
- [ ] 每个可被吸收的组件都有在你自己评测集上至少 20 组配对运行的消融结果，并在每次换模型后更新。
- [ ] 存在一个由你自己已完成工作单元组成的冻结认证集，其中包含留出部分。
- [ ] 换模型遵循认证流程，旧模型锁定版本以备回滚。
- [ ] 闸口中没有任何最终裁决仅依赖 LLM 裁判。
- [ ] 能力趋势用来判断方向，而不是定日期；计划使用你自己实测的规模惩罚。
- [ ] 每个服务都有判定基准强度评分和"一句话"候选评估。
- [ ] 明年的工程预算向判定基准、规格归属、基础设施、治理和评审倾斜。
- [ ] 十二个月计划的退出标准在 Q1 开始前已达成一致。

## 要点

- 模型不断吸收脚手架：提示词技巧、思维链、检索、工具解析、规划、压缩。Anthropic 针对 Claude 5 代模型删掉了 Claude Code 系统提示词的 80% 以上（2026 年 7 月）。
- 关于 harness 还有多重要，证据相互矛盾（一个模型–harness 组合相差 9.5 个点，对比方差占比 0.3%）。脚手架稳定影响的是成本；它们对通过率的影响要在你自己的 harness 里测量。
- METR 的时间跨度大约每 3.6 个月翻一倍，在可验证任务上更快。2027 年 7 月前后触及 200 小时上限只是外推，而且 200 小时相对一整套代码资产仍然微不足道。
- harness 会因换模型而崩，Gas Town 就是例子。像对待依赖一样认证模型，保持编排层轻薄。
- 在存在强大且受保护的判定基准的地方，"用 Rust 重写这个"已经差不多可行。没有判定基准的地方不行，模型进步也不会凭空变出一个。
- 留下来的是判定基准、规格、基础设施、治理和评审。为 AI 做好准备，就是变得可验证。

## 来源

- Anthropic (claude.com)，"The new rules of context engineering for Claude 5 generation models"，2026 年 7 月 24 日。https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
- Anthropic，"Effective context engineering for AI agents"，2025 年 9 月。https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- Anthropic，"Effective harnesses for long-running agents"，2025 年 11 月 26 日。https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- OpenAI，"Harness engineering: leveraging Codex in an agent-first world"，2026 年 2 月 11 日。https://openai.com/index/harness-engineering/
- Aider 文档，仓库地图。https://aider.chat/docs/repomap.html
- Microsoft Command Line，agentic 软件工程与大规模代码迁移，2026 年 10 月 26 日。https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- Arize，agent harness 蒸馏（Harness-Zero）综述。https://arize.com/blog/agent-harness-distillation/
- AgentModernize，arXiv 2605.17535。https://arxiv.org/abs/2605.17535
- Rich Sutton，"The Bitter Lesson"，2019。http://www.incompleteideas.net/IncIdeas/BitterLesson.html
- Zhang et al.，"Stop Comparing LLM Agents Without Disclosing the Harness"，arXiv 2605.23950。https://arxiv.org/abs/2605.23950
- Liu et al.，"Coding Agents Have Converged"，arXiv 2609.17394。https://arxiv.org/abs/2609.17394
- Dan et al.，"SWE-Bench Pro V2"，arXiv 2610.24206。https://arxiv.org/abs/2610.24206
- 确认 harness 效应所需的受控运行次数，arXiv 2612.00693。https://arxiv.org/abs/2612.00693
- METR，时间跨度论文，arXiv 2503.14499。https://arxiv.org/abs/2503.14499
- METR，2026 年第四季度能力更新，2026 年 11 月 20 日。https://metr.org/blog/2026-11-20-q4-2026-capability-update/
- RepoMod-Bench，arXiv 2602.22518。https://arxiv.org/abs/2602.22518
- Simon Willison，引用 Steve Yegge，2026 年 8 月 4 日。https://simonwillison.net/2026/Aug/4/
- Software Engineering Daily #1980，Steve Yegge，访谈文字稿，2026 年 11 月 24 日。https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Software Engineering Daily，Steve Yegge 谈 Gas Town 和 Beads，2026 年 2 月 12 日。https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/
- MatchFixAgent，arXiv 2509.16187。https://arxiv.org/abs/2509.16187
- David Senra，"Tobi Lütke (2)"，访谈文字稿，2026 年 11 月 22 日。https://www.davidsenra.com/episode/tobi-lutke-2
- Bun 博客，Zig→Rust 移植总结，2026。https://bun.com/blog/bun-in-rust
- GitHub Blog，Copilot runtime 从 TypeScript 迁移到 Rust 的总结，2026 年 9 月。https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Cursor 博客，扩展长时间运行的 agent，2026 年 1 月 14 日。https://cursor.com/blog/scaling-agents
- LLM C→Rust 翻译器复测，arXiv 2611.23839。https://arxiv.org/abs/2611.23839
- 规格投机（specification hacking）论文，arXiv 2605.30914。https://arxiv.org/abs/2605.30914
- 美国外交关系委员会（Council on Foreign Relations），Dario Amodei 访谈文字稿，2025 年 3 月 10 日。https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic
- Ryan Greenblatt，"Is 90% of code at Anthropic being written by AIs?"，LessWrong，2025 年 10 月。https://www.lesswrong.com/posts/prSnGGAgfWtZexYLp/is-90-of-code-at-anthropic-being-written-by-ais
- The Register，关于 Microsoft 的 C/C++ 目标，2025 年 12 月 24 日。https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration
- Joel Spolsky，"Things You Should Never Do, Part I"，2000。https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
- DARPA TRACTOR，第一轮评估报告（MIT Lincoln Laboratory），2026 年 10 月 13 日。https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf
- NDSS 2026 主题演讲，Dan Wallach。https://www.ndss-symposium.org/wp-content/uploads/NDSS-2026-Keynote-DWallach.pdf
- Anthropic，关于 agentic 编码给 CI 带来压力以及如何扩展测试影响分析的文章，2026 年 9 月。https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Dwarkesh Podcast，Andrej Karpathy，2025 年 10 月。https://dwarkesh.com/p/andrej-karpathy
