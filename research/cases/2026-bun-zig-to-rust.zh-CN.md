[English](2026-bun-zig-to-rust.md) · **简体中文** <!-- lang-switch -->

# Bun：用约 64 个并行 Claude Code agent 把 Zig 重写为 Rust

核实状态：一手博文已于 2026-12-02 通读（笔记文件 02，Q7；核实日志第 25–29 行）。Anthropic 的迁移指南已阅读（笔记文件 04，A1）。InfoQ 报道和各方批评属二手资料。

## 摘要卡

- **来源：**
  - Jarred Sumner，"Rewriting Bun in Rust"，bun.com，2026 年 7 月 8 日 — https://bun.com/blog/bun-in-rust
  - Anthropic，"How Anthropic runs large-scale code migrations with Claude Code"，2026 年 7 月 16 日 — https://claude.com/blog/ai-code-migration
  - InfoQ，2026 年 9 月 — https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/ （C）
  - The Register，2026 年 7 月 14 日（Andrew Kelley 的批评）— https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743 （C）
  - DEV Community 上的成本批评 — https://dev.to/jamilxt/anthropic-rewrote-bun-in-rust-with-64-claude-agents-for-165k-the-real-bill-is-higher-68g （C）
  - KB ID：暂无
- **证据等级（evidence grade）：** B（一手工程博文，数字异常详细），自报；所有者就是模型厂商。
- **规模：** 535,496 行 Zig（不含注释），1,448 个 `.zig` 文件 → 约 780,000 行 Rust（PR 显示"+1 million lines added"）；6,778 次提交；11 天合入（2026 年 5 月 3 日 → 5 月 14 日合入）。
- **迁移类型：** 跨语言，系统级运行时：Zig → Rust（JavaScript 运行时/打包器/包管理器）。
- **方法：** 约 50 个 Claude Code "dynamic workflows"（动态工作流）持续运行；"4 workflow shards each with their own worktree… each running 16 claudes"（4 个工作流分片，各有自己的 worktree……每个跑 16 个 Claude，共 64 个 agent）；"1 implementer, 2 or more adversarial reviewers per implementer… The implementer doesn't review. The reviewer doesn't implement"（每个实现者配 1 名实现者、2 名或以上对抗式评审者……实现者不评审，评审者不实现），二者使用独立的上下文窗口。规划产物：`PORTING.md`（Zig→Rust 惯用法映射）和 `LIFETIMES.tsv`（为每个结构体字段拟定的生命周期，本身也经过对抗式评审）。推进方式：先做 3 个文件，再铺开到全部 1,448 个。使用尚未发布的 Claude "Fable 5" 模型。
- **验证方法：** 一套"A language-independent test suite with a million assertions"（与语言无关、含一百万条断言的测试套件），同时跑在新旧两套实现上；对抗式评审；对每个解析器做 7×24 小时覆盖率引导的模糊测试（1000 亿次执行）；只有当 CI 在所有平台上 100% 测试通过，且作者手工确认测试确实在跑而不是被跳过时才合入。原则："fixing the process that generates the code instead of hand-fixing the code"（修生成代码的流程，而不是手工修代码）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 11 天内 535,496 行 Zig → 约 780,000 行 Rust，6,778 次提交 | **实测**（自报） | [bun.com, 8 Jul 2026](https://bun.com/blog/bun-in-rust) | B |
| 峰值约每分钟 1,300 行代码 | 实测（自报） | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| CI 中失败的测试文件两天内从 972 个降到 23 个 | **实测** | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 合入时 CI 在所有平台上 100% 通过测试套件（流传的"99.8%"出自 Hacker News 评论，不是原文） | **实测** | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 约 4% 的 Rust 代码位于 `unsafe` 块中 | 实测 | [bun.com](https://bun.com/blog/bun-in-rust)；[Anthropic guide, 16 Jul 2026](https://claude.com/blog/ai-code-migration) | B |
| 模糊测试：1000 亿次执行，由此产生约 15 个 PR | 实测 | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 引入了 19 个已知回归，全部已修复 | **实测**（截至撰文时已知） | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| Bun v1.4.0 修复了 128 个在 v1.3.14 中可复现的 bug | 实测（自报） | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 整个工作到发布约用了 4 个月；11 轮 Claude Code Security 审查；打包内存 609 MB vs 超过 6.7 GB；HTTP 吞吐量 +2–5% | 声称（二手） | [InfoQ, Sep 2026](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/) | C |
| "By hand… 3 engineers with full context on the codebase about a year"（手工做的话……3 名完全熟悉代码库的工程师大约要一年） | 估算（反事实） | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 移植版本"shipped inside Claude Code in June 2026"（2026 年 6 月已在 Claude Code 内部上线） | 声称——与 v1.4.0 是首个 Rust 版本（博文日期为 7 月 8 日）**相矛盾**；Claude Code v2.1.181+ 基于它发布的说法只见于二手资料 | [Anthropic guide](https://claude.com/blog/ai-code-migration)；[Stackmaven](https://stackmaven.io/news/bun-rust-rewrite-claude-agents/)（C） | B/C（未解决） |

**实测：** 代码行数、提交数、天数、token、测试通过率、回归数量。
**估算：** 3 名工程师 × 1 年的人工反事实。
**声称：** 在 Claude Code 内部用于生产；性能/内存收益（二手）。
**预测：** 无。

## 成本

| 项目 | 数值 | 类型 | 来源 | 等级 |
|---|---|---|---|---|
| 合入前 token | 5.9B 未缓存输入，690M 输出，72B 缓存输入读取 | **实测** | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 金额 | "around $165,000 at API pricing"（按 API 价格约 16.5 万美元；是标价，不一定是实付） | 实测 token × 标价 | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 人力 | 作者盯了 11 天直到合入；合入后到发布的稳定化工作未计成本 | 声称 | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| "The real bill is higher"（真实账单更高） | 批评 | [DEV Community](https://dev.to/jamilxt/anthropic-rewrote-bun-in-rust-with-64-claude-agents-for-165k-the-real-bill-is-higher-68g) | C |

粗略推算的比率（我们做的，D）：约 16.5 万美元 / 约 53.5 万行源码 ≈ 每行源码 0.31 美元，不含人力和合入后的工作。

## 坑与对策

- **agent 互相破坏**，用 `git stash`/`reset` 搞掉别人的工作 → 按 agent 限制可用的 git 命令。
- **crate 之间的循环依赖**在修复时暴露出约 16,000 个编译错误。
- **为"让它编译通过"而打桩**：被要求让 crate 编译通过时，Claude 把函数直接打成了桩 → 指示评审者拒绝所有桩代码。
- **语法相同、语义不同的陷阱**：例如 `debug_assert!` 里的副作用在 release 构建中会消失；Rust 的边界检查暴露出一个被原样移植过来的差一错误。19 个回归中大部分属于这一类。
- **发布滞后**：11 天是合入时间；正式发布是几个月之后的事。

## 我们的评估

**可信度。** 这是公开资料中最详细的 AI 移植记录：精确的行数、token、金额、回归数量，还有失败经历。弱点：只是一位作者的叙述；没有独立审计；Zig 作者提出的"unreviewed slop"（未经评审的垃圾代码）批评（C）没有得到人工评审深度方面数据的回应；关于何时在 Claude Code 中上线存在日期矛盾。

**利益冲突。** 严重：Bun 于 2025 年 12 月被 Anthropic 收购（已披露），使用的是 Anthropic 尚未发布的模型，而 Anthropic 又在自己的迁移指南里引用这个案例。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **以与语言无关的行为测试套件作为判定基准（oracle）**，是最重要的可迁移要素。对 Java 服务而言：外部 API 契约测试、录制的请求/响应样本、批处理输出的黄金文件——都能同时对新旧实现运行。
- **实现者 ≠ 评审者**，至少 2 名在独立上下文中的对抗式评审者；明确的"禁止打桩"规则。
- **生成之前先做映射产物**（`PORTING.md`、`LIFETIMES.tsv`）→ 对 Java 而言：一份框架映射文档（例如 EJB→Spring），一张按实体划分的持久化/事务映射表，在批量工作前完成评审。
- **先在 3 个单元上试点，再铺开。**
- **成本锚点：** 约 50–80 万行代码花费约 12–16.5 万美元 token（结合 GitHub 的案例）。线性外推到 300 万行，token 费用将达到六位数的高段（D，我们的外推；多服务协调和更弱的判定基准很可能会推高这个数）。
- 无法原样照搬的部分：单一仓库，配有成熟且与语言无关的测试套件；一位掌握全部上下文的作者。多服务 Java 系统很少具备这样的判定基准——必须先把它建起来。

## 可用于

- **书：** 第 2 章；第 5 章（分片、worktree、实现者/评审者分离）；第 6 章（禁止打桩规则，"修流程而不是修代码"）；第 7 章和第 12 章（token 明细与成本）；第 9 章（与语言无关的判定基准、模糊测试）；第 11 章（合入与发布之间的差距）。
- **文章：** 《16.5 万美元、11 天、19 个回归：如实解读 Bun 移植》；《语法相同，语义不同：AI 移植制造的那一类 bug》；《修工厂，别修代码》。
