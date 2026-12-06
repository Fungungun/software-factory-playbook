[English](2026-github-copilot-runtime-rust.md) · **简体中文** <!-- lang-switch -->

# GitHub：Copilot agent 运行时从 TypeScript 迁到 Rust，主要由 Copilot agent 完成移植

核实状态：一手博文已于 2026-12-02 阅读（笔记文件 02，Q7；核实日志第 30 行）。

## 摘要卡

- **来源：** Stephen Toub（Microsoft 杰出工程师），"Migrating the GitHub Copilot runtime to Rust using Copilot"，GitHub Blog，2026 年 9 月 16 日发布，2026 年 9 月 23 日更新 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/ 。对比文章：The New Stack — https://thenewstack.io/github-copilot-anthropic-rust-migration/ （C）。KB ID：暂无。
- **证据等级（evidence grade）：** B（一手工程博文），自报。
- **规模：** 832,378 行生产 Rust 代码 + 468,689 行 Rust 单元测试；174,675 行 TypeScript 端到端（E2E）测试（保留下来作为判定基准（oracle））；向 `main` 提交 128 个 PR；移植窗口约 14.5 周；2026 年 8 月 21 日生产代码 100% 为 Rust。
- **迁移类型：** 跨语言：TypeScript → Rust，对象是一个生产环境的 agent 运行时，**增量**交付（没有一次性大切换）。
- **方法：** "AI agents wrote most of the code"（大部分代码由 AI agent 编写）；一名开发者主导；一个团队提供互操作层、SDK FFI、打包和评审。移植通过 128 个 PR 合入，与此同时每周还有数百个其他 PR 持续合入 `main`。
- **验证方法：** **移植期间不重写**的 E2E 测试（"or else you lose your oracle"（否则你就失去了判定基准））；Rust 单元测试；增量发布（窗口期内 135 次发布：100 次预发布，35 次稳定版）；跟踪公开的质量相关 issue 趋势。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 832,378 行生产 Rust；468,689 行 Rust 单元测试；174,675 行 TS E2E 测试 | **实测**（自报） | [GitHub Blog, 16 Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| 约 14.5 周内 128 个移植 PR；135 次发布（100 次预发布，35 次稳定版）；2026 年 8 月 21 日达到 100% Rust | **实测** | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| 截至 2026 年 9 月 14 日，"dozens of known port regressions, all fixed"（数十个已知的移植回归，全部已修复）；大多是正确性问题，部分是性能问题；有些进入了稳定版；没有一个涉及 `unsafe` | **实测**（已知，但没有精确数字） | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| 公开质量 issue 趋势未出现"meaningful quality concern spike"（值得关注的质量问题激增） | 实测（方法未详述） | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| 在多会话负载下快"15.9x"（15.9 倍），并明确说明"not universally"（并非处处都快） | 实测（特定负载） | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| "would have taken a whole team of developers a year or two before agents"（在有 agent 之前，这需要整个开发团队干一两年） | 估算（反事实） | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| 作者预计还会有"a trickle of corner-case regressions"（零星的边角回归） | 预测 | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | D |

## 成本

| 项目 | 数值 | 类型 | 来源 | 等级 |
|---|---|---|---|---|
| Token | 共约 136.3B；prompt 缓存命中率 96.22% | **实测** | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| Token 账单 | 约 12 万美元 | 实测 | 同上 | B |
| 开发者时间 | "roughly three weeks"（大约三周）（移植 PR ≈ 作者全部 PR 的 20%） | 估算（归因） | 同上 | B |
| 团队支持 | 互操作层、SDK FFI、打包、评审——未计成本 | 声称 | 同上 | B |

## 坑与对策（报告中列出的根因类别）

1. **行为契约不同**：例如 TypeScript 的 `number` 被移植成 `f64`，ID 被序列化成 `42.0`。
2. **状态 / 所有权 / 生命周期行为发生变化。**
3. 功能**漏迁或只迁了一部分**。
4. **判定基准被篡改的风险** → "Protect the oracle from the agent"（保护判定基准，别让 agent 碰）：负责实现的 agent 未经监督不得削弱测试、更新快照或抬高基线。作者说，开工前本应把 E2E 测试再加强一些。

## 我们的评估

**可信度。** 作为自报材料可信度高：精确的行数、发布次数、token 账单、坦诚的回归分类，还承认有回归进入了稳定版。弱点："dozens"不是精确数字；没有发布后的事故数据；没有独立审计。

**利益冲突。** 很强：GitHub/Microsoft 卖的就是 Copilot，而移植正是用 Copilot 做的。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **主干持续前进的同时增量合入**（128 个 PR、135 次发布、不冻结）是在线多服务系统的正确模式——相当于 PR 粒度的绞杀者模式（strangler fig）。
- **冻结判定基准**：E2E/契约测试对负责实现的 agent 只读；快照或基线的变更需要人工签字确认。开工前先加强这些测试。
- 三类回归可以对应到 Java 现代化中：数值/序列化契约漂移（例如 `BigDecimal`、日期时间、JSON null）、事务/会话生命周期变化，以及悄无声息丢掉的功能。为每一类都建立检查。
- 成本锚点：约 83 万行代码，约 12 万美元 token + 约 3 个开发者周 + 团队支持（B）。高缓存命中率（96%）是账单可以承受的关键——设计 prompt 时要考虑缓存。

## 可用于

- **书：** 第 6 章（保护判定基准）；第 9 章（E2E 测试作为判定基准；回归分类）；第 11 章（软件工厂下的增量交付）；第 12 章（token 账单、缓存命中率、人力时间）。
- **文章：** 《保护判定基准，别让 agent 碰》；《AI 移植出错的三种方式：契约、生命周期、遗漏》；《12 万美元加三周：用数字看 GitHub 的移植》。
