[English](2025-google-llm-migrations.md) · **简体中文** <!-- lang-switch -->

# Google：LLM 辅助的内部代码迁移（int32→int64 ID、JUnit3→4、Joda-Time→java.time、39 次迁移研究）

核实状态：两篇 arXiv 论文均已于 2026-12-02 通读（HTML 版）（笔记文件 02，Q2；核实日志第 1–5 行）。TF→JAX 论文的结果未获取。

## 摘要卡

- **来源：**
  - Nikolov et al.，"How is Google using AI for internal code migrations?"，arXiv:2501.06972（2025 年 1 月）— https://arxiv.org/html/2501.06972v1 ；摘要页：https://export.arxiv.org/abs/2501.06972
  - Ziftci et al.，"Migrating Code At Scale With LLMs At Google"，arXiv:2504.09691，FSE Companion '25（2025 年 4 月）— https://arxiv.org/html/2504.09691v1 ；DOI https://doi.org/10.1145/3696630.3728542
  - （仅作指引）TF→JAX 多 agent 迁移，arXiv:2603.27296（2026 年 3 月）— https://arxiv.org/pdf/2603.27296 — 结果未读
  - KB ID：暂无
- **证据等级（evidence grade）：** B（公司自己撰写的经验报告；非独立；无原始数据，无误差范围）。
- **规模：** Google Ads 代码库"500+M lines of code"（5 亿多行）；ID 迁移涉及"tens of thousands of code locations across thousands of files"（数千个文件中的数万处代码）。JUnit：5,359 个文件，超过 149,000 行。研究：39 次迁移，595 个变更，93,574 处编辑。
- **迁移类型：** Java/C++ 中的同语言 API/类型/框架迁移（int32→int64 ID、JUnit3→JUnit4、Joda-Time→java.time 等）。
- **方法：** 代码搜索 + 静态分析定位改动点 → 基于 Gemini 的 LLM 生成编辑 → 自动构建/测试校验 → 每个变更列表（CL）都经人工代码评审。研究中的系统每晚运行，只发送通过全部校验的变更。
- **验证方法：** 编译器 + 现有测试 + 强制人工评审。成功指标定义为"AI saving at least 50% of the time for the end-to-end work"（AI 在端到端工作中节省至少 50% 的时间，包括定位改动点、评审和发布）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| ID 迁移：已合入 CL 中 80% 的代码修改完全由 AI 编写（按字符对比 LLM 首个快照与最终提交版本） | **实测**（字符占比） | [arXiv 2501.06972, Jan 2025](https://arxiv.org/html/2501.06972v1) | B |
| ID 迁移：与此前一次类似的人工迁移相比，总耗时"reduced by an estimated 50% as reported by the engineers"（据工程师报告，估计减少 50%） | 估算（工程师自报） | [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1) | B |
| JUnit3→4：3 个月完成 5,359 个文件、超过 149,000 行 | **实测**（产出量与时长） | [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1) | B |
| JUnit：约 87% 的 AI 生成代码未经修改直接提交 | **实测** | [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1) | B |
| Joda-Time："in the small clusters"（在小簇中）节省约 89% 的时间（技术负责人与之前的人工做法比较；"small clusters"定义宽松） | 估算（专家报告） | [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1)；批评意见：[Pith review](https://pith.science/paper/2501.06972)（C） | B |
| 通用工具：补全接受率 38%；AI 完成 67% 的代码字符；超过 8% 的评审意见借助 AI 处理 | Google 实测 | [arXiv 2501.06972](https://arxiv.org/html/2501.06972v1) | B |
| **三名开发者在十二个月内**完成 39 次迁移；595 个变更中 74.45% 由 LLM 生成（仅 LLM，或 LLM 后再经人工） | **实测**（变更占比） | [arXiv 2504.09691, Apr 2025](https://arxiv.org/html/2504.09691v1) | B |
| 93,574 处编辑，其中 64,996 处（69.46%）由 LLM 完成 | **实测**（编辑占比） | [arXiv 2504.09691](https://arxiv.org/html/2504.09691v1) | B |
| 迁移总时间减少约 50%——"We do not have concrete wall-clock effort measurements."（我们没有具体的实际耗时测量。） | 估算（开发者估计） | [arXiv 2504.09691](https://arxiv.org/html/2504.09691v1) | B |
| 有说法称 JUnit 迁移在端到端上并未节省时间 | 第三方声称；未核实 | [Pith review](https://pith.science/paper/2501.06972) | C（未证实） |

**实测：** LLM 生成的字符/编辑/变更占比；迁移的文件数/行数；未经修改直接提交的比例。
**估算：** 所有节省时间的数字（50%、50%、89%）。
**声称：** "over a quarter of new code at Google is AI-generated"（Google 超过四分之一的新代码由 AI 生成，2024 年 10 月财报会上的说法）——未重新核实，不要作为实测引用。
**预测：** 无。

## 成本

- 未公布 token 或算力成本。39 次迁移研究中的人力投入：三名开发者，十二个月（B）。

## 坑与对策

- JUnit 迁移中**评审吞吐量是瓶颈**："The bottleneck in the process was the speed at which engineers could review the changes."（流程的瓶颈在于工程师评审变更的速度。）Google **限制了每周生成的变更数量**，以免评审者被淹没（B，arXiv 2501.06972）。
- "AI 生成代码占比"只是代理指标；论文自己也说它"does not always capture all the value"（并不总能反映全部价值，例如定位改动点、发布上线）。

## 我们的评估

**可信度。** 在所有工业案例中方法披露最好：有定义、有计数，还明确承认时间节省没有实测。但仍属自报，没有缺陷率或回归率，没有原始数据，也没有对照组。

**利益冲突。** 中等：Google 在推 Gemini，但这些是工程论文，自带限定性说明。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- 与工作中**Java 内部**的部分直接相关（API 替换、类型加宽、测试框架迁移、移除废弃库）。"确定性定位改动点 → LLM 编辑 → 构建/测试闸门 → 人工评审"这条流水线可以照搬。
- **先规划评审容量。** 让生成速度匹配评审吞吐量；统计每个 CL 的评审工时。
- 采用 Google 的端到端成功指标（节省 ≥50%，含发现、评审、发布），并记录真实的实际耗时——补上 Google 自己承认的缺口。
- 不可迁移的部分：Google 的 monorepo、构建系统（快速、封闭）和测试基础设施是前提条件，而我们在众多服务之间很可能不具备。这也不能作为跨语言或架构级现代化的证据。

**未解问题。** LLM 编写的 CL 的缺陷率；TF→JAX 多 agent 迁移的结果；每个 CL 的评审工时。

## 可用于

- **书：** 第 2 章（最有力的量化基线）；第 5 章（流水线形态）；第 10 章（评审是瓶颈，限流）；第 12 章（如何定义成功指标）。
- **文章：** 《Google 的 80% 是字符，不是工作量》；《JUnit 的教训：你的工厂只能跑到评审者的速度》。
