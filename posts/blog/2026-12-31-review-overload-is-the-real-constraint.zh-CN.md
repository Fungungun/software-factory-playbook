---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2026-12-31
note_on_date: holiday; consider moving to 2026-12-30
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
[English](2026-12-31-review-overload-is-the-real-constraint.md) · **简体中文** <!-- lang-switch -->

# 评审过载才是真正的约束。给产出设一个预算

*证据等级：**B** = 一手公开来源；**C** = 二手转述；**D** = 我的推断或预测。注意：Faros 的数据是一家销售工程可观测性产品的公司的供应商遥测数据。*

2025 年，在超过 10,000 名开发者中，合入的 pull request 数量涨了 **98%**，PR 评审时间涨了 **91%**（[Faros 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025)；B，供应商遥测）。

我所知道的每一个 AI 工厂都是这个形状：产出差不多翻倍，排在人工评审者面前的队列也差不多涨了这么多。一个生成速度超过人评审速度的工厂并不会变快，它只是在囤库存——而软件里的库存就是风险。

## 2026 年，趋势更糟了

| 时期 | 评审与 QA | 质量与事故 |
|---|---|---|
| 2025 年（10,000+ 开发者） | PR 评审时间 **+91%**（同期合入 PR +98%，PR 体量 +154%） | — |
| 2026 年 4 月 | 评审耗时中位数 **+441.5%**；未经评审即合入的 PR **+31.3%**（相对增幅） | 每 PR 事故数 **+242.7%**；代码 churn +861% |
| 2026 年 9 月 | 未经评审即合入 **+76.3%**（相对增幅）；QA 耗时 **+300.6%** | 每 PR 事故数 +14.5%；月度事故数 **+125.4%** |

来源：[Faros 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025)；[Faros Apr 2026](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways)；[Faros Sep 2026](https://www.faros.ai/blog/ai-speed-trap-takeaways)（B，供应商）。"未经评审"的数字是相对增幅，不是占全部 PR 的比例。

DORA 2025（约 5,000 名受访者）发现，AI 采用与更高的交付吞吐相关，但与交付**稳定性**仍呈负相关，并指出底层系统"尚未进化到"能安全承接 AI 加速开发的程度（[DORA 2025](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)；B）。

## 跑工厂的人怎么说

- **Google**，谈其 JUnit3→4 迁移（5,359 个文件，14.9 万+ 行）：评审是瓶颈，变更生成被**主动限流**，以免压垮评审者（[arXiv 2501.06972](https://arxiv.org/abs/2501.06972)；B）。
- **Shopify CEO**："现在偷懒的失败形态不是产出不足，而是产出过剩。"没人读过的 agent PR 是"垃圾手雷"（"slop grenades"），"得由你的同事来评审"（[Knowledge Project transcript](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/)；B）。
- **Steve Yegge**，谈 Gas Town：事后复盘出来的规则越攒越多，变成了"四到六百道围栏"，之后"再没有一步是合法的"。一个模型建议精简到 14 道，工厂随即每天合入"230 到 300 个"功能和修复。玩家认为其中很多是"垃圾"；于是**回滚**，并加上了"硬性的人工停止点"。他的结论："写代码已经不是瓶颈了。真正的瓶颈是决定什么重要"（[SED #1980 transcript](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；B，自述轶事）。
- **Stripe** 每周合入超过 **1,300 个**完全由 agent 编写的 PR，全部经过人工评审（[Stripe Minions part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)；B）。评审能力是规划出来的、而不是想当然的，就是这个样子。

Yegge 的故事最有用，因为它同时展示了两种失败模式：闸门太多（什么都动不了）和闸门太少（垃圾上线）。当产出与评判产出的能力脱钩时，治理就会来回振荡（governance oscillation）。

## 为什么"评审快一点"行不通

三条证据说明，人这一侧不是靠更努力就能扩容的：

1. **感知不可靠。** 在 METR 的随机对照试验里，资深开发者用 AI 慢了 19%，却自以为快了 20%（[METR, Jul 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)；B）。评审者"看着没问题"的感觉，是同一类信号。
2. **理解力在流失。** Anthropic 一项有 52 名（大多为初级）工程师参与的随机对照试验发现，AI 辅助组在学习一个新库后，理解力测试得分**低 17%**（[Anthropic, Jan 2026](https://www.anthropic.com/research/AI-assistance-coding-skills)；B）。遗留系统现代化恰恰依赖这种理解力，因为评审者必须判断：某个行为变化到底是修了 bug，还是破坏了契约。
3. **机器评审有帮助，但替代不了人。** Cognition 的评审 agent 平均每个 PR 找出约 2 个 bug，其中约 58% 是严重的（[Cognition](https://cognition.ai/blog/multi-agents-working)；B，供应商）。这是把机器评审放在*前面*的理由，而不是把人拿掉的理由。

## 产出预算：排队论视角（D）

Little 定律说：队列中的平均条目数 = 到达率 × 平均排队时间。如果 agent 开 PR 的速度快过评审者关 PR 的速度，队列和等待时间就会无限增长。模型再强也改变不了这一点。

所以，要明确地把人工评审能力当作工厂的节流阀：

```mermaid
flowchart LR
    G["Agent 产出<br/>候选 PR"] --> MR["机器评审<br/>+ 受保护的判定基准"]
    MR --> R{"风险等级"}
    R -- "0 级：机械性改动，<br/>有判定基准覆盖" --> AM["自动合并<br/>+ 抽样审计"]
    R -- "1 级：切片内的<br/>逻辑变更" --> H1["一名人工评审者"]
    R -- "2 级：接口、契约、<br/>数据、鉴权、资金" --> H2["负责人 + 第二评审者"]
    H1 & H2 --> CAP["按周测量的<br/>评审能力"]
    CAP -. 设定 WIP 上限 .-> G
```

*读图说明：关键在那条虚线。1 级和 2 级测得的人工评审能力会反馈回去，限制 agent 同时能有多少在途工作。*

一位 Cursor 的演讲者说，Shopify 和 Amplitude 会自动合并 60–70% 的低风险 PR，而鉴权相关的变更仍交给人（[Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)；C，供应商谈客户，未经证实）。这个百分比当作未验证数据看，但它的结构（风险等级（risk tier）、只在判定基准强的地方自动合并）与证据是一致的。

## WIP 算术，完整算一遍（D，示意数字）

假设一个迁移团队有 8 名评审者，每人每周能给 agent PR 大约 10 小时；一次认真的 1 级迁移 PR 评审约需 40 分钟，2 级评审约需 2 小时、两个人。那就是每周 80 个评审小时。如果 70% 的 PR 是 0 级（自动合并，抽 10% 审计）、25% 是 1 级、5% 是 2 级，那么每 100 个 PR 大约花 7 × 0.67 + 25 × 0.67 + 5 × 4 ≈ 41 个评审小时。这个团队每周能消化大约 **190 个 agent PR**。如果工厂产出 600 个，多出来的 410 个不是进度，而是一条不断变长的、未经评审的变更队列。

这些数字是编出来演示方法的，请换成你自己测到的。这笔算术暴露出两个杠杆：等级构成（判定基准越好，越多 PR 从 1 级降到 0 级）和每次评审的分钟数（证据包和小 PR 能把它压下来）。加 agent 对这两个都没用。

## 让每次评审更便宜，而不只是更少

每个 PR 到达时都附带证据，评审者的时间才最值钱：

- CI 运行 ID 和受保护判定基准的结果；
- 为空（或有明确理由）的测试文件 diff；
- 覆盖率变化；
- 对迁移来说，列出所触及的遗留行为，以及每一项是保持原样还是有意改变。

小 PR 也有帮助。Faros 看到 2025 年平均 PR 体量增长了 154%；而 GitHub 的 runtime 移植是用 128 个增量 PR 合入的，而不是一次性切换（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B）。

[AUTHOR NOTE: 可选：匿名化地说一句大型项目中 agent 产出导致的信息过载（"agent 的产出比团队能读的多出一个数量级"）。不给内部数字。]

## 周一就能做的事

1. **测量评审能力。** 统计过去四周每位评审者每周评审的 PR 数，按大致风险等级拆分。这就是你的工厂真实的吞吐上限。
2. **设定 WIP 上限。** 把在途的 agent PR 数量限制在大约一周的 1 级和 2 级实测评审能力之内（D，起步值）。只有评审耗时保持平稳时才上调。
3. **把等级写成文字。** 列出哪些路径和变更类型属于 2 级（接口、schema、鉴权、资金、数据迁移），并用 CODEOWNERS 强制路由。
4. **要求证据包**，按上面的清单写进每个 agent PR 的模板。
5. **每周跟踪两个滞后指标：** 评审耗时中位数，以及未经人工评审即合入的 PR 占比。任何一个上升，就调低 WIP 上限。
6. **保护理解力。** 让评审者轮流在遗留模块上手写规格或特征测试，确保那些评判等价性的人仍然懂老系统。

下一篇：哪些东西会被模型吸收，哪些不会。投在哪里，你的工厂才能挺过下一次模型发布。
