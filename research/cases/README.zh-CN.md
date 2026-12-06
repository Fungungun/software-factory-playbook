[English](README.md) · **简体中文** <!-- lang-switch -->

# 行业案例：AI 驱动的迁移与"软件工厂"

每个案例一个文件，遵循 `research/README.md` 中的模板（字段已译为英文）。原始笔记：`research/literature-review/research_notes/AI software factories for legacy modernization/`（大部分案例见 02；Meta 和 TRACTOR 见 01；Cursor 和 Anthropic C 编译器见 03；CI 负载见 04）。除文件中另有说明外，一手来源均于 2026-12-02 重新核对。所有数字均为 **[截至 2026-12-02]**。

**分级约定**（出自 `docs/quality-bar.md`）：**A** = 我们自己的实验（目前还没有）；**B** = 一手公开来源（论文、官方工程博客、演讲页面、客户案例页——厂商页面只在"厂商说了 X"这个意义上算 B）；**C** = 二手转述（媒体、摘要网站、第三方引述他人）、泛泛的播客观点、厂商谈论其客户；**D** = 预测以及我们自己的推断。播客或演讲中讲者本人的话，如果有文字稿（节目页面或已发布的文字稿）可供核对，则**引语为 B**；没有文字稿则仍为 C。任何预测**无论来源如何都是 D**：写作"引语 B，预测 D"（例如通过 Senra/Knowledge Project 文字稿核对的 Lütke，通过 SE Daily #1980 文字稿核对的 Yegge）。每个数字还单独标注类型：**实测 / 估算 / 声称 / 预测**。等级和类型相互独立：B 级来源给出的也可能只是一个估算。

## 索引

| 案例 | 年份 | 迁移 | 规模 | 验证方法 | 最有力的实测结果 | 等级 | 文件 |
|---|---|---|---|---|---|---|---|
| Amazon Q Developer Java 升级 | 2024 | Java 8/11 → 17 | "tens of thousands"（数万）个应用；超过 50% 的生产 Java 系统 | 人工代码评审（据其描述） | 79% 的自动生成代码评审原样上线（未给方法） | B（估算） | [2024-amazon-java-upgrades.zh-CN.md](2024-amazon-java-upgrades.zh-CN.md) |
| Meta Kotlinator | 2024 | Java → Kotlin（基于规则，无 LLM） | 数千万行代码，已完成超过 50% | 构建、linter、构建错误修复 | 每次远程转换约 30 分钟；约 200 个确定性步骤 | B | [2024-meta-java-to-kotlin.zh-CN.md](2024-meta-java-to-kotlin.zh-CN.md) |
| Google 内部迁移 | 2025 | int32→int64、JUnit3→4、Joda→java.time，39 次迁移 | 5 亿多行的代码库；93,574 处编辑 | 构建/测试闸门 + 每个 CL 人工评审 | 93,574 处编辑中 69.46% 由 LLM 完成；87% 的 JUnit 代码原样提交 | B | [2025-google-llm-migrations.zh-CN.md](2025-google-llm-migrations.zh-CN.md) |
| Airbnb Enzyme → RTL | 2025 | 测试框架迁移 | 约 3.5k 个测试文件，6 周 | 每步 lint + 类型检查 + 测试 | 首轮 4 小时完成 75%；4 天后 97%；最后 3% 人工一周完成 | B | [2025-airbnb-enzyme-to-rtl.zh-CN.md](2025-airbnb-enzyme-to-rtl.zh-CN.md) |
| Nubank / Devin | 2025 | 把 ETL 单体拆成子模块 | 超过 600 万行；约 10 万个数据类 | 基于过往迁移的内部基准测试 | 微调后基准分数翻倍（无具体数字） | B（厂商） | [2025-nubank-devin-etl-monolith.zh-CN.md](2025-nubank-devin-etl-monolith.zh-CN.md) |
| Anthropic C 编译器 | 2026 | 从零构建（用 Rust 写 C 编译器） | 约 10 万行 Rust，16 个 agent，2 周 | 测试套件、GCC 参考判定基准、delta debugging | 能在 3 种架构上构建 Linux 6.9；约 2 万美元 | B | [2026-anthropic-c-compiler.zh-CN.md](2026-anthropic-c-compiler.zh-CN.md) |
| Anthropic + Linear CI 负载 | 2026 | 无（基础设施） | 全公司 CI | 不适用 | 6 个月 CI 任务量涨 25 倍；Linear 每月节省 87k runner 分钟（11.8%） | B | [2026-anthropic-linear-ci-load.zh-CN.md](2026-anthropic-linear-ci-load.zh-CN.md) |
| Brex Micronaut 3 → 4 | 2026 | 框架升级，JVM 微服务 | 180 个服务 | 本地构建 + 自我修正 | 1 名工程师 × 1 个月完成 180 个服务，对比此前 3 人 × 1 个季度完成 50 个 → 人均 32 倍（真实基线） | B | [2026-brex-micronaut-cursor.zh-CN.md](2026-brex-micronaut-cursor.zh-CN.md) |
| Bun Zig → Rust | 2026 | 跨语言，系统级运行时 | 535,496 行 Zig → 约 78 万行 Rust，11 天 | 与语言无关的测试套件（100 万条断言）、对抗式评审者、模糊测试 | 合入时测试 100% 通过；19 个已知回归；约 16.5 万美元 token | B（所有者 = 模型厂商） | [2026-bun-zig-to-rust.zh-CN.md](2026-bun-zig-to-rust.zh-CN.md) |
| Cursor 长时间运行 agent | 2026 | 大部分从零构建；Solid → React | 超过 100 万行的浏览器；迁移 +266K/−193K | CI + 裁判 agent | 20 个加锁 agent = 2–3 个的吞吐量（协调方面的发现） | B | [2026-cursor-long-running-agents.zh-CN.md](2026-cursor-long-running-agents.zh-CN.md) |
| DARPA TRACTOR 第 1 轮 | 2026 | C → Rust（6 支团队） | 150 个基准测试 + 2 个小项目 | **独立的**留出测试（MIT LL） | 最佳正确率 98.7%；平均失败率 17.8%；正确性上静态方法 > LLM | B（独立） | [2026-darpa-tractor-round1.zh-CN.md](2026-darpa-tractor-round1.zh-CN.md) |
| GitHub Copilot 运行时 | 2026 | TypeScript → Rust，增量 | 832,378 行 Rust，128 个 PR，约 14.5 周 | 冻结的 E2E 测试（175k 行）作为判定基准 | 约 12 万美元 token + 约 3 个开发者周；"dozens"（数十个）回归，全部已修复 | B（厂商自家产品） | [2026-github-copilot-runtime-rust.zh-CN.md](2026-github-copilot-runtime-rust.zh-CN.md) |
| Microsoft C/C++ → Rust | 2026 | C/C++ → Rust 研究；Windows 工具链 | 目标：全部 C/C++；约 3 万行的里程碑 | 差分 + 留出测试、规格、F*/Lean、Verus | 2025 年 1 月 → 2026 年 2 月的成熟度阶梯（定性） | B（项目）/ 引语 C，预测 D（2030 目标，已收回） | [2026-microsoft-c-cpp-to-rust.zh-CN.md](2026-microsoft-c-cpp-to-rust.zh-CN.md) |
| OpenAI Habitat | 2026 | Python → Rust 服务 | 服务峰值超过 2,000 万 rps；未给 LOC | 未描述 | 95% 的生产流量跑在 Rust 上；CPU 效率 6 倍、内存效率 15 倍（无方法） | B | [2026-openai-habitat-rust.zh-CN.md](2026-openai-habitat-rust.zh-CN.md) |
| Shopify / Lütke 工厂 | 2026 | 仓库系统"重写"；Ruby → Rust 渲染器 | 全公司；无 LOC | 逐字节比对（渲染器）、验收测试 | 无量化结果；基础设施：CI 需扩容约 10 倍（定性） | B（文字稿引语；基础设施博文）/ D（预测） | [2026-shopify-factories-lutke.zh-CN.md](2026-shopify-factories-lutke.zh-CN.md) |
| Stripe Minions + Scala → Java | 2026 | 通用 PR；1 万行 Scala → Java | 每周合入超过 1,300 个 PR | CI + 人工评审 | 每周合入超过 1,300 个完全由 agent 编写的 PR | B | [2026-stripe-minions-scala-to-java.zh-CN.md](2026-stripe-minions-scala-to-java.zh-CN.md) |
| Uber agentic SDLC | 2026 | 250 多次自动化迁移 | 累计约 900 万行 | 未描述（演讲页面） | 超过 70% 的 PR"involve"（涉及）agent（采用率指标） | B（演讲页面）/ C | [2026-uber-agentic-sdlc-software-factory.zh-CN.md](2026-uber-agentic-sdlc-software-factory.zh-CN.md) |
| Wiz / Claude Code | 2026 | Python → Go；C++ → Go | 5 万 + 2 万行 | "10 hours of testing"（10 小时测试，方法未给出） | pypdf 约 20 小时移植完成；生产环境快 2 倍以上 | B（厂商） | [2026-wiz-python-cpp-to-go.zh-CN.md](2026-wiz-python-cpp-to-go.zh-CN.md) |
| Yegge Gas Town / Wheelhouse | 2026 | 无（从零开发游戏功能） | 18–20 个 agent 席位，一个人 | 人工闸门（回滚之后） | 无实测；记录了失败模式 | B（文字稿引语；产物）/ D（预测；作为生产力证据） | [2026-yegge-gas-town-software-factory.zh-CN.md](2026-yegge-gas-town-software-factory.zh-CN.md) |

未单独成文（只有 C 级或未经核实的来源）：Salesforce 231 → 13 天（C）、Xbox .NET 6 → 8"88% less effort"（工作量减少 88%）（C）、IBM watsonx Code Assistant for Z 的百分比（C/D）、Factory.ai"550k hours"（55 万小时）（D）、AWS Transform 累计总数（见 Amazon 文件）、Cursor 的 Faire/Navan（见 Brex 文件）、Moderne/OpenRewrite 的定位，以及未经核实的 Graphite/Shopify 合并队列数字。

## 跨案例综合：已证实的 vs 声称的

**已证实的。** 有一手来源和真实数字支撑的结论有五条。（1）在边界清晰、可机械化描述的迁移中，LLM agent 能完成大部分编辑。Google 实测 69–80% 的编辑或字符由 LLM 生成，87% 的 JUnit 产出原样提交。Airbnb 自动化完成了 3.5k 个测试文件中的 97%。Brex 用一个人月迁移了 180 个 JVM 服务。（2）只要有强判定基准（oracle），大型跨语言移植可以在几周内完成。Bun（53.5 万行，11 天合入，约 16.5 万美元）和 GitHub（83.2 万行，约 14.5 周，约 12 万美元外加约 3 个开发者周）都公布了 token 账单和回归数量。（3）协调设计很关键。Cursor 实测 20 个加锁 agent 的吞吐量只相当于 2–3 个。Anthropic 的 16 个 agent 在单一整体式失败上没有任何加速，直到把 GCC 判定基准切片才解决。（4）agent 带来的工作量会先压垮基础设施和评审，然后才轮到生成环节：Anthropic 的 CI 任务量 6 个月涨了 25 倍，Google 按评审能力限制变更数量，Shopify 报告了"slop grenades"（垃圾手雷）。（5）仅有的独立评测是 TRACTOR 和 arXiv 上的复测，二者都基于小程序。它们发现，规则方法在正确性上胜过 LLM，而自建的检查会漏掉真实缺陷（被复测的 11 个工具全都交付了有缺陷的翻译）。

**只是估算或声称的。** 几乎每一个提速数字都是拿来跟估算的人工基线比的：Amazon 的 4,500 人年、Google 的"50%"（"no concrete wall-clock effort measurements"（没有具体的实际耗时测量））、Nubank 的 8 倍/12 倍（同一页面上两个数并存）、Stripe 的 10 周、Wiz 的 2–3 个月，以及 Bun 和 GitHub 的反事实估算。Brex 是少有的拥有真实此前基线的案例。节省的金额大多是升级本身的收益（Amazon 的 2.6 亿美元来自 Java 17 带来的主机缩减），而不是使用 AI 的收益。全公司层面的数字，如 Uber 的"超过 70% 的 PR 涉及 agent"、Shopify 的"约 50% 的 PR 来自 River"、Stripe 每周 1,300 个 PR，衡量的是采用率和数量，而不是工作量或质量。没有任何案例公布 6–12 个月内的上线后缺陷率或事故率。

**属于预测的。** Lütke 的"replace all human code within… 6 to 12 months"（在……6 到 12 个月内替换所有人写的代码）（一个全球范围、以安全为语境的预测，被误报成了 Shopify 的计划）、Microsoft 已收回的 2030 C/C++ 目标，以及 Yegge 的 18–24 个月适应期。以上全部按 D 处理。

**跨案例反复出现的模式**（我们的推断，D）：
- 真正干活的是判定基准。每一个可信的结果背后都有一个 agent 改不了的可执行判定基准：与语言无关的测试套件、冻结的 E2E 测试、逐字节输出比对、留出测试（held-out tests），或参考编译器。
- 混合方案胜过纯 agent。模式是：主体用确定性配方，长尾交给 LLM；Meta、Brex、Uber、Stripe、Google 和 TRACTOR 都是如此。
- 工作的形态是可预测的：第一轮很快，接着是几天的调优，最后约 3% 要人工收尾。
- 利益冲突无处不在。最有力的跨语言案例都是模型或工具厂商在自家产品上做的。

**对 300 万行多服务 Java 现代化项目的意义。** 现有证据支持现在就用软件工厂来做 JVM 内部的升级和框架迁移（Google、Brex、Meta）。跨语言或架构级的重写，需要先构建行为判定基准，并测出我们自己的基线。这些案例并没有证明在这种规模下可以完成多服务的架构级现代化；这一点仍有待证明，最好是由我们自己的 A 级实验室实验来证明。
