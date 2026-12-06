[English](../en/12-the-economics.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 12 章 经济账

高管通常只要一个数字：一次 AI 驱动的现代化改造要花多少钱，能省多少钱？在这件事上，公开资料比大多数人想象的要充实。截至 2026 年 12 月，我们手上有三次 10 万到 80 万行规模移植的实测 token 账单、一个企业日常使用 agent 的平均成本，以及一次拿真实历史基线来对比提速效果的迁移。公开资料也暴露了毁掉大多数商业论证的两个错误。第一个错误是把 token 当成成本。在每一次公开的运行里，token 只是账单上看得见的那部分，更大的部分（判定基准（oracle）、CI 容量、人工评审和上线后的稳定期）都没有公布。第二个错误是把估算当成节省。几乎每个著名的节省数字，都是有人猜出来的反事实，而不是有人实测出来的差值。本章搭建一个包含全部成本项的模型，有公开数据的地方逐项锚定到公开数据，其余标明为假设，并演示如何得出一个经得起财务团队质疑的节省数字。

## 读完本章你能做到

- 列出由软件工厂驱动的现代化改造有哪些成本构成，并说出哪几项占大头。
- 正确使用公开的成本数据点，包括清楚每一个数据点漏掉了什么。
- 区分实测的节省和估算的节省，并设计一个能产出实测基线的试点。
- 把每个已验证变更的成本作为工厂的单位经济指标来跟踪。
- 为一个数百万行的 Java 代码资产填一份电子表格式的估算，每条假设都可见、可替换。
- 用明确的阈值判断一个现代化批次（wave）值不值得做。

## 12.1 成本模型

工厂把钱变成已验证的变更。投入有五类支出，产出只有一类。只有通过判定基准的产出才算数，所以这个模型围绕验证闸口来组织，而不是围绕生成。

```mermaid
flowchart LR
    subgraph Inputs["支出（每月）"]
        T["Token<br/>生成、分析、<br/>评审和裁判 agent"]
        C["计算资源<br/>agent 沙箱、<br/>按会话分配的环境"]
        B["构建与 CI<br/>runner、缓存、<br/>合并队列、测试集群"]
        V["验证<br/>构建判定基准、双跑、<br/>影子环境、数据对账"]
        H["人力时间<br/>评审、规格决策、<br/>工厂团队、事故处理"]
    end
    T --> G{"判定基准闸口<br/>（测试、差分、对账）"}
    C --> G
    B --> G
    V --> G
    H --> G
    G -->|通过| OUT["已验证、已合并的变更<br/>（唯一算数的单位）"]
    G -->|失败| RW["返工循环<br/>（更多 token、CI、评审）"]
    RW --> G
    OUT --> ST["稳定期<br/>上线后缺陷、<br/>回滚储备"]
```

这张图只回答一个问题：钱在哪里变成价值？只在闸口。花在失败、反复循环或被回滚的变更上的钱都是开销，而返工那条箭头，就是判定基准建设不足在预算里的体现。

五类支出的表现各不相同。

**Token。** 第 7 章（*协调经济学*）分析了 token 账单，本章沿用那里的数字。简单说：agent 集群的钱主要花在反复读上（C 编译器那次运行里输入与输出约为 14:1，大型移植中 92–96% 的输入来自缓存），所以缓存命中率和上下文卫生对账单的影响比输出单价更大；而协调会让账单成倍增长（多 agent 系统约为普通对话的 15 倍，计划模式下的 agent 团队约为标准会话的 7 倍）。

**agent 的计算资源。** agent 需要地方跑构建和测试。Shopify 发现"只要三四个 [agentic] 工作流就足以把一台笔记本跑满"（"just three or four [agentic] workflows were enough to max out a laptop"），于是改用按会话分配的远程 Mac 和 Linux 环境（[Shopify Engineering, Oct 2026](https://shopify.engineering/remote-dev)；B）。对 JVM 代码资产来说，每个并发执行者都需要一个 JDK、一份预热好的依赖缓存，以及足够跑构建的内存。这是一笔按 agent 计的基础设施成本，随并发数增长，而不是随代码行数增长。

**构建与 CI。** 这是大多数预算漏掉的一项。Anthropic 报告"我们的 CI 任务量在 6 个月内增长了 25 倍"（"Our CI job volume increased 25x over 6 months"），并建议"假设你的架构在两个季度内会承受 25 倍负载"（"assume your architecture will be at a 25x load within two quarters"）（[Anthropic CI article, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；B）。Shopify 的说法是："CI 几乎一夜之间就得扩容一个数量级"（"CI had to scale by an order of magnitude, almost overnight"）（[Shopify Engineering, May 2026](https://shopify.engineering/under-the-river)；B）。第 8 章（*基础设施瓶颈*）里的那些杠杆，比如可重定位的构建缓存、预测式测试选择、推测式合并队列，既是提速杠杆，也是降本杠杆。Meta 的预测式测试选择把测试基础设施成本砍掉一半，同时仍能拦下 99.9% 以上的问题变更（[arXiv 1810.05286](https://arxiv.org/abs/1810.05286)；B）。

**验证。** 构建判定基准是资本性支出：特征测试（characterization test）套件、双跑（dual-run）harness、数据对账、变异分析，以及一批留出测试（held-out tests）（第 9 章，*验证与等价性*）。运行判定基准是运营支出：影子环境、流量回放、对账任务。没有任何公开案例给这两者标过价。公开的那几次移植，判定基准都是现成的。Bun 有一套与语言无关、约一百万条断言的测试套件；GitHub 有 174,675 行"不让 agent 碰"（"protected from the agent"）的端到端测试。这是公开数字背后最大的一笔隐性补贴。

**人力时间。** 评审、规格决策、工厂团队本身，以及切换后的事故处理。Faros 的遥测数据显示，2025 年评审时间几乎与吞吐量同步上涨（合并的 PR +98%，评审时间 +91%），之后远远跑赢吞吐量（到 2026 年 4 月，评审耗时中位数上涨 441.5%）（[Faros 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025)；[Faros Apr 2026](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways)；B，厂商遥测）。人力成本不会消失，只会往下游转移到评审和验证上（第 10 章，*人在回路中*）。

还要加第六行。它不算支出类别，但必须进预算：**稳定期**。Bun 报告了 19 个已知回归，GitHub 报告了"几十个"（"dozens"），全部已修复。没有任何公开案例报告上线后 6–12 个月的缺陷或事故数据。在这类数据出现之前，稳定期储备只能是猜测，估算里应当写明这一点。

## 12.2 细读公开的成本数据点

下表列出所有精确到可以使用的公开成本数字，注明它涵盖什么、漏掉什么。所有数字均由实际做事的组织自行报告。

| 运行（日期） | 公开成本 | 产出 | 包含什么 | 漏掉什么 | 等级 |
|---|---|---|---|---|---|
| Bun Zig→Rust（2026 年 5–7 月） | 按 API 价格约 $165,000（59 亿未缓存输入、720 亿缓存读取、6.9 亿输出） | 535,496 行 Zig 移植为约 78 万行 Rust；11 天合并 | 合并前的 token | 构建约 100 万断言的测试套件（已有）；人工监控与评审；合并后 19 个回归修复；任何低于标价的折扣 | B（[bun.com](https://bun.com/blog/bun-in-rust)） |
| GitHub Copilot runtime TS→Rust（2026 年 9 月） | 约 $120,000 的 token，加一名开发者"大约三周"（"roughly three weeks"）的时间 | 约 14.5 周产出 832,378 行 Rust，128 个 PR | 约 1,363 亿 token；作者本人时间，按其 PR 占比折算 | 团队在互操作层、SDK FFI、打包和评审上的工作；174,675 行的 E2E 套件 | B（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)） |
| Anthropic C 编译器（2026 年 2 月） | 略低于 $20,000 | 约 10 万行 Rust，16 个 agent，约 2,000 个会话，2 周 | Token | 研究员时间；GCC 作为免费的参考判定基准；公开的 torture-test 套件 | B（[Anthropic](https://www.anthropic.com/engineering/building-c-compiler)） |
| Syzygy（2024 年末的模型） | 约 $2,500 的 LLM 成本 | 约 15 小时把约 3,000 行 C（Zopfli）转为安全 Rust | LLM 成本 | 研究工程投入；产出代码最多慢 3.67 倍 | B（[arXiv 2412.14234](https://arxiv.org/abs/2412.14234)） |
| Claude Code 企业平均（截至 2026 年 12 月） | 每名开发者每个活跃日约 $13；每名开发者每月 $150–250；90% 的用户每个活跃日低于 $30 | 日常辅助开发 | Token | 不是迁移数字，也不是工厂数字 | B（[Claude Code docs](https://code.claude.com/docs/en/costs)） |

用成本除以行数，就得到第 7 章推出的每行 token 费率：每产出一行 Rust 约 $0.14（GitHub），每产出一行约 $0.20（C 编译器），每移植一行源代码约 $0.31（Bun），Syzygy 用较老的模型则是每行源代码 $0.83（D，由 B 级来源计算得出）。在商业论证里复用这些费率之前，有三点要注意。

第一，**它们的单位不可比**。Bun 的分母是源代码行数，GitHub 和编译器的分母是产出行数。哪怕不换模型、不换领域，几次运行之间就已经差了两倍。

第二，**它们来自最理想的条件**。每次运行都有一个强大的、现成的判定基准，团队也熟悉代码。条件不满足时，基准测试显示规模惩罚非常陡峭：RepoMod-Bench 的通过率从 1 万行以下项目的 91.3% 跌到 5 万行以上项目的 15.3%（[arXiv 2602.22518](https://arxiv.org/abs/2602.22518)；B）。首轮成功率越低，返工循环越多，而每一轮循环都要付 token、CI 和评审的钱。

第三，**价格是双向变动的**。固定能力的价格每年下降的中位数是 50 倍（[Epoch AI](https://epoch.ai/data-insights/llm-inference-price-trends)；B），但工厂跑的是前沿模型（第 7 章）。据称 Claude Code 文档中的日均成本在 2026 年 4 月中旬之前是 $6，之后是 $13（C，未取回早期版本）：降价腾出多少空间，用量就会长到多少。

有些数字看着像成本数据，其实不是。Yegge 说"我实际的 API 额度用量大概一年 150 万"（"my actual API credit usage is like 1.5 million a year"），这是按标价折算的用量；同一次访谈里，他在 21 个订阅上的实际支出约为每月 $5,000（[SED1980 transcript, Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；引语 B，作为基准 D）。Lütke 的"$2,000 的 token"（"$2,000 of tokens"）说的是一次假想的数据库层重写，不对应任何已完成的项目（[Senra transcript, Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2)；引语 B，作为成本 D）。这两个数字都不要放进商业论证。

> [LAB TODO: 在一个公开的多模块 Java 项目上（例如 JDK 8→17 升级加一次框架大版本升级）实测每个已验证变更的 token 成本，分别记录输入、缓存和输出 token，以及缓存命中率、每个合并 PR 的 CI 分钟数和评审分钟数。结果发布在 `lab/` 下，用一个针对 JVM 的 A 级数字替换上面的每行费率。]

## 12.3 估算的节省与实测的节省

### 三个著名数字，以及它们到底是什么

**Amazon，4,500 开发者年。** Amazon 把"数万个"（"tens of thousands"）生产应用从 Java 8/11 升级到 17。4,500 开发者年这个数字的算法是：迁移的依赖数量，乘以假设的每个"一天或更久"（"a day or more"）（[AWS blog, Aug 2024](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/)；作为一种陈述 B）。每年 2.6 亿美元则是基础设施上的节省：Java 17 跑得更快，于是下掉了一批主机。手工升级也能拿到同样的节省。这两个数字都没有衡量 AI 带来了什么变化。最接近实测的是"79% 的自动生成代码评审"未经修改就上线（"79% of the auto-generated code reviews"）（[Willison quoting Jassy](https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/)；B），这是一个接受率代理指标，背后没有任何缺陷数据。

**Google，约 50%。** Google 关于其 5 亿行以上 Ads 代码库的经验报告说，迁移总时间"据执行迁移的工程师报告，估计减少了 50%"（"was reduced by an estimated 50% as reported by the engineers doing the migration"）（[arXiv 2501.06972](https://arxiv.org/html/2501.06972v1)；B）。Joda-Time 约 89% 的数字来自技术负责人针对"小批量"（"small clusters"）的对比。覆盖 39 次迁移的后续论文说得很直白："我们没有具体的实际耗时工作量测量"（"We do not have concrete wall-clock effort measurements"）（[arXiv 2504.09691](https://arxiv.org/html/2504.09691v1)；B）。代码占比数字（80% 的字符由 AI 编写、74.45% 的变更）是实测值，但测的是作者归属，不是时间或金钱。

**Brex，32 倍。** Brex 把 Micronaut 从 3 升级到 4。前一年，50 个服务"花了我们 3 名工程师整整一个季度全职投入"（"took us 3 engineers working full time for an entire quarter"）。有了 agent 流水线后，"一名工程师在短短一个月内 [迁移了] 180 个微服务"（"a single engineer [migrated] 180 microservices in just one month"）（[Brex, Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations)；B）。算术对得上：50 个服务用 9 个工程师月，约合每工程师月 5.6 个服务；180 个服务用 1 个工程师月，就是 180；比值约为 32。比值两端都是同一组织内、同类工作上的真实投入。这正是它成为最有力的公开节省数字的原因。它仍有缺口：流水线的建设成本没有计入，前 50 个服务可能比后 180 个更难或更容易，也没有给出缺陷数据。

### 为什么节省声明必须用实测基线

反事实基线（"手工做的话要一年"）决定了节省看起来是 2 倍还是 50 倍，但它也是没人核实的那个数字。Bun 的"3 名工程师……大约一年"（"3 engineers… about a year"）和 GitHub 的"一个团队……一两年"（"a team… a year or two"）都是作者坦诚的猜测，也明确标注为猜测。但猜测终归是猜测。

人们还会误判 AI 对自己速度的影响：在 METR 2025 年的随机对照试验中，资深开发者用 AI 后慢了 19%，却自认为快了 20%（[METR, Jul 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)；B；第 10 章 *人在回路中* 有讨论）。如果节省数字建立在工程师回忆"手工做要多久"之上，就会继承这种偏差。所以下面的方法用的是工时记录，而不是问卷。

**决策规则。** 任何节省数字进入商业论证之前，先分类：

| 类别 | 定义 | 在商业论证中的用法 |
|---|---|---|
| 实测 | 基线和实验组都是你所在组织内可比工作的工时记录 | 直接使用，并写明可比性方面的保留意见 |
| 外部实测 | 两端都是实测，但来自其他组织（Brex） | 用作合理性校验，不能当作你自己的数字 |
| 估算 | 有一端是猜测、自我报告，或"单位数 × 假设工作量"（Amazon、Google、Bun、GitHub） | 只能用来界定问题，绝不能当作预期节省 |
| 预测 | 一种预言（"6 到 12 个月"、"快 100 倍"） | 排除 |

### 操作步骤：一个季度内拿到实测基线

1. **选一类同质的工作。** 对 Java 代码资产来说，跨服务的 JDK 升级或框架大版本升级最理想：相似单元多，编译器就是一个强有力的第一道判定基准，大部分工作可以用确定性的配方（recipe）完成。
2. **开始之前就定义好单元和完成标准。** 例如：一个服务，完成升级，完整测试套件和特征测试套件全绿，部署到预发环境，评审通过并合并。
3. **实测一批手工完成的单元。** 让工程师手工完成 5–10 个单元，在工时系统里按单元记录小时数，包括评审、调试和上线。如果有可比的历史工作并且有记录，就用它，Brex 就是这么做的。记下是哪些单元，方便事后核查它们是否有代表性。
4. **实测一批可比的工厂完成单元。** 记录同样口径的人工小时（流水线运维、评审、修复），外加 token 成本、CI 分钟数和 agent 计算资源。流水线的建设时间单列为一次性成本。
5. **按单元比较，而不是比总量。** 报告每个已验证单元的人工小时、每个已验证单元的美元成本，以及两者的比值。报告各单元之间的区间，而不只是均值。
6. **上线后 30 天检查质量。** 两批都统计每个单元的事故和回滚次数。提速了但事故率翻倍，不算节省。
7. **每换一类工作就重新测量。** 在 JDK 升级上测出的倍数，不能迁移到数据层迁移或跨语言重写上。

> [AUTHOR NOTE: 描述你自己的大型 Java 现代化项目中，基线工作量是如何测量（或没有测量）的，做匿名化处理；例如第一批手工单元揭示的每个服务真实工作量，与规划估算相比如何。]

## 12.4 每个已验证变更的成本

第 7 章定义了工厂的成本指标：**每个已验证变更的 token 消耗**，并指出截至 2026 年 12 月还没有针对它的公开基准。商业论证需要一个配套的全口径指标：以金钱计价，涵盖所有支出类别。定义它时要确保无法靠刷量来操纵：

```
cost per verified change =
    (tokens + agent compute + incremental CI + verification run cost
     + human hours × loaded rate) for the period
    ÷ number of changes that passed the oracle gate, merged,
      and were not reverted within 30 days
```

（即：每个已验证变更的成本 =（该周期内的 token + agent 计算资源 + 新增 CI + 验证运行成本 + 人工小时 × 全成本费率）÷ 通过判定基准闸口、已合并且 30 天内未被回退的变更数。）

分母比分子更重要。只统计通过判定基准的变更；被回退的变更只计成本，不计产出。不要统计行数。行数奖励啰嗦，Lütke 的警告在这里适用："现在偷懒的失败模式不是产出不够，而是产出过剩"（"The failure case now of lazy work is not lack of output, it's actually over output"）（[fs.blog transcript, Sep 2026](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/)；B）。

同时跟踪四个配套指标：

| 指标 | 为什么 | 预警信号 |
|---|---|---|
| 每个已验证变更的 token 消耗 | 反映返工循环和协调开销 | 上升而首轮闸口通过率持平：agent 在原地打转 |
| 首次尝试的闸口通过率 | 衡量判定基准与生成器的匹配度 | 模型升级后反而下降：harness 退化（第 14 章，*当 harness 融入模型*） |
| 每个已验证变更的评审分钟数 | 衡量人力成本转移到了哪里 | 急剧下降而回退率上升：橡皮图章式评审 |
| 30 天内回退率 | 对分母做质量校验 | 高于引入工厂之前的基线 |

### 失败模式：只算 token 的商业论证

**会发生什么。** 团队拿 $0.14–0.31 的每行费率乘以代码资产规模，报上一个七位数的 token 预算，获得批准。半年后，CI 排队以小时计，评审者被淹没，token 预算反而花不完，因为工厂大部分时间都在等待。

**怎么发现。** 按类别画出每月支出。如果前两个季度 token 占总支出的一半以上，其他类别多半没有配足资源，因为所有公开信号都表明 CI 和评审的增长快于生成（Anthropic 的 25 倍，Faros 的评审时间 +441.5%）。另外盯住 CI 排队时间中位数和评审积压的时长：两者都会先于成本上涨。

**怎么修。** 按下面模板中的比例给各类别做预算，而不是按 token。先投资 CI 控制平面，再扩大 agent 数量（第 8 章）。把 agent 产出限制在实测的评审容量以内（第 10 章）。第一个季度结束后，用真实比例重新制定基线计划。

## 12.5 示例模板：一个数百万行 Java 代码资产的现代化

这是一张用 markdown 排版的电子表格。**所有标为"假设"的数字都只是示意，不代表任何真实代码资产的情况。** 它的作用是展示结构和数量级。请用你自己的数字替换每一条假设，最好来自 12.3 节的试点。公开锚点注明了来源。所有合计均为我本人的计算（D）。

### 第 1 步：描述代码资产和计划

| ID | 参数 | 取值 | 状态 |
|---|---|---|---|
| E1 | Java 代码总行数 | 4,000,000 | 假设 |
| E2 | 服务数量 | 300 | 假设 |
| E3 | 项目周期 | 18 个月 | 假设 |
| E4 | 人力全成本 | 每 FTE 年 $200,000（≈ 每周 $4,000，≈ 每小时 $100） | 假设 |

计划沿用文献综述中的顺序：先做同语言的平台迁移，再做数据层，只在判定基准足够强的地方做跨语言重写。

| 批次 | 范围 | 涉及行数 | 改动比例 | 改动行数（低–高） | 状态 |
|---|---|---|---|---|---|
| W1 | 同语言平台迁移：JDK、框架、容器、配置，全部 300 个服务 | 4,000,000 | 10–20% | 400,000–800,000 | 比例是假设；在 W1 试点中实测 |
| W2 | 数据访问层，Oracle→PostgreSQL，100 个服务 | 1,500,000 | 20–40% | 300,000–600,000 | 假设 |
| W3 | 对 20 个判定基准较强的服务做跨语言重写 | 500,000 | 100% | 500,000 | 假设 |
| | **改动总行数** | | | **1,200,000–1,900,000** | |

### 第 2 步：成本明细

| ID | 成本项 | 公式 | 低 | 高 | 依据 |
|---|---|---|---|---|---|
| A | 构建判定基准（特征测试、双跑 harness、数据对账、变异分析、留出测试批次） | E2 × 每服务工程师周数 × $4,000；有 agent 辅助时每服务 0.5–2.0 周 | $600,000 | $2,400,000 | 每服务工作量是假设；没有公开案例给判定基准建设标过价 |
| B1 | 生成用 token | 改动行数 × 公开费率（$0.14–0.31）× 遗留代码系数（1.5–3.0） | $252,000（1.2M × $0.21） | $1,767,000（1.9M × $0.93） | 费率：12.2 节（B）。针对较弱判定基准和规模惩罚的系数：假设，参考 RepoMod-Bench（B） |
| B2 | 非生成用 token（分析、规格提取、对抗式评审、裁判） | B1 × 50–100% | $126,000 | $1,767,000 | 假设；Bun 每个实现者至少配两个评审者（B） |
| C1 | 新增 CI 与构建 | 当前 CI 支出 ×（负载倍数 − 1）× E3；当前支出每月 $20,000；持续负载倍数 3–10 倍 | $720,000 | $3,240,000 | 当前支出：假设。倍数：Anthropic 六个月内看到 25 倍（B）；假设缓存和测试选择能把持续水平压低 |
| D1 | 人工评审 | PR 数 × 每 PR 小时数 × $100；PR 数 = 改动行数 ÷ 每 PR 300–600 行；每 PR 1–3 小时 | $200,000（2,000 个 PR × 1 小时） | $1,900,000（6,333 个 PR × 3 小时） | PR 大小和评审时间：假设；在试点中实测 |
| E | 验证运行成本（影子环境、流量回放、数据对账） | 生产基础设施成本 × 影子比例 × 月数；每月 $100,000 × 20–50% × 6–12 个月 | $120,000 | $600,000 | 假设 |
| F | 工厂团队（架构师、验证工程师、控制平面负责人、规格负责人） | 6–10 FTE × 1.5 年 × $200,000 | $1,800,000 | $3,000,000 | 假设；角色见第 13 章（*组织团队*） |
| | **小计** | | **$3,818,000** | **$14,674,000** | |
| G | 稳定期储备 | 小计 × 10–20% | $382,000 | $2,935,000 | 假设；不存在公开的上线后缺陷数据 |
| | **合计** | | **≈ $4.2M** | **≈ $17.6M** | |

这里把 agent 计算资源（按会话分配的环境）并入了 C1；如果你的平台单独计费，就把它拆出来。

### 第 3 步：解读模板

有四个结论在整个区间内都成立。这就是为什么要把模板填完，而不是简单地用行数乘每行费率（均为 D，由上面的假设推出）：

1. **token 只占成本的少数。** B1 和 B2 加起来约占低值合计的 9%（$4.2M 中的 $378,000），约占高值合计的 20%（$17.6M 中的 $3.53M）。
2. **两个最大的可控项是判定基准和 CI。** 两者都具有资本性质：判定基准的价值会在各批次和各代模型之间不断复利（第 14 章），CI 投资会降低后续每一个批次的成本。
3. **评审容量首先是进度约束，然后才是成本。** 在高值情形下，18 个月（约 78 周）里 19,000 个评审小时，约合每周 244 小时，也就是六名什么都不干、只做评审的全职评审者。如果你没有这些人，项目会变得更长，而不是更便宜。
4. **区间宽是因为假设本身不确定。** 高低之间相差 4 倍是诚实的。要收窄区间，靠测量，而不是取中间值。

### 第 4 步：与实测基线对比

节省这一列要等试点做完才能放进模板。届时：

```
measured human cost per unit (manual)      = H_m × rate        (from pilot step 3)
measured all-in cost per unit (factory)    = from pilot step 4, including tokens, CI, review
units in wave                              = N
wave saving                                = N × (manual − factory) − one-off pipeline build cost
```

（即：手工单元的实测人力成本 = H_m × 费率（来自试点第 3 步）；工厂单元的实测全口径成本取自试点第 4 步，含 token、CI、评审；N 为该批次的单元数；批次节省 = N ×（手工 − 工厂）− 一次性的流水线建设成本。）

每个批次单独算。不要把 W1 的比值带到 W3。对一个判定基准薄弱的服务做跨语言重写，是另一类工作。

> [AUTHOR NOTE: 你自己项目的成本结构与本模板差别最大的地方，做匿名化处理，只给数量级；例如占主导的是 CI 还是评审，以及多早就出现了。]

### 决策规则：一个批次值不值得做？

四个条件同时满足时才推进一个批次（阈值是我的提议，D；请按你的风险偏好调整）：

| 条件 | 阈值 | 原因 |
|---|---|---|
| 试点实测的单元倍数 | 相对实测手工基线，全口径成本优势 ≥ 3 倍 | 给规模惩罚和稳定期的意外留出余量 |
| 判定基准强度 | 特征测试套件在遗留系统上通过，且达到第 9 章对该切片风险等级规定的变异分数下限（60%、75% 或 85%） | 2026 年 11 月的复测发现，各 harness 能抓到的植入缺陷从 20% 到 91% 不等（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B） |
| 评审容量 | 预计每周评审小时数 ≤ 已承诺评审者工时的 70% | 留出余量；超过这个比例，队列会非线性增长 |
| CI 余量 | 在预计的 agent 并发下，排队时间中位数低于 10 分钟，经压测验证 | agent 先放大的是 CI 负载，然后才是产出 |

如果倍数低于 3 倍但判定基准很强，问题通常出在流水线上（提示词、配方、切片方式）。修好后重新试点。如果判定基准薄弱，任何倍数都不可信：先投资判定基准，并把这个批次视为暂时无法估价。

## 12.6 什么时候划算，什么时候不划算

公开资料和模板指向一个简单的规律（D，推断）：

**划算的情况**：工作类别同质，判定基准已经存在或建设成本低，大部分工作可以用确定性配方处理、agent 负责长尾，各单元相互独立、可以并行。跨大量服务的 JDK 和框架升级是最清楚的例子。Brex 把"确定性脚本（处理可预测的语法变更）与 LLM 推理"结合起来（"deterministic scripting (for predictable syntax changes) with LLM reasoning"）。Google 的 39 次迁移和 Amazon 的升级也属于这一类。

**不确定的情况**：数据层迁移，以及涉及有状态写路径的平台迁移。判定基准是有的（行数、哈希、副本比对），但建设成本高，而且没有任何公开的、经过实测的 AI 驱动 Oracle→PostgreSQL 迁移案例。

**目前还不划算的情况**：对规格不清、没有测试的业务服务做跨语言重写。生成很便宜。搞清楚旧代码在做什么却不便宜，这笔成本落在模板的 A 行和 G 行，而不是 token 上。

## 检查清单

- [ ] 预算包含全部六类：token、agent 计算资源、构建/CI、验证、人力时间、稳定期。
- [ ] token 按每个已验证变更做预算，而不是按行，并且包含分析和评审 agent。
- [ ] 商业论证中的每个公开数据点都写明了它漏掉了什么。
- [ ] 每个节省数字都已分类为实测、外部实测、估算或预测；只有实测数字用于计算预期节省。
- [ ] 已通过试点，为第一类工作拿到实测的手工基线和实测的工厂成本。
- [ ] 从第一周起，每个已验证变更的成本、首轮闸口通过率、每个变更的评审分钟数和 30 天回退率就已上看板。
- [ ] 在扩大 agent 数量之前，已按预计的 agent 并发对 CI 做过压测。
- [ ] 评审容量已换算成每周工时预算，并与预计的 PR 量做了对比。
- [ ] 每个批次都有自己的基线；没有把倍数从一类工作带到另一类。
- [ ] 稳定期储备单独列出，并标明是假设。

## 要点

- 在每一次公开运行中，token 账单是真实的，但不完整。判定基准、CI 增长、评审和稳定期要么是现成的，要么没有公布。
- 大型移植的公开 token 费率集中在每行 $0.14–0.31，前提是最理想的判定基准（截至 2026 年）。判定基准更弱、单元更大更纠缠时，预计会更高。
- 几乎所有的头条节省数字都是估算。Brex 的 32 倍是少见的实测数字，而且是对照同类工作的真实历史投入测出来的。
- 每类工作都用一个短试点测出自己的基线。自我报告的提速不可靠，METR"实际慢 19%、自觉快 20%"的结果就是证明。
- 跟踪每个已验证且未回退变更的成本。永远不要跟踪行数。
- 在对数百万行 Java 代码资产的现实估算中，token 很可能只占成本的少数，而评审容量决定进度。

## 来源

- Anthropic Engineering，使用并行 agent 构建 C 编译器，2026 年 2 月 5 日。https://www.anthropic.com/engineering/building-c-compiler
- Anthropic，关于 agentic 编码给 CI 带来压力以及如何扩展测试影响分析的文章，2026 年 9 月。https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Bun 博客，Zig→Rust 移植总结，2026。https://bun.com/blog/bun-in-rust
- GitHub Blog，Copilot runtime 从 TypeScript 迁移到 Rust 的总结，2026 年 9 月。https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Syzygy，arXiv 2412.14234 及项目网站 https://syzygy-project.github.io https://arxiv.org/abs/2412.14234
- Claude Code 文档，"Costs"（访问于 2026 年 12 月 2 日）。https://code.claude.com/docs/en/costs
- Shopify Engineering，"Under the River"，2026 年 5 月 28 日。https://shopify.engineering/under-the-river
- Shopify Engineering，面向 agent 的远程开发环境，2026 年 10 月 22 日。https://shopify.engineering/remote-dev
- Meta，预测式测试选择，arXiv 1810.05286。https://arxiv.org/abs/1810.05286
- Faros AI，AI 生产力悖论报告，2025。https://www.faros.ai/blog/ai-productivity-paradox-report-2025
- Faros AI，加速反噬（acceleration whiplash）要点，2026 年 4 月。https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways
- RepoMod-Bench，arXiv 2602.22518。https://arxiv.org/abs/2602.22518
- Epoch AI，LLM 推理价格趋势数据洞察。https://epoch.ai/data-insights/llm-inference-price-trends
- Software Engineering Daily #1980，Steve Yegge，访谈文字稿，2026 年 11 月 24 日。https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- David Senra，"Tobi Lütke (2)"，访谈文字稿，2026 年 11 月 22 日。https://www.davidsenra.com/episode/tobi-lutke-2
- The Knowledge Project，"Tobi Lütke"，访谈文字稿，2026 年 9 月。https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- AWS DevOps Blog，"Amazon Q Developer just reached a $260 million dollar milestone"，2024 年 8 月。https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/
- Simon Willison，引用 Andy Jassy，2024 年 8 月 24 日。https://simonwillison.net/2024/Aug/24/andy-jassy-amazon-ceo/
- Google，AI 辅助内部代码迁移的经验报告，arXiv 2501.06972。https://arxiv.org/html/2501.06972v1
- Google，关于 39 次 LLM 辅助迁移的报告，arXiv 2504.09691。https://arxiv.org/html/2504.09691v1
- Brex Journal，"Agent automations for big migrations"，2026 年 7 月 22 日。https://www.brex.com/journal/agent-automations-for-big-migrations
- METR，早期 2025 AI 对资深开源开发者影响的随机对照试验，2025 年 7 月。https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- LLM C→Rust 翻译器复测，arXiv 2611.23839。https://arxiv.org/abs/2611.23839
