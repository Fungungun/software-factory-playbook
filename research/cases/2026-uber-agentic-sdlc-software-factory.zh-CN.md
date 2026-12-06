[English](2026-uber-agentic-sdlc-software-factory.md) · **简体中文** <!-- lang-switch -->

# Uber："Agentic SDLC"与内部软件工厂（250+ 次自动化迁移，约 900 万行代码）

核实状态：AI Engineer 演讲页面已于 2026-12-02 阅读（笔记文件 02，Q6；核实日志第 40 行）。Pragmatic Engineer（付费墙）、uReview 博客和 ZenML 摘要未核实。笔记文件 04 中的 CI 论文已对照 arXiv 核实。

## 摘要卡

- **来源：**
  - 演讲：Uday Kiran Medisetty、Adam Huda，"Agentic SDLC at Uber: Building Blocks for Uber's Software Factory"，AI Engineer World's Fair 2026 — https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory
  - Pragmatic Engineer，"How Uber uses AI for development" — https://newsletter.pragmaticengineer.com/p/how-uber-uses-ai-for-development?open=false （C，付费墙）
  - Uber 博客，uReview（2025 年 8 月）— https://www.uber.com/blog/ureview/ （未抓取）；ZenML 摘要 — https://www.zenml.io/llmops-database/building-a-managed-software-factory-with-agentic-ai （C）
  - JUnit/OpenRewrite 相关转述 — https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/ （C，可信度低的聚合站）
  - CI：Juloori et al.，"CI at Scale: Lean, Green, and Fast"，arXiv 2501.03440 — https://arxiv.org/abs/2501.03440v1
  - KB ID：暂无
- **证据等级（evidence grade）：** 演讲页面上的数字为 B；关于 agent 的其他内容均为 C。
- **规模：** 250 多次自动化迁移，累计覆盖约 900 万行代码；每周约 65k 个 diff（C）。
- **迁移类型：** 大量自动化迁移（演讲页面未说明类型）；JUnit 迁移（C）。
- **方法（C，未核实）：** "Shepherd"编排层；"Minion" agent；uReview 自动代码评审。JUnit 迁移采用确定性 + AI 的混合方案（OpenRewrite 做转换，AI 做调试）。
- **验证方法：** 演讲页面未描述。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| ">70% of PRs now **involve** local or cloud agents"（超过 70% 的 PR 现在都**涉及**本地或云端 agent）（早先的笔记写成了"produce"（产出）——已更正） | 实测（采用率） | [AI Engineer talk page, 2026](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory) | B |
| "lines of code per engineer doubled year over year"（人均代码行数同比翻倍） | 实测（产出） | 同上 | B |
| ">250 automated migrations, cumulatively covering nine million lines of code"（250 多次自动化迁移，累计覆盖九百万行代码） | 实测（量） | 同上 | B |
| 演讲页面自己写道："These measure adoption, output, and toil reduction"（这些衡量的是采用率、产出和杂活的减少） | 保留说明 | 同上 | B |
| 11% 的 PR 由 agent 发起；IDE 内 65–72% 的代码由 AI 生成 | 实测（不同指标；表面上与"超过 70% 涉及"相矛盾） | [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/how-uber-uses-ai-for-development?open=false) | C（未证实） |
| uReview 分析了每周约 65k 个 diff 中的 90% 以上；评审耗时中位数 4 分钟；超过 75% 被评为"useful"（有用）；5,000 多个 Minion diff | 声称 | [ZenML summary](https://www.zenml.io/llmops-database/building-a-managed-software-factory-with-agentic-ai)；[Uber blog](https://www.uber.com/blog/ureview/) | C（未证实） |
| JUnit：GenAI 一次迁移多个测试文件时失败 → 改用 OpenRewrite 做确定性转换，AI 负责调试 | 声称（反面证据） | [zylos.ai](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/) | C（未证实） |
| CI：在 Go/iOS/Android monorepo 上，资源用量 −53%，CPU −44%，P95 等待时间 −37%（机器学习预测构建时间，推测执行阈值） | **实测** | [arXiv 2501.03440](https://arxiv.org/abs/2501.03440v1) | B |

**实测：** 采用率/产出指标；CI 改进。**估算 / 预测：** 无。**声称：** 编排组件；评审统计。

## 成本

- 没有 agent 成本数字。上面的 CI 节省属于基础设施，不是 agent 成本。

## 坑与对策

- 纯 GenAI 批量迁移 JUnit 失败 → 改用确定性的 OpenRewrite + AI（C）。
- 指标混淆："涉及 agent"、"由 agent 发起"和"IDE 内 AI 生成"是三个不同的数字。

## 我们的评估

**可信度。** 中等。演讲页面是一手资料，但给出的是采用率/产出指标，而且页面自己也是这么标注的——不是质量或工作量。大部分细节来自未经核实的摘要。

**利益冲突。** 低到中等（内部平台；会议演讲兼有招聘/品牌作用）。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- Uber 是组织形态上最接近的参照：服务多、仓库/monorepo 多、Java 是其中一种语言、由一个平台团队负责**数百次自动化迁移**。把迁移平台当作产品（而不是一次性项目）来做，这个思路直接相关。
- 对 Java 测试和 API 迁移，应首先尝试 **OpenRewrite + AI** 的混合方案。
- 尽早投入 CI 效率（机器学习预测构建时间、优先跑短构建）——agent 负载只会越来越大。
- 仔细定义指标：把采用率、产出、被接受的变更、节省的工作量和缺陷分开统计。

## 可用于

- **书：** 第 5 章（迁移平台即产品）；第 8 章（大规模 CI）；第 12 章（指标规范：涉及 vs 产出）。
- **文章：** 《"70% 的 PR 涉及 agent"——这说明了什么，又不说明什么》；《Uber 为什么在 JUnit 迁移上回到了 OpenRewrite》。
