---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2027-01-04
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
[English](2027-01-04-what-models-will-absorb.md) · **简体中文** <!-- lang-switch -->

# 哪些会被模型吸收，哪些不会：你的工厂该投在哪里

*证据等级：**B** = 一手公开来源；**C** = 二手转述；**D** = 我的推断或预测。本文的 D 比平时多，凡是 D 的地方都会注明。具体模型的事实 [as of 2026-12]。*

2026 年 7 月，Anthropic 报告说，他们"针对 Claude Opus 5 和 Claude Fable 5 这类模型，删掉了 Claude Code 超过 80% 的系统提示词，在我们的编码评测上没有可测量的损失"，还补了一句"我们之前把 Claude Code 约束得太死了"（[claude.com, Jul 2026](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)；B；批评者指出没有公布评测数据，C）。

如果你在搭迁移工厂，这句话应该改变你的预算方式。今天 harness（编排框架）里有很大一部分——提示词、规划模板、任务拆解的经验法则——是围绕当前模型的短板搭的脚手架。其中一部分会被下一代模型吸收，变成累赘；另一部分不会，因为它编码的是任何模型都不可能拥有的事实和决策。

本事就在于把这两者分清。

## 吸收的历史记录

脚手架一次又一次被模型内化：提示技巧变成了指令微调，思维链变成了推理模型，检索技巧变成了基于长上下文的 agent 式搜索，工具输出解析变成了原生工具调用，规划变成了训练出来的行为。近期的具体证据：

- **规划。** Microsoft 研究团队发现，"到 2025 年 5 月，agent 已经比我们的流水线更会做规划了"（[Microsoft Command Line, Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)；B）。
- **精巧的流水线。** AgentModernize 的规格图流水线帮了弱模型，却帮不了强模型：它的收益**与模型能力负相关**（[arXiv 2605.17535](https://arxiv.org/abs/2605.17535)；B，小型合成基准）。
- **脚手架 vs 模型 vs 任务。** 对 SWE-bench Pro V2 的方差分解显示，解出/失败的方差有 **32%** 来自任务，**2.7%** 来自模型，**0.3%** 来自脚手架。"脚手架影响的是成本"：每个解出任务的 token 消耗相差约 2 倍（[arXiv 2610.24206](https://arxiv.org/abs/2610.24206)；B）。
- **蒸馏。** 据报道，Harness-Zero 用经过更强评审者纠正的运行记录微调了一个 9B 模型，然后拿掉 harness，仍然提升了 21 个点；但领域工具和知识没有迁移过去（[Arize summary](https://arize.com/blog/agent-harness-distillation/)；C，论文未核实）。

## 为 harness 说句公道话

"harness 工程已死"——这个结论下得太轻易了。反方证据同样具体：

- 仅 harness 的差异仍然会改变分数：同一模型在 SWE-bench Pro 上仅因 harness 不同就相差 **9.5 个点**（[arXiv 2605.23950](https://arxiv.org/abs/2605.23950)；B）；在 254 个 SWE-bench 提交中，同一模型不同脚手架之间的差距最高达 **29.8 个点**（[arXiv 2609.17394](https://arxiv.org/abs/2609.17394)；B）。
- DARPA TRACTOR 第一次评测发现，有效的 LLM 流水线的表现"更多取决于编排选择，而不是模型选择"（[TRACTOR Round 1](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf)；B）。
- 厂商与模型联合训练的 harness（比如 Claude Code 相对于通用脚手架）能多出约 10 个点，因为模型就是在它上面训练的。"吸收"可能意味着"协同设计并训练进模型"，而不是"不需要 harness"。
- Anthropic 删掉了提示词文本，但一直在发布新的 harness 层：skills、hooks、subagents。

只要分清你说的是*哪一类* harness，这两组证据就不矛盾。用来弥补模型短板的通用脚手架，正在被吸收；编码你组织自身事实、风险和资源的结构，不会。

## 一分为二

| 大概会在约一代模型内被吸收（D） | 持久：模型无法提供（D，基于 B 级来源） |
|---|---|
| 提示词模板和角色提示词 | **验证判定基准（oracle）**：与遗留系统做差分测试、黄金 I/O、数据对账、留出测试 |
| 通用的规划和任务拆解经验法则 | **规格与意图的归属**：哪些遗留行为是 bug，哪些是契约 |
| 检索技巧、仓库地图、上下文打包 | **执行基础设施**：密封构建、缓存、测试选择、合并队列、沙箱、遗留运行时 |
| 输出解析、重试样板代码 | **治理**：权限、审计、来源追溯、许可证跟踪、按风险分级的审批、产出预算 |
| 手写的"小心 X"规则 | **人的可理解性与评审负载管理** |

左列是驾驭模型的技巧，右列是属于你组织的真相和风险。Anthropic 的 CI 任务量六个月涨了 25 倍（[Anthropic](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；B）——没有哪次模型发布能把这个吸收掉。规格投机（[arXiv 2605.30914](https://arxiv.org/abs/2605.30914)；B）说明，规格*应该*是什么，不能交给那个要被它检查的东西来决定。

```mermaid
flowchart TB
    subgraph Durable["持久层（跨模型复利）"]
        O["判定基准"] --- S["规格归属"] --- X["执行基础设施"] --- G["治理"] --- L["评审负载管理"]
    end
    subgraph Thin["薄层（预期每换一代模型重写一次）"]
        P["提示词、计划、角色模板、<br/>检索与重试逻辑"]
    end
    M["模型 vN"] --> Thin
    M2["模型 vN+1"] -.替换其中大部分.-> Thin
    Thin --> Durable
```

*读图说明：模型升级冲击的是薄层。持久层在下面，你接下来尝试的每个模型、harness 和供应商都会复用它。*

## 给组件归类的三个测试（D）

拿不准某样东西属于哪一列时，问三个问题：

1. **它编码了代码里没有的、关于你系统的事实吗？** 哪些输出必须逐字节一致，哪些时间戳是噪声，哪个遗留行为是客户依赖着的已知 bug。如果是，它就是持久的。模型能猜，但不可能知道。
2. **它编码了一个必须有人负责的决策吗？** 批准一次接口变更、接受一次数据对账不一致、判定一个切片已完成。如果是，它就是持久的，因为责任不会转移给模型。
3. **它是在弥补模型当前做不好的事吗？** 冗长的分步指令、"Y 之前必须先查 X"的规则、定制的拆解逻辑、精心设计的重试提示词。如果是，它就是薄层。写它、测它，并准备好删掉它。

三个测试都过不了的（"写这个是因为感觉更保险"），是下面删除测试的首批候选。

## Harness 代码也是负债

工厂在模型版本之间很脆弱。Yegge 写道，"Gas Town 在 Opus 4.7 上全面散架"，原因是一个"'就再加两件事'的毛病"，后来他在更新的模型上从零重建（[Willison quoting Yegge, Aug 2026](https://simonwillison.net/2026/Aug/4/)；[SED #1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；B）。我的推断（D）：薄层里的每一段代码，都需要一套能在切换前对新模型跑一遍的回归测试，而且每次都要准备删掉其中一部分。

## 一条预算规则（D）

在精巧编排上的投入，半衰期大约是一代模型；在判定基准上的投入会复利。对一个数百万行的遗留系统来说，"AI-ready"的意思是**可验证**：遗留行为被固化为可执行的规格，基础设施能以 agent 的规模去跑它们，契约决策有人负责。在 2027 年把钱花在这上面的组织，到 2028 年无论出现什么 agent 都能用得上。

作为工厂预算的起步分配，我会把大部分工程投入放在右列，而让左列保持刻意的轻薄、随时可抛。对于正确的比例，我还没有实测数据；不管你选什么数字，都把它当作一个假设，每次模型升级后再回头审视。

[AUTHOR NOTE: 可选：用一句话说说你预计最先删掉自己工厂 harness 的哪一部分。泛化表述，不提内部名称。]

## 周一就能做的事

1. **给工厂代码分类。** 过一遍你的 harness 仓库，按上表把每个组件标成"薄层"或"持久层"，分别数一下行数。
2. **做一次删除测试。** 删掉一大段提示词或规划部分，重跑内部评测集，比较通过率和每个解出任务的 token 消耗。Anthropic 那个 80% 的结果暗示，你可能损失不了多少。
3. **建一套模型升级回归测试。** 固定 20–50 个有代表性的迁移任务，配上受保护的判定基准，在切换任何模型之前都能跑一遍。
4. **挪预算。** 下个季度，至少把一名工程师从提示词和编排调优，调到判定基准构建或 CI 扩容上。
5. **给持久层指定负责人。** 判定基准、规格决策、构建基础设施、治理、评审负载——每一项都要有一个具名的负责人，而不是一个共享频道。

下一篇：把这些拼起来。一个 30 年 Java 系统的六步计划。
