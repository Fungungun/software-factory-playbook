[English](2024-amazon-java-upgrades.md) · **简体中文** <!-- lang-switch -->

# Amazon：用 Amazon Q Developer 把 Java 8/11 升级到 Java 17（附 AWS Transform 的宣传数字）

核实状态：一手来源已于 2026-12-02 核对（见 `research/literature-review/research_notes/AI software factories for legacy modernization/02_industry_case_studies.md`，Q1 及核实日志第 8–10 行）。AWS Transform 的数字**未**重新抓取核对。

## 摘要卡

- **来源：**
  - AWS DevOps 博客，"Amazon Q Developer just reached a $260 million dollar milestone" — https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/ （2024 年 8 月）
  - Andy Jassy 在 LinkedIn/X 上的帖子，由 Simon Willison 于 2024 年 8 月 24 日原文引用 — https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/
  - Business Insider India（将该 LinkedIn 帖子日期定为 2024 年 8 月 22 日）— https://businessinsider.in/tech/news/amazons-ceo-says-their-ai-tool-has-saved-them-a-crazy-amount-of-time/amp_articleshow/112721259.cms
  - KB ID：暂无
- **证据等级（evidence grade）：** 就"Amazon 说了 X"而言为 B（官方博客 + CEO 帖子）。作为 AI 生产力的证据：只有估算，没有实测。
- **日期冲突：** AWS 博客写的是"On August 1st, Andy Jassy shared…"，但 Business Insider 和 Willison 都把这条帖子定在 2024 年 8 月 22–24 日。最可能是 2024 年 8 月 22 日。
- **规模：** "tens of thousands of production applications"（数万个生产应用，AWS 博客）；不到六个月内升级了"more than 50% of our production Java systems"（超过一半的生产 Java 系统，Jassy）。没有代码行数（LOC）。
- **迁移类型：** Java 8 或 11 → Java 17，同语言的版本/依赖升级。
- **方法：** Amazon Q Developer 的"agent for code transformation"（代码转换 agent）；生成的改动由开发者评审。编排方式、测试闸门、回滚（rollback）均无公开描述。
- **验证方法：** 公开描述中只有人工代码评审。没有缺陷或回滚数据。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| "in under six months"（不到六个月）内升级了超过 50% 的生产 Java 系统 | 声称（结果计数，未公布分母） | [Willison/Jassy, 24 Aug 2024](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/) | B |
| 迁移了"Tens of thousands of production applications"（数万个生产应用） | 声称 | [AWS blog, Aug 2024](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B |
| 平均升级耗时从"typically 50 developer-days to just a few hours"（通常 50 人日缩短到几个小时） | 估算 | [Willison/Jassy](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/)；[AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B（作为一种表述） |
| 节省 4,500 人年 | 估算（反事实推算：迁移的依赖数 × 每个依赖"a day or more"（一天或更多）） | [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B（方法在一段话里有披露） |
| 每年节省 2.6 亿美元成本 | 估算（因 Java 17 跑得更快而下线的主机——这是升级本身的收益，不是 AI 相对人工的收益） | [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B |
| "79% of the auto-generated code reviews"（79% 的自动生成代码评审）"without any additional changes"（未做任何额外修改）即上线 | 听起来像实测，但没有方法；常被误引为"79% 的升级代码被接受" | [Willison/Jassy](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/) | B |
| "4,500 years of development work for over a thousand developers" | 措辞含糊；**并没有**明确说有 1,000 多名开发者参与了这项工作 | [AWS blog](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/) | B |

**实测：** 没有任何一项公布了方法，79% 的评审接受率勉强可算例外。
**估算：** 50 天 → 几小时；4,500 人年；每年 2.6 亿美元（AWS 称后两者都是"conservative"（保守）估计）。
**声称：** 超过 50% 的生产 Java 系统；数万个应用。
**预测：** 无。

### 相关：AWS Transform（2025–2026）——未重新核实

| 数字 | 类型 | 来源 | 等级 |
|---|---|---|---|
| ">15B lines analyzed, >3.5M hours saved"（早先：一年时 4.5B LOC；7B LOC / 约 2M 小时） | 声称，累计营销数字；"analyzed"（分析过）≠"migrated"（迁移过） | [AWS Migration & Modernization page](https://aws.amazon.com/migration-and-modernization/)（2026 年访问；未重新抓取） | 作为 AWS 声称为 B / 作为证据为 D |
| "8B lines processed" | 声称 | [Info-Tech note](https://www.infotech.com/software-reviews/vendor-technology-notes/aws-transform-says-it-s-processed-8-billion-lines-of-legacy-code) | C |
| Experian：7 个 .NET Framework 应用（约 687,600 LOC）→ .NET 8；节省约 300 个工程日 | 声称 / 估算 | [AWS blog on 2026 Gartner MQ](https://aws.amazon.com/blogs/migration-and-modernization/aws-named-a-leader-in-gartners-2026-strategic-cloud-platform-services-magic-quadrant-16-years-running/) | B（厂商）/ C |
| ADP：从 200 多个大型机程序中提取出 8,000 多条未成文的业务规则（是逆向工程，不是转换） | 声称 | [AWS blog, mainframe reverse engineering](https://aws.amazon.com/blogs/migration-and-modernization/getting-mainframe-reverse-engineering-right-at-scale/) | B（厂商） |
| "Full transformation and testing of 250,000-line mainframe applications in six weeks"（六周内完成 25 万行大型机应用的完整转换和测试） | 声称 | [AWS Transform product page](https://aws.amazon.com/transform/) | B（厂商）/ D |

## 成本

- Java 升级没有公布任何 token、算力或人力数字。2.6 亿美元是 Java 17 带来的基础设施节省，不是做迁移的成本。

## 坑与对策

- 未公开披露任何坑。没有缺陷率、回滚率，也没有"需要人工收尾"的比例。

## 我们的评估

**可信度。** Amazon 很快把一个非常庞大的系统群升级到了 Java 17，这件事本身可信（CEO 表态 + 官方博客）。但两个头条数字都是反事实估算：4,500 人年来自依赖数量 × 假设的单个依赖成本；2.6 亿美元是运行效率收益，人工升级同样能拿到。两者都没有衡量 AI 的生产力。79% 统计的是原样上线的*代码评审*，作为接受度的代理指标有用，但对合并后的缺陷只字未提。

**利益冲突。** 很强：Amazon 卖的就是 Q Developer / AWS Transform，这篇文章本身就在推产品。AWS Transform 的总数是累计营销口径，统计的是"analyzed"（分析过）的行数。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- Java 版本升级是最理想的迁移类别：同语言，编译器就是一个强判定基准（oracle），还有现成的确定性配方（OpenRewrite）。对一个 Java 系统群来说，JDK 升级是现实可行、适合早期做的"工厂预热"任务。
- 这套估算方法（统计单元级工作项，比如依赖数，× 每项的人工成本）可以复用为我们自己的基线模板——但我们应同时记录*实际*人工工时，而 Amazon 没有公布这一项。
- 不可迁移的部分：任何暗示架构改造（服务拆分、数据库迁移）能以同样速度推进的说法。这个案例只涉及版本升级。

**未解问题。** 合并后的缺陷率；需要人工收尾的应用占比；每次升级由哪些测试把关。

## 可用于

- **书：** 第 2 章（行业现状——被引用最多、也被误读最多的数字）；第 12 章（经济账——反事实估算是怎么算出来的，以及为什么"2.6 亿美元"不是 AI 带来的节省）。
- **文章：** 《拆解 Amazon 的 4,500 人年：哪些是实测，哪些是估算》；《79% 的什么？正确解读 AI 接受率指标》。
