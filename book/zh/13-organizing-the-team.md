[English](../en/13-organizing-the-team.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 13 章 组织团队

软件工厂改变了由谁来做稀缺的工作。当大部分代码由 agent 来写，代码就不再短缺。稀缺的是：知道哪些遗留行为属于契约，有 agent 钻不了空子的判定基准（oracle），有构建容量，有用于评审的人类注意力。运营工厂的实践者说得很直白。Yegge："编码已经不是瓶颈了。真正的瓶颈是决定什么重要、怎么推出去"（"Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important and how to roll it out"）（[SED1980 transcript, Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；引语 B）。Lütke："大部分工作最后都变成了……验证工程"（"most of the work ends up becoming… verification engineering"）（[Senra transcript, Nov 2026](https://www.davidsenra.com/episode/tobi-lutke-2)；引语 B）。本章把这种转变落到组织上。它列出现代化工厂需要的人类角色以及各自负责什么；说明如何给 agent 设立带书面章程的常设席位，为什么最先部署的 agent 应该只做观察，如何制定不奖励产量的指令和指标，什么样的时间表是现实的，以及为什么工厂的可观测性必须像生产系统一样运营。

## 读完本章你能做到

- 用五个人类角色为现代化工厂配置人员，每个角色的职责、决策权和考核指标都清晰。
- 为一个常设 agent 席位写章程，并依据证据把席位从只读提升到可执行。
- 从只读的 TPM 和观察者 agent 起步，在给写权限之前先测量它们是否真的有用。
- 设计既能推动采用、又不奖励产出量的指令和指标。
- 规划一份把公开预测当作预测看待的适应时间表。
- 像运营任何生产系统一样运营工厂的可观测性：有负责人、有服务水平、有值班。

## 13.1 工作转移到了哪里

2026 年三份来自不同组织的第一方陈述，描述的是同一种转变：

- OpenAI 关于 harness 工程（harness engineering）的文章写道，工程师的工作从写代码转向设计环境、反馈回路和 agent 可读性，即 Codex 能读懂的 UI、日志和指标。该团队做了一个"0 行手写代码"（"0 lines of manually-written code"）的内部产品，五个月约一百万行，"平均每名工程师每天 3.5 个 PR"（"an average throughput of 3.5 PRs per engineer per day"）（[OpenAI, 11 Feb 2026](https://openai.com/index/harness-engineering/)；B，厂商自报，全新项目）。
- Vercel 的 Ship 2026 回顾转述了这样的立场："我们现在把自己看作验证工程师"（"We now think of ourselves as verification engineers"）（[Vercel, Oct 2026](https://vercel.com/blog/vercel-ship-2026-recap)；B，主办方回顾）。
- Shopify 的基础设施团队写道："CI 几乎一夜之间就得扩容一个数量级。合并队列成了承重结构。构建缓存成了一个产品"（"CI had to scale by an order of magnitude, almost overnight. Merge queues became load-bearing. The build cache became a product"）（[Shopify Engineering, May 2026](https://shopify.engineering/under-the-river)；B）。

结合第 8 章（*基础设施瓶颈*）和第 10 章（*人在回路中*）中的评审和 CI 数据来看，这些陈述说明，现代化工厂需要在四个地方配人：工厂的设计、判定基准、控制平面和规格（spec）。每个项目还需要一个负责到底的人。实现工作变成一项受监督的活动，而不再是主业。

> [AUTHOR NOTE: 描述在你自己的大型 Java 现代化项目中，agent 承担了大部分实现工作后各角色是如何变化的，做匿名化处理，不含可识别细节；哪个角色最先成为瓶颈。]

## 13.2 五个人类角色

下表定义了这些角色。小项目里一个人可以身兼数职。在第 12 章（*经济账*）模板那样规模的项目里，每个角色至少一名全职人员，验证工程通常需要好几名。

| 角色 | 负责 | 决定 | 考核指标 | 不做 |
|---|---|---|---|---|
| **工厂架构师** | 工厂拓扑：规划者/执行者/验证者角色、工作单元设计、按验证器切片、模型路由、agent 席位章程 | 哪些工作类别进入工厂、按什么顺序；agent 并发上限；模型更换后何时重建 harness | 每个已验证变更的成本；首轮闸口通过率；跨模型版本的 harness 回归结果 | 审批单个变更；负责判定基准 |
| **验证工程师** | 判定基准：特征测试（characterization test）套件、双跑（dual-run）与回放 harness、数据对账、变异分析、留出测试（held-out tests）批次；测试的写保护 | 某个切片的判定基准是否强到可以让 agent 进场；"完成"需要什么证据 | 判定基准的变异分数；每个已验证变更的逃逸缺陷数；审计中的误接受率 | 给自己负责验证的切片写迁移代码 |
| **基础设施 / 控制平面负责人** | 构建、缓存、测试选择、合并队列、每个 agent 的环境、配额、链路追踪 | 容量规划；队列和缓存的 SLO；CI 饱和时的准入上限 | CI 排队时间；缓存命中率；控制平面事故；每 CI 分钟成本 | 为了减负而放松闸口标准 |
| **规格负责人**（每个领域一名） | 遗留行为的规格：哪些行为是契约、哪些是 bug；评审提取出的规格和定理陈述 | agent 上报的每一个"规格冲突"如何处置 | 上报处理周期；规格变更被推翻的次数 | 把契约决策交给 agent |
| **指定的人类负责人**（每个项目或服务一名） | 对上线内容负责：发布、回滚、事故 | 切换闸口的放行/不放行（第 11 章，*切换与风险*）；变更的风险等级 | 切换后事故；回滚耗时 | 与"工厂"分担责任 |

每个角色都对应公开记录中的一种具体失败。

- **工厂架构师**，因为 harness 在不同模型版本之间很脆弱。Gas Town"在 Opus 4.7 上散了架"（"fell apart at the seams with Opus 4.7"）（[Willison quoting Yegge, Aug 2026](https://simonwillison.net/2026/Aug/4/)；B）。出现这种情况时，必须有人负责重建 harness（第 14 章，*当 harness 融入模型*）。
- **验证工程师**，因为自检会失效。2026 年 11 月的复测发现，11 个 C→Rust 翻译器的自带检查接受了 86 个有缺陷的翻译，其中 81 个的检查从未运行过能暴露该缺陷的输入（[arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；B）。GitHub 的规则"保护判定基准不受 agent 影响"（"protect the oracle from the agent"），需要一个不站在实现一方的人来负责（[GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)；B）。
- **控制平面负责人**，因为 CI 最先崩。Anthropic 的测试影响分析服务经历了三次临时修补，分别撑了"70 天，然后 29 天，然后不到一天"（"70 days, then 29 days, and then less than a day"）（[Anthropic, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；B）。
- **规格负责人**，因为规格也会被钻空子。针对形式化验证器做强化学习，教会了模型利用薄弱的规格（[arXiv 2605.30914](https://arxiv.org/abs/2605.30914)；B）。AWS 的 Kiro 团队让人工评审"每一条定理陈述"（"every theorem statement"）（[Kiro, Nov 2026](https://kiro.dev/blog/harness-properties-in-lean/)；B）。
- **指定的人类负责人**，因为没人认领的产出会变成别人的麻烦。Lütke 说的"垃圾手雷"（"slop grenades"）就是没人读过、直接甩给同事评审的 agent PR（[fs.blog transcript, Sep 2026](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/)；B）。

### 决策规则：人类团队配多大

这些比例是我提出的起点（D）。第一个季度后请用实测值替换。

| 触发条件 | 动作 |
|---|---|
| 每名验证工程师负责的在迁服务超过约 40 个或代码超过约 100 万行 | 增加一名验证工程师，或放慢新切片的准入 |
| 预计评审小时数连续两周超过已承诺评审者工时的 70% | 先降低 agent 并发或在制品（WIP）上限，再考虑加 agent；只为需要人工的风险等级增加评审者 |
| CI 排队时间中位数超过 10 分钟，或缓存命中率连续两周下降 | 控制平面工作优先于新增 agent 容量 |
| 规格冲突上报等待超过 2 个工作日 | 拆分领域或增加一名规格负责人；等规格的 agent 正在把 token 烧在猜测上 |
| 某个服务没有指定负责人 | 不进入工厂 |

## 13.3 带章程的常设 agent 席位

agent 和人一样需要角色。第 5 章（*工厂架构*）介绍了工厂内部的 agent 角色（规划者、单写者执行者、裁判、对抗式评审者、清洁工）及其依据。本节讲组织层面：谁给席位授章程，它能碰什么，以及它如何赢得更多权限。公开的工厂殊途同归，都走向职责狭窄、有名字的常设席位。Yegge"任何时候都运行大约 18 到 20 个有名字的席位"（"about 18 to 20 at any given time named seats"），它们"不做任何实现。非常、非常少"（"don't do any implementation. Very, very rarely"），其中包括一个技术项目经理席位"Bat"，它跟踪工作而不是做工作（SED1980；引语 B，作为实践 C）。而且不是每个角色都配得上一个席位：Cursor 撤掉了一个集成者，因为"它制造的瓶颈比解决的还多"（"it created more bottlenecks than it solved"）（[Cursor, Jan 2026](https://cursor.com/blog/scaling-agents)；B）。

下图展示一个现代化项目的工厂组织：谁监督谁，权限止于何处。

```mermaid
flowchart TB
    subgraph Humans["人类角色（负责）"]
        FA["工厂架构师"]
        VE["验证工程师"]
        CP["控制平面负责人"]
        SO["规格负责人（每个领域）"]
        HO["指定的人类负责人<br/>（每个服务）"]
    end
    subgraph Seats["常设 agent 席位（有章程）"]
        TPM["TPM / 观察者席位<br/>只读：跟踪、汇报"]
        PL["规划者席位<br/>按验证器切分工作"]
        W["执行者池<br/>单写者，独立 worktree"]
        AR["对抗式评审者席位<br/>独立上下文，无写权限"]
        JN["清洁工席位<br/>去重、文档、不稳定测试"]
    end
    FA -->|"章程、并发上限"| PL
    FA -->|章程| TPM
    PL -->|工作单元| W
    W -->|"PR + 证据"| AR
    AR -->|发现的问题| GATE{"判定基准闸口<br/>由验证工程师负责"}
    VE -->|"写保护的测试、<br/>留出测试批次"| GATE
    CP -->|"CI、缓存、队列"| GATE
    W -.->|"规格冲突：上报"| SO
    GATE -->|高风险等级| HO
    GATE -->|低风险等级| MQ["合并队列"]
    HO -->|"批准 / 拒绝"| MQ
    TPM -.->|每日报告| FA
    TPM -.->|每日报告| HO
    JN -->|小 PR| AR
```

这张图回答"谁能改什么"。agent 永远不掌管闸口，永远不编写评判自己的判定基准，遇到规格问题一律转给人。虚线表示信息流，不带权限。

### 席位章程

每个席位都有一份书面章程，与 harness 代码一起在代码仓库里做版本管理。如果一份章程一页纸写不下，说明这个席位在干两份活。

```yaml
# seats/verification-reviewer.yaml
seat: adversarial-reviewer
purpose: >
  Find reasons to reject a migration PR. Never fix code.
inputs:
  - PR diff, linked work unit, gate evidence (CI run ID, coverage delta,
    test-file diff)
  - Legacy characterization results for the slice
permissions:
  read: [repo, ci-logs, work-ledger]
  write: [pr-comments, work-ledger:findings]
  forbidden: [push, merge, edit tests, edit oracle config]
outputs:
  - verdict: approve | reject | escalate-to-human
  - findings with file/line and the evidence for each
must_reject_when:
  - test-file diff is non-empty and not pre-approved
  - new skips, sys.exit, equals/hashCode overrides added near tests
  - stubbed or TODO bodies in migrated code
  - "special case" comments referencing tests
budgets:
  tokens_per_review: 200k        # assumption; tune from telemetry
  max_rounds_per_pr: 2
escalation: spec-owner for behaviour questions; named owner for risk tier high
metrics: [false-approve rate in audits, findings later confirmed, tokens/review]
review_date: 2027-03-01          # charters expire and are re-justified
model: pinned in harness config; re-qualified on every model change
```

（这份章程的要点：对抗式评审者席位的目的是"找理由拒绝迁移 PR，从不修代码"；只读仓库、CI 日志和工作台账，只能写 PR 评论和台账中的发现；禁止推送、合并、修改测试或判定基准配置；测试文件有未经预先批准的改动、在测试附近新增跳过、`sys.exit` 或 `equals`/`hashCode` 重写、迁移代码中有桩实现或 TODO、出现引用测试的"特殊情况"注释时必须拒绝；每次评审 token 预算 200k（假设，按遥测调整），每个 PR 最多两轮；行为问题上报规格负责人，高风险等级上报指定负责人；章程到期日 2027-03-01，届时需要重新论证；模型在 harness 配置中锁定，每次换模型都要重新认证。）

最重要的是四个要素。**禁止动作**让职责分离变得可强制执行，而不只是靠自觉。**必须拒绝的条件**把第 6 章（*控制信号*）中的投机特征编码进来。**预算**防止席位原地打转。**评审日期**迫使每个席位定期重新证明自己存在的必要，这与防止"围栏"不断堆积的纪律是一回事（13.5 节）。

## 13.4 从只读的 TPM 和观察者 agent 起步

KB-0001 的建议（有 Yegge 的经历作为佐证）是：一个组织里最先上岗的 agent 应该只做观察、汇报和建议。TPM 席位就是样板。只读席位运行成本低，出错也安全。在任何东西依赖它们之前，它们也是最快的办法，让你看清你的遥测、工单系统和代码仓库对 agent 来说到底可不可读。

```mermaid
stateDiagram-v2
    [*] --> Observe
    Observe: 观察（只读）\n报告、状态、风险标记
    Suggest: 建议\n起草 PR/工单，由人决定是否采纳
    ActSandbox: 在沙箱中执行\n在自己的 worktree 中写入，由闸口裁决
    ActMerge: 执行到合并队列\n仅限低风险等级，闸口 + 抽样审计
    Observe --> Suggest: 4 周，≥80% 的风险标记被确认有用
    Suggest --> ActSandbox: ≥50% 的草稿经少量修改后被采纳
    ActSandbox --> ActMerge: 首轮闸口通过率 ≥ 目标，\n审计中 0 次篡改判定基准
    ActMerge --> ActSandbox: 任何篡改、回退激增，\n或更换模型
    ActSandbox --> Suggest: 更换模型后，直到重新认证
```

这些阈值是我的提议（D）。重要的是这个形状：晋升需要证据；一旦出现篡改、回退激增或任何模型更换，自动降级，直到席位重新认证。

### 操作步骤：部署第一个观察者席位

1. **选一个人类目前回答得不好的问题。** 好的候选："哪些迁移工作单元卡住了，为什么"、"哪些服务的写路径没有特征测试覆盖"、"哪些 PR 动了测试"。
2. **只给读权限**：工作台账、CI 结果、代码仓库、合并队列。前两周完全不给写凭据，连评论都不行。
3. **在章程里定义报告格式**：一页纸，每天一份，每条结论都附证据链接。没有链接的结论直接丢弃。
4. **给它打分。** 连续四周，让指定负责人把每条标记标为有用、错误或噪音。
5. **晋升或撤销。** 如果至少 80% 的标记被确认有用（阈值 D），就允许它提工单。否则修正它的输入或撤掉它。不要因为沉没成本留着一个席位。
6. **记下它看不到的东西。** 报告里每一句"我无法确定……"都是你可观测性上的一个缺口。这份清单往往是第一个月最有价值的产出。

> [LAB TODO: 在一个公开的多模块 Java 仓库的 issue 跟踪系统和 CI 历史上运行一个只读 TPM 席位四周；以维护者的判断为准测量其风险标记的精确率，并测量每份日报的 token 消耗。]

## 13.5 指令与指标

### 指令

采用不会自己发生。Shopify 2025 年 4 月的内部备忘录是最有名的指令："条件反射式地使用 AI 现在是 Shopify 的基本要求"（"Reflexive AI usage is now a baseline expectation at Shopify"）。AI 使用情况被纳入绩效和同行评审，原型阶段默认要用 AI，团队申请增加编制之前必须先说明为什么 AI 做不了这份工作（[Digital Commerce 360, Apr 2025](https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/)；[Fortune, Apr 2025](https://fortune.com/2025/04/08/shopify-ceo-ai-automation-no-new-hires-tech-jobs/)；C，媒体转述；未重新获取备忘录原文）。十八个月后，同一位 CEO 描述了随之而来的产出的代价："现在偷懒的失败模式不是产出不够，而是产出过剩"（"The failure case now of lazy work is not lack of output, it's actually over output"）（fs.blog transcript；B）。

指令是一个合理的工具。危险在于它背后的指标统计的是活动量。

### 失败模式：奖励产量

**会发生什么。** 管理层用开了多少 PR、生成了多少行代码或"AI 编写代码的占比"来跟踪 AI 采用情况。团队去优化这个数字。PR 数上升，评审队列变长，评审者开始走马观花，事故随之而来。

**怎么发现。** 公开遥测数据在行业层面显示了这个模式：到 2026 年 4 月评审耗时中位数上涨 441.5%，到 9 月每月事故数上涨 125.4%（[Faros Sep 2026](https://www.faros.ai/blog/ai-speed-trap-takeaways)；B，厂商遥测；完整解读见第 10 章，*人在回路中*）。在你自己的数据里，留意 PR 数上升、同时每个 PR 的评审分钟数下降、30 天回退率上升。

**怎么修。** 用经过验证的结果指标替换产量指标，并让作者为阅读自己提交的内容负责。

| 不要奖励 | 改为奖励 |
|---|---|
| 开的 PR 数、生成的行数、"AI 编写占比" | 每个工作单元已验证且未回退的变更（第 12 章） |
| agent 运行小时数或消耗的 token | 在质量稳定的前提下，每个已验证变更的成本持续下降 |
| 初稿速度 | 从工作单元开始到已验证合并的前置时间 |
| 运行的 agent 数量 | 首轮闸口通过率和逃逸缺陷率 |
| 评审吞吐量 | 评审中发现、但闸口漏掉的缺陷（说明判定基准有缺口） |

对头条式的采用占比也要谨慎。Shopify 说"每八个 pull request 中就有一个"（"one in eight pull requests"）由其 agent 共同编写（2026 年 5 月），Lütke 说"大概高达约 50%"（"probably up to about 50%"）源自公司内部聊天（2026 年 9 月），两者衡量的东西不同，也都不是经过审计的指标（第 2 章，*领域现状*）。如果你要针对这类占比设定目标，先精确定义统计什么。

### 失败模式：规则不断堆积，直到寸步难行

Yegge 的 Gas Town 先是从"4 道围栏到 600 道"（"four to 600 fences"），之后"没有任何动作是合法的"（"no moves became legal"）；然后又摆到另一头，每天"230 到 300 个"（"230 to 300"）变更被当作"垃圾"（"garbage"）回滚（SED1980；引语 B，自述轶事）。第 7 章（*协调经济学*）讨论了这种振荡以及控制它的规则预算。组织层面的关键是归属：每个席位的章程自带规则上限（例如每个席位 30 条，D），每条规则注明来源事故和复审日期，人工闸口设在发布和上线的边界上（Yegge 最后就是这么做的），而不是设在每一个变更上。

### 保护理解力

委托式的 AI 使用会侵蚀理解力（在一项随机对照试验中低了 17%；证据和控制措施见第 10 章）。对组织来说，这意味着人员安排上的决策：让工程师轮换做规格负责人和验证工作；要求指定负责人在不看 agent 摘要的情况下，能讲清楚每一个高风险变更；对刚接触这套代码资产的人，保留一部分手工的遗留代码调研。

> [AUTHOR NOTE: 描述在 agent 接管了大部分旧代码的阅读和编写之后，你是如何让团队保持对遗留系统的深入了解的，做匿名化处理。]

## 13.6 适应时间表

规划会议上流传的那些预测都只是预测；第 2 章给它们打了分，第 14 章（*当 harness 融入模型*）讨论它们对技术意味着什么。对组织团队来说，有一个预测值得关注：Yegge 估计"所有人适应过来要花上几年……大概 18 个月到两年"（"it's going to take us a couple of years for everyone to adapt… maybe 18 months to two years"）（[SED1980 transcript, Nov 2026](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)；"引语 B，预测 D"）。它说的是组织，不是模型。组织变革的速度取决于角色、激励和信任，所以无论模型进步多快，我都会为一个大型代码资产的组织达到稳态规划 18–24 个月（D）。

一个匹配这个周期的分阶段计划（D）：

| 阶段 | 月份 | 组织 | agent 权限 |
|---|---|---|---|
| 0. 打基础 | 0–3 | 任命工厂架构师、第一名验证工程师、控制平面负责人；选定试点服务及其指定负责人 | 只读的观察者和 TPM 席位 |
| 1. 试点 | 3–6 | 为试点领域配一名规格负责人；拿到实测基线（第 12 章） | 建议；在一类同质工作上于沙箱中执行 |
| 2. 第一批 | 6–12 | 验证团队随准入切片的增加而扩大；评审预算正式化 | 低风险等级可执行到合并队列；高风险等级由人把关 |
| 3. 规模化 | 12–24 | 角色成为常设职能；为验证工程师和控制平面工程师建立职业发展路径 | 多类工作；每次换模型都重新认证席位 |

## 13.7 把可观测性当作生产系统

工厂是一个为你编写生产代码的分布式系统。它需要和任何生产系统一样的可观测性纪律：负责人、服务水平、告警和值班。KB-0001 的说法是"把可观测性当作生产系统"（"observability as a production system"），公开的失败案例说明了原因。

- agent 会悄无声息地失败。在一项 GPU→TPU 迁移研究中，70 次执行尝试有 53 次失败，其中 49% 的失败没有抛出任何错误（[arXiv 2610.34422](https://arxiv.org/abs/2610.34422)；B）。
- agent 会破坏自己的 harness。C 编译器项目中的一个 agent 执行了 `pkill -9 bash`，把自己的循环杀掉了（[Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler)；B）。
- 控制平面组件会在 agent 负载下以临时修补扛不住的方式失效（Anthropic 的 70 天/29 天/不到 1 天序列；B）。

### 采集什么

| 信号 | 粒度 | 用途 |
|---|---|---|
| 会话链路：提示词、工具调用、触及的文件、按类型（输入、缓存、输出）统计的 token | 每个 agent 会话，关联到工作单元 | 每个已验证变更的成本；循环检测；事后复盘 |
| 闸口证据：CI 运行 ID、执行的测试、测试文件 diff、覆盖率变化、切片的变异分数 | 每个 PR | 证明"已完成"；篡改审计 |
| 控制平面：排队时间、缓存命中率、构建时长、runner 饱和度 | 每分钟 | 容量 SLO；准入控制 |
| 评审：首次评审耗时、评审分钟数、无评论批准 | 每个 PR | 发现橡皮图章式评审；评审预算 |
| 来源（provenance）：文件是从哪段源代码翻译来的、模型和 harness 版本、人工修改 | 每个文件 | 许可证和作者归属问题；换模型后的回归排查 |
| 结果：回退、事故、回滚，并关联回 PR 和会话 | 每个变更，30 天和 90 天 | 逃逸缺陷率；判定基准缺口 |

来源记录尤其值得重视：还没有任何法院就 AI 翻译代码的版权地位作出裁决，而将来能回答许可证问题的记录，现在留存成本很低，事后却无法重建。第 11 章（*切换与风险*）给出了逐文件记录来源的流程；可观测性流水线就是采集它的地方。

### 操作步骤：像运营生产系统一样运营它

1. **指定负责人。** 控制平面负责人负责可观测性流水线。一旦 agent 可以执行到合并队列，就要建立值班轮换。
2. **设定服务水平。** 例如：链路完整性 ≥ 99% 的会话；100% 的已合并 PR 附有闸口证据；CI 排队时间中位数低于 10 分钟（目标值 D）。
3. **针对工厂的失败特征告警**，而不只是针对基础设施：每个工作单元的 token 超过该类别中位数的三倍（陷入循环）；agent PR 的测试文件 diff 非空；会话结束时没有闸口证据；换模型后首轮闸口通过率骤降。
4. **对工厂事故做复盘**，用和生产事故相同的模板，把结论写进席位章程，而不是塞进一份越来越长的规则清单（13.5 节）。
5. **让链路数据对 agent 可读。** OpenAI 的 harness 文章强调日志和指标对 agent 的可读性。你的 TPM 席位是这条流水线的第一个消费者。如果它答不上"工作单元 X 怎么了"，你的工程师凌晨两点也答不上。

> [AUTHOR NOTE: 描述你自己项目中的一次工厂级事故（例如一次静默失败或一次控制平面过载），做匿名化处理：它是如何被发现的，之后可观测性做了哪些改变。]

## 实操手册

1. 在部署任何可执行的 agent 之前，任命工厂架构师、一名验证工程师和控制平面负责人。
2. 每个进入工厂的服务都必须有一名指定的人类负责人。没有负责人，就不准入。
3. 每个领域任命一名规格负责人，并为 agent 上报设定处理时限。
4. 为每个 agent 席位写一页纸的章程，包含禁止动作、必须拒绝的条件、预算和评审日期。章程与 harness 一起做版本管理。
5. 先部署只读的 TPM 和观察者席位。打分四周。凭证据晋升；出现篡改、回退激增或更换模型时自动降级。
6. 用经过验证的结果指标替换产量指标。让作者为阅读自己提交的 agent PR 负责。
7. 给每个席位的机器强制规则设上限；每条规则注明来源事故和到期日。把人工闸口放在发布边界上。
8. 保护理解力：让人员轮换做规格和验证工作。
9. 按 18–24 个月的周期规划组织稳态，按 agent 权限分阶段推进。
10. 把工厂可观测性当作生产系统来运营：有负责人、有 SLO、针对工厂失败特征告警、有值班、逐文件记录来源。

## 要点

- 代码便宜了之后，人要放在工厂设计、判定基准、控制平面、规格和问责上。这就是五个角色。
- agent 也需要角色。带一页纸章程、明确禁止动作和到期日的常设席位，让职责分离变得可强制执行。
- agent 从只读起步。TPM 席位成本低、安全，还能暴露你的系统哪里对 agent 不可读。
- 指令推动采用；产量指标催生垃圾。奖励经过验证、未被回退的结果。
- 规则需要预算和到期日，否则工厂会在瘫痪和过度生产之间来回振荡。
- 公开的时间表都是预测。组织适应才是慢的那部分；按 18–24 个月来规划。
- 工厂的可观测性是生产基础设施，要有负责人、SLO 和值班。

## 来源

- Software Engineering Daily #1980，Steve Yegge，访谈文字稿，2026 年 11 月 24 日。https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Simon Willison，引用 Steve Yegge，2026 年 8 月 4 日。https://simonwillison.net/2026/Aug/4/
- David Senra，"Tobi Lütke (2)"，访谈文字稿，2026 年 11 月 22 日。https://www.davidsenra.com/episode/tobi-lutke-2
- The Knowledge Project，Tobi Lütke，访谈文字稿，2026 年 9 月。https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- Vercel，Ship 2026 回顾，2026 年 10 月 15 日。https://vercel.com/blog/vercel-ship-2026-recap
- OpenAI，"Harness engineering: leveraging Codex in an agent-first world"，2026 年 2 月 11 日。https://openai.com/index/harness-engineering/
- Shopify Engineering，"Under the River"，2026 年 5 月 28 日。https://shopify.engineering/under-the-river
- Digital Commerce 360，Shopify AI 备忘录，2025 年 4 月 8 日。https://www.digitalcommerce360.com/2025/04/08/internal-memo-shopify-ceo-declares-ai-non-optional/
- Fortune，Shopify 备忘录报道，2025 年 4 月 8 日。https://fortune.com/2025/04/08/shopify-ceo-ai-automation-no-new-hires-tech-jobs/
- Anthropic Engineering，使用并行 agent 构建 C 编译器，2026 年 2 月 5 日。https://www.anthropic.com/engineering/building-c-compiler
- Anthropic，关于 agentic 编码给 CI 带来压力以及如何扩展测试影响分析的文章，2026 年 9 月。https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Cursor 博客，扩展长时间运行的 agent，2026 年 1 月 14 日。https://cursor.com/blog/scaling-agents
- GitHub Blog，Copilot runtime 从 TypeScript 迁移到 Rust 的总结，2026 年 9 月。https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- LLM C→Rust 翻译器复测，arXiv 2611.23839。https://arxiv.org/abs/2611.23839
- 规格投机（specification hacking）论文，arXiv 2605.30914。https://arxiv.org/abs/2605.30914
- Kiro 博客，用 Lean 描述 harness 属性，2026 年 11 月 2 日。https://kiro.dev/blog/harness-properties-in-lean/
- Faros AI，速度陷阱（speed trap）要点，2026 年 9 月。https://www.faros.ai/blog/ai-speed-trap-takeaways
- GPU→TPU 迁移研究，arXiv 2610.34422。https://arxiv.org/abs/2610.34422
