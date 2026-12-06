[English](2026-yegge-gas-town-software-factory.md) · **简体中文** <!-- lang-switch -->

# Steve Yegge：Beads、Gas Town、Gas City、Wheelhouse——作为实践者实验的"软件工厂"

核实状态：yegge.ai 和 SE Daily #1980 文字稿已于 2026-12-02 阅读（笔记文件 02，Q5；核实日志第 20–24 行）。Medium 文章被拦截；SE Daily #1908 页面被 Cloudflare 拦截。

## 摘要卡

- **来源：**
  - yegge.ai 的 Gas Town 页面 — https://yegge.ai/gastown （2026-12-02 访问）
  - "Welcome to Gas City"条目（2026 年 4 月）— https://yegge-ai.pages.dev/listings/welcome-to-gas-city
  - SE Daily #1980，"Steve Yegge on Building Software Factories"，主持人 Kevin Ball，2026 年 11 月 24 日 — 页面 https://softwareengineeringdaily.com/podcasts/steve-yegge-on-building-software-factories/ ；文字稿 https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
  - SE Daily #1908，2026 年 2 月 12 日 — https://softwareengineeringdaily.com/2026/02/12/gas-town-beads-and-the-rise-of-agentic-development-with-steve-yegge/ （重新抓取时未能证实）
  - Simon Willison，2026 年 8 月 4 日 — https://simonwillison.net/2026/Aug/4/steve-yegge/ （C）
  - 批评：Steve Klabnik — https://steveklabnik.com/writing/how-to-think-about-gas-town/ ；dehora.net — https://dehora.net/journal/2026/2/initial-thoughts-on-welcome-to-gas-town （C）
  - KB ID：暂无
- **证据等级（evidence grade）：** 产物及其时间线为 B（yegge.ai）；Yegge 本人的话已对照 SED1980 文字稿核对，为 **B**（"Yegge 说了 X"；自报，未经测量）；第三方转述（Willison、Hanselminutes、DevOps.com）和未核实的节目为 **C**；他的预测以及作为生产力证据时为 **D**（"引语 B，预测 D"）。
- **规模：** 一个人的软件工厂：18–20 个有名字的 agent "seats"（席位）；Gas City "can run hundreds of concurrent agents"（可以并发运行数百个 agent）。目标项目：他自己的游戏（Wyvern）。没有 LOC。
- **迁移类型：** 无。这是一个从零构建/交付功能的工厂，不是迁移。收录它，是因为它定义了"software factory / dark factory"（软件工厂 / 黑灯工厂）这套术语，并且记录了失败模式。
- **方法：** Gas Town 的角色——polecats（执行者）、refineries（串行化合并）、witness（见证者）、mayor（镇长）；Beads 作为工作台账/记忆；每个 agent 都有一份共享 monorepo 的独立克隆；有名字的监督席位（产品负责人、质量负责人、安全负责人；"Bat"担任 TPM），"don't do any implementation"（不做任何实现）；从事后复盘中提炼出的策略"fences"（围栏）；后来加上了人工"gates"（闸门）。
- **验证方法：** 没有量化描述；回滚事件之后，加上了"hard human stops"（硬性的人工叫停点，即闸门）。

## 时间线（B，除注明外均来自 yegge.ai）

| 日期 | 事件 |
|---|---|
| 2025 年 10 月 | 发布 Beads（据 yegge.ai，约 23k GitHub stars） |
| 2026 年 1 月 1 日 | Gas Town 开源——"the first-ever software factory, a 'Dark Factory'… Mostly it was a proof that it could be done"（史上第一个软件工厂，一座"黑灯工厂"……主要是为了证明这件事做得到） |
| 2026 年 4 月 3 日 | Gas Town 和 Beads v1.0——**未证实**（Medium 被拦截；yegge.ai 只写了"Shipped at v1.0 in 2026"） |
| 2026 年 3 月 | The Wasteland（联邦式的多个 Gas Town，共享"wanted board"（悬赏榜），验证者"stamps"（盖章））；现已停用 |
| 2026 年 4 月 | "Welcome to Gas City"（由 Julian Knutsen 和 Chris Sells 构建）；4 月 24 日发布 v1.0 / 5 月 6 日上 Product Hunt（C） |
| 2026 年 5 月 | "I have moved all my workflows off Gas Town and onto Gas City"（我已经把所有工作流从 Gas Town 迁到了 Gas City） |
| 2026 年 8 月 | Willison 转述称 Gas Town 在 Opus 4.7 下"fell apart at the seams"（全面散架）（C 转述；实质内容在 SED #1980 文字稿中得到 Yegge 本人印证，B） |
| 2026 年 11 月 | Wheelhouse："Fable came out"（Fable 发布）之后，基于 Beads"from the ground up"（从头）构建的新工厂（SED #1980 文字稿，B） |

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| "about 18 to 20 at any given time named seats"（任何时候大约有 18 到 20 个有名字的席位）；席位负责跟踪工作，"very, very rarely"（极少极少）亲自实现 | 声称 | [SED1980 transcript, 24 Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| 约 400–600 条围栏（"four to 600"）→ "the factory stopped working because no moves became legal"（工厂停摆了，因为没有任何动作是合法的）；模型提议削减到 14 条围栏，外加一次"trust reset"（信任重置） | 声称（轶事） | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| 去掉围栏后"230 to 300 actual real meaningful game features and fixes a day"（每天 230 到 300 个真正有意义的游戏功能和修复） | 声称（自报，未经测量） | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| 功能产出过剩：玩家说"This is garbage."（这是垃圾。）"we had to roll it all back"（我们只好全部回滚） | 声称（反面证据） | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| 全速运转时"my actual API credit usage is like 1.5 million a year"（我实际的 API 额度用量大约是一年 150 万）；同一期节目里又说：21 个 Claude Max 账号，每月花费约 5,000 美元，工厂"wants me to spend 12,000 a month"（想让我每月花 12,000） | 声称；自相矛盾——150 万美元最好理解为按标价折算的用量，而不是实际现金支出 | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | 引语 B / 作为基准为 D |
| 帮助 Snyk "stand up their own factory"（搭起了他们自己的工厂）；与另外四个"agent colonies"（agent 殖民地）交流过 | 声称 | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | B |
| 组织需要"maybe 18 months to two years"（大概 18 个月到两年）来适应；未来 18 个月的约束是 token"fuel"（燃料）；"Inference costs are not dropping the way that they should"（推理成本没有按应有的速度下降） | **预测** | [SED1980](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) | D |
| "All AI software factories are bespoke"（所有 AI 软件工厂都是定制的）（aiDevCon） | 声称 | [DevOps.com](https://devops.com/gas-town-builder-all-ai-software-factories-are-bespoke)（抓取时无法读取） | C（未证实） |

**实测：** 无。
**估算：** API 用量数字。
**声称：** 席位、围栏、吞吐量、回滚。
**预测：** 12–24 个月的适应期。

更正：早先的笔记说 SED #1980 由 Port（一个"AI software factory platform"（AI 软件工厂平台））赞助。**这是错的**——赞助商是 Guardsquare、VariaCode 和 Deepgram。

## 成本

- 见上文自相矛盾的数字：从约每月 5k–12k 美元（订阅）到"每年 150 万美元"API 等价用量不等。不要用作成本基准。

## 坑与对策（最有用的部分）

1. **围栏过多 → 瘫痪。** 从事后复盘中累积的规则（约 400–600 条）导致"no moves legal"（没有任何合法动作）。对策：精简到一个小内核（14 条）+ 重置。
2. **闸门过少 → 产出过剩。** 没有围栏时，工厂把整个待办列表都交付了；用户不买账；只好回滚。对策：人工闸门。"Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important and how to roll it out."（写代码已经不是瓶颈了。真正的瓶颈是决定什么重要，以及怎么上线。）
3. **模型升级带来的脆弱性。** Gas Town 在新模型（Opus 4.7）下崩了；一年内工厂重建了两次（Gas City、Wheelhouse）。
4. Yegge 本人曾告诫大多数开发者不要用 Gas Town（[Hanselminutes #1035](https://hanselminutes.com/1035/the-ai-vampire-with-gas-towns-steve-yegge)，C，未证实）。

## 我们的评估

**可信度。** 作为一线实践者提供的术语和失败模式，可信度高；作为生产力证据，可信度极低（自报、个人游戏项目、成本数字自相矛盾）。

**利益冲突。** 他为运营 Gas City 的公司提供咨询，还有一本书（*Vibe Coding*，与 Gene Kim 合著，IT Revolution 2025）。推广"工厂"这个说法对他有利。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **围栏/闸门这一对**是一条设计规则：机器强制执行的策略要少，而且要经过评审；把明确的人工闸门放在发布/上线环节，而不是每个变更都设。
- 角色分离（不做实现的监督者、合并串行器、工作台账）可以对应到规划者/执行者/验证者 + 合并队列。
- 为模型更替带来的 **harness（编排框架）频繁重建**做好准备：编排层要薄，验证层要独立于模型。
- 不可迁移的部分：吞吐量数字；这不是遗留系统迁移，也没有行为判定基准（oracle）。

## 可用于

- **书：** 第 5 章（角色术语）；第 6 章（围栏 vs 闸门）；第 10 章（人是确定优先级的瓶颈）；第 14 章（每一代模型都要重建 harness）。
- **文章：** 《400 条规则，寸步难行：围栏过多的失败》；《一天 300 个功能，然后全部回滚》；《为什么模型一换，工厂就得重建》。
