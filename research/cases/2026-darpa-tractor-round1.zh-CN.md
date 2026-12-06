[English](2026-darpa-tractor-round1.md) · **简体中文** <!-- lang-switch -->

# DARPA TRACTOR：对 C → Rust 翻译器的首次独立评测（第 1 轮）

核实状态：第 1 轮报告、MIT LL 基准测试页面和 DARPA 项目页面已于 2026-12-02 核对（笔记文件 01，Q3）。配套资料：对学术界 LLM C→Rust 工具的独立复测（arXiv 2611.23839），同样已对照全文核对。

## 摘要卡

- **来源：**
  - Okhravi、Luther、McQuoid、Ogden、Mak、Strega、Burow（MIT Lincoln Laboratory），*First Test & Evaluation Report for TRACTOR C to Rust Translators*，2026 年 10 月 13 日，Distribution A — https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf （链接自 https://www.ll.mit.edu/tractor ）
  - DARPA 项目页面 — https://www.darpa.mil/research/programs/translating-all-c-to-rust （项目经理现列为 Stephen Kuhn；启动时的项目经理是 Dan Wallach，未重新核对）
  - 基准测试说明：Okhravi et al.，arXiv 2609.25121 — https://arxiv.org/abs/2609.25121 （不含评测结果）
  - 配套：Hassnain et al.，"Re-Testing LLM-Based C-to-Rust Translations Against Their Original C"，arXiv 2611.23839，2026 年 11 月 18 日 — https://arxiv.org/abs/2611.23839
  - KB ID：暂无
- **证据等级（evidence grade）：** B——而且难得是**独立的**：测试与评估机构（MIT LL）不是参赛方。
- **规模：** 小型基准程序：Battery 01 的 150 个测试（C 基础特性）；里程碑项目 P00（Perlin 噪声库）和 P01（SPHINCS 密码库）。不是大型遗留代码库。
- **迁移类型：** C → Rust（安全、地道的 Rust，"at the quality and style of a skilled Rust developer"（达到熟练 Rust 开发者的质量和风格））。
- **方法：** 六支参赛团队——Aarno Labs、Galois、Intel、University of Washington、University of Wisconsin、Yale——分别使用静态/动态分析、LLM 或二者混合。每六个月发布一组新的基准测试。
- **验证方法：** 独立的留出测试（held-out tests）组，从功能正确性、安全性（每个测试中的 unsafe 操作数）、相对 C 的性能、地道程度（可读性/语法/类型，满分 3）几个方面打分。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 最佳功能正确性：Yale 98.7%（148/150）；Aarno Labs 95.3%（143/150） | **实测（独立）** | [TRACTOR Round 1, 13 Oct 2026](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf) | B |
| 各参赛方平均失败率：17.8% | **实测（独立）** | 同上 | B |
| 安全性：Intel 最好，每个测试约 1.55–1.56 个 unsafe 操作，59.3% 的测试零 unsafe；Aarno 最差，每个测试 13.62 个，15.2% 零 unsafe | **实测（独立）** | 同上 | B |
| 性能：Wisconsin 最快，相对 C 的开销中位数为 4% | **实测（独立）** | 同上 | B |
| 地道程度：Intel 最好（满分 3 分，得 2.67 / 2.89 / 2.67） | 实测（评分细则） | 同上 | B |
| P00/P01：Aarno、Intel、Wisconsin、Yale 功能均达到 100%（40/40） | **实测（独立）** | 同上 | B |
| "static-analysis-based approaches achieve higher functional correctness, while LLM-based approaches produce more idiomatic Rust; hybrids may be best"（基于静态分析的方法功能正确性更高，基于 LLM 的方法产出的 Rust 更地道；混合方案可能最好）；LLM 流水线的表现"driven more by orchestration choices than by model selection"（更多取决于编排选择，而非模型选择） | 评测方的结论 | 同上 | B |
| Battery 02 / Project 02 已于 2026 年 9 月前发布 | 声称（仅见于搜索摘要） | — | 未证实 |

### 配套：对学术界 LLM C→Rust 工具的独立复测（arXiv 2611.23839，2026 年 11 月 18 日；B）

| 数字 | 类型 |
|---|---|
| 调研了 34 个翻译器；只有 1 个报告测试过自己的正确性检查；11 个发布了可运行的 C + Rust；这 11 个全部被复测 | 实测 |
| **11 个全部交付了有缺陷的翻译**：126 个翻译中共有 160 个缺陷；93 个是普通输入下的直接错误；54 个是边界输入下的缺陷 | **实测（独立）** |
| 这些系统自带的检查放过了 86 个有缺陷的翻译；其中 81 个，检查从未运行过能暴露问题的输入 | **实测（独立）** |
| harness 的检错能力（变异分析）从捕获 20% 的植入 bug（C2SaferRust）到 91%（PtrTrans）不等 | 实测 |
| 例子：Syzygy 的 Zopfli 在空输入时什么都不输出；而它的 10^6 个随机输入里从没出现过空输入 | 实测 |

**实测：** 以上全部（独立）。**估算 / 声称 / 预测：** 只有评测方"混合方案可能最好"的建议属于推断。

## 成本

- 我们读到的第 1 轮摘要中没有报告。资金和阶段时间表未核对。

## 坑与对策

- LLM 翻译器：更地道，但正确性更低；静态分析翻译器：正确性更高，但不够地道和/或 `unsafe` 更多。
- 自报的正确性检查是弱判定基准（oracle）（见复测）。复测给出的建议：在修复循环从未见过的输入上，把每个输出与原程序做比对；检查验证器是否真的执行到了它的断言；发布的必须恰好是检查所接受的那个版本；报告检查本身是如何被测试的。

## 我们的评估

**可信度。** 在*方法*上是本合集中最高的：独立评测方、统一的留出基准、多支团队。局限：程序规模小，因此对数百万行的系统没有直接的说明力。

**利益冲突。** 低（政府资助的独立测试评估）。参赛方在乎自己的分数，但不给自己打分。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **混合流水线**：用确定性/静态转换保证正确性，用 LLM 做地道化润色——对应到 Java 就是 OpenRewrite + LLM。
- **编排比模型选择更重要**——把投入放在流水线上，而不是追模型。
- **测试你的判定基准**：在信任验证 harness 之前先对它做变异测试；对修复循环留出输入；包含边界输入（空、null、最大值）。成本低，可直接应用。
- **独立评测**：由另一个团队（或使用独立测试的另一个 agent）为软件工厂的产出打分。

## 可用于

- **书：** 第 2 章（唯一的独立多团队评测）；第 6 章和第 9 章（判定基准强度、留出输入、对 harness 做变异测试）；第 5 章（确定性 + LLM 混合）。
- **文章：** 《AI 代码翻译的第一张独立成绩单》；《11 个工具全都交付了被自己检查放过的 bug》；《正确性靠规则，风格靠 LLM》。
