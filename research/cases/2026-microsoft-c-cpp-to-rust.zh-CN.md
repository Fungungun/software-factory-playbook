[English](2026-microsoft-c-cpp-to-rust.md) · **简体中文** <!-- lang-switch -->

# Microsoft："到 2030 年消灭每一行 C 和 C++"——目标、收回，以及 CoreAI 现代化项目

核实状态：InfoWorld/The Register 的转述已核对；"Cheap code, precious trust" 一手文章已于 2026-12-02 阅读（笔记文件 02，Q7；核实日志第 32–34 行）。

## 摘要卡

- **来源：**
  - Galen Hunt（杰出工程师）的 LinkedIn 帖子，约 2025 年 12 月 20 日（InfoWorld 12 月 24 日的报道称"four days ago"），引用于：The Register，2025 年 12 月 24 日（12 月 29 日更新）— https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration ；InfoWorld，2025 年 12 月 24 日 — https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html ；Windows Central — https://www.windowscentral.com/microsoft/windows-11/my-goal-is-to-eliminate-every-line-of-c-and-c-from-microsoft-by-2030-microsoft-bets-on-ai-to-finally-modernize-windows ；TechRadar — https://www.techradar.com/computing/cloud-computing/microsoft-engineer-clarifies-speculation-around-plans-to-eliminate-c-c-languages-by-2030
  - Sriram Rajamani（CVP）和 Tim Bozarth（CVP），"Cheap code, precious trust: Code modernization at scale"，Microsoft Command Line，2026 年 10 月 26 日 — https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
  - KB ID：暂无
- **证据等级（evidence grade）：** 2030 目标及其收回：引语为 **C**（逐字引用，但经媒体转述；LinkedIn 原帖未直接阅读）；目标和 North Star（北极星目标）作为预测为 **D**（"引语 C，预测 D"）。Command Line 文章中的里程碑和方法：**B**（一手）。
- **规模：** 愿景：Microsoft 的全部 C/C++。北极星目标："1 engineer, 1 month, 1 million lines of code"（1 名工程师、1 个月、100 万行代码）。案例：Windows（数亿行；"a 400-million-line codebase"（一个 4 亿行的代码库））迁移到支持 Clang/LLVM 工具链；截至 2025 年 9 月，在人工指导下翻译了约 30,000 行。
- **迁移类型：** C/C++ → Rust（研究性质），外加工具链迁移（从 MSVC 迁到支持 Clang/LLVM）和静态分析问题修复（CodeQL、PREfast、Roslyn）。
- **方法：** "combine AI and Algorithms"（AI 与算法相结合）；agent 担任规划者（"by May 2025, agents had become better planners than our pipelines"（到 2025 年 5 月，agent 已经是比我们的流水线更好的规划者））；**按功能逐个**迁移，而非逐行。
- **验证方法：** 源与目标之间的差分测试；**对 agent 留出的测试**，"so it can't overfit to them"（让它无法对这些测试过拟合）；从代码中提取的形式化规格；模型检测；借助"a TLA+-to-F* and TLA+-to-Lean compiler that we're building"（我们正在构建的 TLA+→F* 和 TLA+→Lean 编译器），在 F* 和 Lean 中做证明；把 C/C++ 翻译"into Verus-verified Rust"（为经 Verus 验证的 Rust）。

## 结果

| 数字 / 表述 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| "My goal is to eliminate every line of C and C++ from Microsoft by 2030"（我的目标是到 2030 年从 Microsoft 消灭每一行 C 和 C++） | **预测 / 目标**——已收回 | [The Register, 24 Dec 2025](https://www.theregister.com/2025/12/24/microsoft_rust_codebase_migration)；[InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html) | 引语 C / 预测 D |
| 北极星目标"1 engineer, 1 month, 1 million lines of code" | 预测 / 目标 | 同上 | 引语 C / 预测 D |
| 收回："Windows is *NOT* being rewritten in Rust with AI"（Windows *并没有*在用 AI 重写为 Rust）；"My team's project is a research project"（我团队的项目是一个研究项目）；InfoWorld："a personal goal, not a corporate one"（个人目标，不是公司目标） | 声称（澄清） | [InfoWorld](https://www.infoworld.com/article/4111553/microsoft-is-not-rewriting-windows-in-rust.html)；[TechRadar](https://www.techradar.com/computing/cloud-computing/microsoft-engineer-clarifies-speculation-around-plans-to-eliminate-c-c-languages-by-2030) | C |
| 2025 年 1 月：生成的 Rust"didn't compile"（编译不过） | 实测（里程碑，定性） | [Command Line, 26 Oct 2026](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/) | B |
| 2025 年 6 月：能编译，但"didn't run correctly or pass tests"（运行不正确或过不了测试） | 实测（里程碑） | 同上 | B |
| 2025 年 9 月："Working translations of approximately 30,000 lines, with manual guidance"（在人工指导下，约 30,000 行可用的翻译） | **实测**（里程碑） | 同上 | B |
| 2026 年 2 月起："Modernizing large codebases with significant automation"（以高度自动化的方式现代化大型代码库） | 声称（无数字） | 同上 | B |
| Windows 代码库（"several hundred million lines"（数亿行）；"400-million-line"）迁移为支持 Clang/LLVM | 声称（给出了范围，未给结果指标） | 同上 | B |

**实测：** 里程碑阶梯（定性）。**估算：** 无。**声称：** 自 2026 年 2 月起的大规模自动化现代化；Windows 工具链迁移。**预测：** 2030 目标；1/1/1M 北极星目标。

## 成本

- 未公布。

## 坑与对策

- 从编译不过的 Rust 到大规模自动化，用了**约 13 个月**（2025 年 1 月 → 2026 年 2 月）——这段爬坡本身就是教训。
- **逐行翻译的效果不如按功能迁移。**
- **agent 会对看得见的测试过拟合** → 把测试留出。
- 公开场合的过度表述（2030 那条帖子）引发了一轮新闻，几天内就被收回。

## 我们的评估

**可信度。** 2030 目标是一条个人招聘帖，且已收回——不要当作公司战略引用。真正有用的是 Command Line 那篇文章：一条坦诚的成熟度阶梯，加上所有工业来源中最形式化的验证技术栈，但大规模阶段没有任何量化结果。

**利益冲突。** 中等：Microsoft 卖 Copilot 和 Azure AI；这篇文章在为自己的研究定位。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **按功能切，不按文件切**：以业务能力/端点为单位切分工作单元，这也契合服务边界。
- agent 永远看不到的**留出测试（held-out tests）**，加上对遗留系统的差分测试——采用成本低。
- 形式化方法（TLA+、F*、Lean、Verus）用于整个 Java 系统群很可能成本过高；可以只针对少数关键状态机（支付、工作流引擎）——D，我们的看法。
- 对一个新的迁移语言对，要预期**以年计的能力爬坡**；为试点阶段预留预算，并设定明确的里程碑（"能编译" → "过测试" → "过留出/差分测试" → "规模化自动化"）。

## 可用于

- **书：** 第 1 章（炒作与收回）；第 6 章（留出测试）；第 9 章（差分测试、形式化规格、Verus）；第 14 章（13 个月的能力阶梯）。
- **文章：** 《从"编译不过"到"规模化"用了 13 个月：Microsoft 的阶梯》；《按功能迁移胜过逐行翻译》；《把你的测试留出来》。
