[English](2026-shopify-factories-lutke.md) · **简体中文** <!-- lang-switch -->

# Shopify / Tobi Lütke："工厂"、River、验证工程、Ruby→Rust 店面渲染器

核实状态：Senra 和 Knowledge Project 的文字稿以及 Vercel Ship 2026 回顾已于 2026-12-02 阅读（笔记文件 02，Q4；核实日志第 11–19 行）。Shopify Engineering 的基础设施博文已核实（笔记文件 04，B1–B2）。AI 生成的摘要网站上流传甚广的几个"Lütke 数字"是**错的**——见下文"更正"。

## 摘要卡

- **来源：**
  - David Senra 播客，"Tobi Lütke (2)"，2026 年 11 月 22 日 — https://www.davidsenra.com/episode/tobi-lutke-2 （机器生成的文字稿；页面提示"may contain errors"（可能有错误））
  - The Knowledge Project（Shane Parrish），"Tobi Lütke: AI Agents, Better Decisions, and the Future of Work"，约 2026 年 9 月 15 日（日期来自二手报道）— https://fs.blog/knowledge-project-podcast/tobi-lutke-3/ ；Fortune，2026 年 9 月 17 日 — https://fortune.com/2026/09/17/shopify-tobias-lutke-ai-slop-grenades/ （C）
  - Vercel Ship 2026 回顾（Eric Dodds、Amelia Charles），2026 年 10 月 15 日 — https://vercel.com/blog/vercel-ship-2026-recap
  - Shopify Engineering，"Under the River"，2026 年 5 月 28 日 — https://shopify.engineering/under-the-river
  - Shopify Engineering，"We gave AI agents a mobile dev environment"（Remote Dev），2026 年 10 月 22 日 — https://shopify.engineering/remote-dev
  - AI 备忘录，2025 年 4 月 7 日 — https://www.shopify.com/news/unserious-exploration ；https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/ （未重新抓取）
  - KB ID：暂无
- **证据等级（evidence grade）：** Lütke 的引语为 **B**，已对照 Senra 和 Knowledge Project 的文字稿核对（"Lütke 说了 X"；他给的数字仍是 CEO 的估计，没有工程数据支撑）；他的预测为 **D**（"引语 B，预测 D"）。Shopify Engineering 的基础设施博文为 **B**。Vercel 演讲回顾作为"Lütke 说过"为 B（由主办方转述）。第三方转述（Fortune、摘要网站）为 **C**。
- **规模：** 全公司（River 覆盖约 7,000 人 / 约 10,000 个 Slack 频道）。所有重写都没有公布 LOC、服务数量或迁移范围。
- **迁移类型：** （1）内部源码仓库系统在一个周末内被"重写"（Lütke 自己说："figurative"（比喻意义上的））；（2）店面渲染器从 Ruby 迁到 Rust，进行中；（3）笼统地宣称"almost all engineering"（几乎所有工程工作）都通过 agent "factories"（工厂）完成。
- **方法：** "factories" = "constellations of AI agents with different jobs, kind of loosely mirroring what organizations were like"（一群分工不同的 AI agent，大致仿照组织的样子），通过聊天或留言板协作完成长周期任务。River = 常驻 Slack 的 agent，按频道/按人保留记忆，能访问"all the code, all the systems, all the tools"（所有代码、所有系统、所有工具），在沙箱中运行，可以提 PR。基于机器学习的测试选择。
- **验证方法：** "verification engineering"（验证工程）——验收测试和 harness；对渲染器而言，切换前做**逐字节的输出比对**。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| "Almost all engineering at Shopify now is happening through these things called factories"（Shopify 现在几乎所有的工程工作都是通过这种叫"工厂"的东西完成的） | 声称 | [Senra, 22 Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2) | B |
| 仓库系统重写："That was a weekend project, not a multi-year rewrite"（那是一个周末项目，不是一次持续多年的重写）；Lütke 补充说"rewrote… is a figurative term… not to be taken literally"（"重写"……是比喻说法……不要按字面理解）；已在生产中使用；"thousands and thousands of engineers"（成千上万名工程师）向它提交代码 | 声称（轶事，无范围/LOC/测试） | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | B |
| 合并 PR 的"at a rate which is like, I don't know, 10 to 100 times higher than… at any other point"（速率，大概，我也说不准，比以往任何时候……高 10 到 100 倍） | 估算（带保留；是合并**速率**，不是速度） | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | B |
| River："up to about 50% of pull requests"（多达约 50% 的 PR）是"out of conversations in our common company chat"（从公司公共聊天里的对话中产生的）（"I want to say…"（我想说……）） | 估算（带保留的 CEO 数字） | [Knowledge Project, ~Sep 2026](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/) | B |
| 在一次黑客松上，River"topped the code-deletion leaderboard by a wide margin"（以巨大优势登顶删代码排行榜） | 声称 | [Vercel recap, 15 Oct 2026](https://vercel.com/blog/vercel-ship-2026-recap) | B/C |
| 店面渲染器正在从 Ruby 重写为 Rust，"where we can compare the output byte for byte before switching over"（我们可以在切换之前逐字节比对输出） | 声称（进行中；无指标） | [Vercel recap](https://vercel.com/blog/vercel-ship-2026-recap) | B/C |
| Cursor 的 Arthur Viegers："Shopify and Amplitude already auto-review and merge 60-70% of low-risk PRs with no developer time"（Shopify 和 Amplitude 已经在不占用开发者时间的情况下，自动评审并合并 60–70% 的低风险 PR） | 厂商谈其客户的声称 | [Vercel recap](https://vercel.com/blog/vercel-ship-2026-recap) | C |
| "$2,000 of tokens"（2,000 美元的 token）——指的是一次**假设的**"in a day"（一天之内）用 Rust 重写数据库层，而不是仓库系统的重写 | 声称（举例说明） | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | 引语 B / 作为成本为 D |
| "we probably have to replace all human code within the next probably 6 to 12 months that are running in production on planet Earth"（我们大概必须在接下来大概 6 到 12 个月内，替换掉地球上所有在生产环境中运行的人写的代码）（语境是网络安全"code red"（红色警报）） | **预测**（全行业层面，不是 Shopify 的计划） | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | D |
| 软件"will basically be near bug-free"（将基本接近零 bug），并且"100x faster in many instances"（在很多情况下快 100 倍） | **预测** | [Senra](https://www.davidsenra.com/episode/tobi-lutke-2) | D |
| "CI had to scale by an order of magnitude, almost overnight. Merge queues became load-bearing. The build cache became a product."（CI 几乎一夜之间就得扩容一个数量级。合并队列成了承重墙。构建缓存成了一个产品。）（monorepo "World"，Nix） | 声称（定性，一手工程资料） | [Shopify Eng, 28 May 2026](https://shopify.engineering/under-the-river) | B |
| "just three or four [agentic] workflows were enough to max out a laptop"（只要三四个 [agent] 工作流就能把一台笔记本跑满）→ 改用远程 Mac/Linux 主机集群；"Each River session gets its own environment"（每个 River 会话都有自己的环境） | 实测（定性）/ 声称 | [Shopify Eng, 22 Oct 2026](https://shopify.engineering/remote-dev) | B |
| Graphite 虚拟合并队列：等待时间"from hours to minutes"（从几小时降到几分钟），每年节省">27,000 engineering hours"（超过 27,000 工程小时） | 声称（厂商页面现已 404） | [graphite.com (as indexed)](https://graphite.com/customer/shopify-merge-queu) | D（未证实） |

**实测：** 没有任何带方法的量化数据。
**估算：** 合并速率提高 10–100 倍；约 50% 的 PR 来自 River。
**声称：** 工厂；周末重写仓库系统；渲染器逐字节比对；CI 扩容 10 倍。
**预测：** 6–12 个月内全球范围替换；软件接近零 bug。

### Lütke 自述的重建手册（Senra，2026 年 11 月 22 日；B）
1. 在 Claude Code 里："Find all implicit state machines in this code base… and make them explicit."（找出这个代码库里所有隐式的状态机……把它们显式化。）
2. "Now make a TLA model for it… You will find a thousand bugs"（现在为它建一个 TLA 模型……你会找到一千个 bug）（"一千"是修辞）。
3. 跑一个安全扫描器（"Vercel made a great tool called DeepSec"（Vercel 做了一个很棒的工具，叫 DeepSec））。
4. 对照"formal verification methods, maybe unit tests, maybe production traffic, whatever you have"（形式化验证方法，也许是单元测试，也许是生产流量，有什么用什么），用 Rust 这样更安全的语言重建一个全新的代码库。
另外："most of the work ends up becoming… verification engineering, which is like creating acceptance tests"（大部分工作最终都会变成……验证工程，也就是编写验收测试）；"Code review is basically our human-run formal verification, shitty version of it."（代码评审基本上就是我们由人来执行的形式化验证，只不过是个烂版本。）

## 更正（摘要网站搞错了这些）

- "PR 合并速度快 10–100 倍" → 实际说的是合并**速率**，而且带着"I don't know"（我也说不准）的保留。
- "周末重写花了 2,000 美元"（AGI Hunt）→ 这 2,000 美元说的是一次假设的数据库层重写。
- "一年内重写所有生产代码"（BigGo / fluf.io）→ 这是一个全球网络安全层面的预测，"6 to 12 months"，不是 Shopify 的计划。
务必引用文字稿，不要引用摘要。

## 成本

- 没有工程成本数据。2,000 美元只是举例。

## 坑与对策

- **"Slop grenades"（垃圾手雷）**："the failure case now of lazy work is not lack of output, it's actually over output"（如今偷懒的失败形态不是产出不足，而是产出过剩）；作者自己都没读过的 agent PR，被丢给同事去评审（Knowledge Project 文字稿，B；[fs.blog note](https://fs.blog/slop-grenade/)）。
- 状态管理"remains… the hardest to get right, which people do by hand and then vibe the rest around it"（仍然……是最难做对的部分，人们手工搞定它，然后围绕它把其余部分 vibe 出来）（Knowledge Project 文字稿，作为他的观点为 B）。
- 基础设施：笔记本在跑 3–4 个 agent 工作流时就饱和 → 改为每个会话一个远程环境（B）。CI、合并队列和构建缓存都得扩容约 10 倍（B）。

## 我们的评估

**可信度。** 数字的可信度低（CEO 在播客里的估计、一个自称"比喻意义上"的重写、没有工程文章）。*思路*的可信度更高（验证工程、逐字节差分切换、提取隐式状态机），基础设施博文是一手工程资料，可信度也更高。二手摘要被证实有歪曲。

**利益冲突。** 中等：CEO 在厂商大会（Vercel）和播客上谈自己的公司；Cursor 谈自己的客户。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **以与遗留系统的逐字节 / 差分比对**作为切换闸门，是最关键的可迁移思路（适用于渲染、API 响应、批处理输出）。
- "把隐式状态机显式化 → 模型检测 → 对照模型重建"对有状态的 Java 服务来说是一个合理、可检验的步骤；在信任它之前，我们应该在实验室里做一次实验（做完之后才能定为 A 级）。
- 基础设施方面的经验可以直接照搬：为每个 agent 提供独立环境；预期 CI、合并队列和缓存负载会增长约 10 倍。
- 防范垃圾手雷：要求作者声明自己读过 agent 提交的 PR；限制 PR 大小。

## 可用于

- **书：** 第 1 章（"重写一切"的说辞）；第 4 章（状态机提取、TLA+）；第 8 章（CI 扩容、每个 agent 独立环境）；第 9 章（逐字节差分切换）；第 10 章（垃圾手雷）；第 13 章（"验证工程师"这个角色）。
- **文章：** 《Lütke 实际说了什么（以及摘要编造了什么）》；《垃圾手雷：当瓶颈变成"读"》；《验证工程师：2027 年的新职位？》。
