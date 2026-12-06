[English](../en/11-cutover-and-risk.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 11 章 切换与风险

工厂可以在几周内为一个遗留服务造出替代品。把生产流量迁到这个替代品上，是另一个问题，而且是最有可能让现代化项目夭折的那个问题。切换（cutover）是未经证明的判定基准（oracle）迎面撞上真实流量、真实数据和真实客户的地方，也是错误可能代价高昂、难以撤回的地方。这方面的公开记录很少：文档最完整的几次 AI 移植都坦诚地报告了各自的回归，但没有一个公布发布后六到十二个月的缺陷或事故数据，也没有任何公开案例把影子流量验证应用于 LLM 驱动的迁移并给出实测结果。因此，本章主要建立在较老的、经过充分检验的实践之上（绞杀者模式、双跑、对账、可逆变更），并按工厂的速度做了调整。本章还涉及一个老实践从未需要面对的风险：AI 翻译出来的代码，其法律来源是不确定的。

## 读完本章，你将能够

- 规划一次绞杀者模式（strangler fig）切换：由工厂生产切片，由切换流程（而不是工厂）决定流量何时迁移。
- 安排现代化的顺序：先做同语言的平台迁移，只在判定基准足够强的地方做跨语言重写。
- 让一个切片依次经过影子、双跑和流量爬坡阶段，并为每个阶段设定明确的晋级和回滚（rollback）标准。
- 用能在线上系统运行的对账方式完成数据切换，并在需要回滚之前就设计好回滚。
- 依据公开案例设定对发布后回归的预期，并为这些案例报告的回归类别构建检测器。
- 为 AI 翻译的代码记录来源，以便日后能回答许可证问题。
- 按切片应用切换就绪检查清单。

## 11.1 工厂模式下的绞杀者模式

Fowler 的绞杀者模式以增量方式替换系统：新代码围绕旧系统生长，在路由层之后一次接管一项能力，只有当没有任何东西再依赖旧系统时才把它移除（[B, martinfowler.com](https://martinfowler.com/bliki/StranglerFigApplication.html)）。这个模式已有几十年历史。工厂改变的是生产速度与切换速度之比。

在 agent 出现之前，为一项能力写出替代实现要几个月，切换只占总工作量的一小部分。有了工厂，一个切片几天就能写完，而切换（影子、爬坡、对账、稳定、下线）占据了大部分时间。Bun 的移植 11 天就合并了；基于它的第一个发布版本则在几个月后才出来，另一个二手来源估计整个工作到发布大约用了四个月（[B, bun.com](https://bun.com/blog/bun-in-rust)；[C, InfoQ, Sep 2026](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/)）。这个时间差不是失败，而是切换的成本。

由此得出两个推论（D，我们的综合）。

1. **把工厂与切换解耦。** 工厂的产出是一个通过了判定基准的切片。生产流量是否迁到它上面，由一条独立的切换流水线决定，这条流水线有自己的闸门和自己的人工签核（第 10 章，*人在回路中*）。永远不要让工厂的合并同时就是一次发布。
2. **限制处于切换中的切片数，而不是生产中的切片数。** 约束在于同时有多少切片处于影子或爬坡阶段，因为每一个都需要监控、分歧分诊和值班关注。一个每周生产十个切片的工厂，接上一条每周只能消化两个的切换流水线，就会积压库存；而随着遗留系统不断变化，这些库存会腐烂。

GitHub 的 Copilot runtime 移植是这个模式在 PR 粒度上最清晰的公开例子。agent 在约 14.5 周内写了 832,378 行生产 Rust 代码中的大部分。移植通过 128 个 PR 落地，这些 PR"是增量交付的，而不是等待一次性切换"；与此同时，main 发布了 135 个版本（100 个预发布、35 个稳定版），每周还有数百个其他 PR 持续合入（[B, GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)）。没有代码冻结，也没有大爆炸式切换。

OpenAI 的 Habitat 存储服务（Python→Rust，2026 年第二季度，两名工程师配合 Codex）报告称 Rust 服务处理了 95% 的生产请求，这意味着采用了按流量切分的上线方式，不过文章没有描述上线方法或任何事故（[B, OpenAI, Sep 2026](https://openai.com/index/scaling-storage-one-billion-users-part-one/)）。

## 11.2 安排工作顺序：先同语言，判定基准强的地方再跨语言

### 关于顺序的证据

公开记录清楚地分成两类迁移；案例细节见第 2 章（*领域现状*）。

**同语言的平台迁移和升级**拥有最广泛、最多次重复的证据：Google 的单体仓库迁移（[B, arXiv 2501.06972](https://arxiv.org/abs/2501.06972)）；Brex 对 180 个服务做的 Micronaut 3→4 升级，相对于真实的历史基线，人均效率达 32 倍（[B, Brex, Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations)）；Navan 的 Spring Boot 迁移（[B 厂商, Cursor/Navan](https://cursor.com/blog/navan)）；Amazon 的 Java 8/11→17 升级，未公布任何缺陷或回滚数据（[B, AWS](https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/)）；以及 Meta 基于规则（而非 LLM）的 Java→Kotlin 转换（[B, Engineering at Meta, Dec 2024](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)）。

成功的**跨语言重写**无一例外都有一个强大的、事先就存在的行为判定基准：Bun 的语言无关测试套件、GitHub 受保护的端到端测试、Shopify 对 Ruby→Rust 店面渲染器的逐字节比较（[B/C, Vercel Ship 2026 recap](https://vercel.com/blog/vercel-ship-2026-recap)），以及 Microsoft 的留出测试和差分测试。

规模越大，判定基准越重要。在使用隐藏测试的 RepoMod-Bench 上，agent 的通过率从 1 万行以下仓库的 91.3%，跌到 5 万行以上仓库的 15.3%（[B, arXiv 2602.22518](https://arxiv.org/abs/2602.22518)）。而 2026 年 11 月对十一个 LLM C→Rust 翻译器的复测发现，它们自己的检查放行了 86 个有缺陷的翻译（[B, arXiv 2611.23839](https://arxiv.org/abs/2611.23839)；见第 9 章，*验证与等价性*）。

**截至 2026 年 12 月，没有找到 agent 驱动的、迁移到容器和 Kubernetes 的平台迁移的公开实测案例，没有 AI 专属的 Oracle→PostgreSQL 迁移案例，也没有数百万行规模的 Java→Rust 重写。** 下面的顺序是从可迁移的模式推断出来的，并无先例（D）。

### 推荐顺序

```mermaid
flowchart TD
    A["0. 构建判定基准<br/>特征测试、双跑 harness、<br/>对账、留出测试组"] --> B
    B["1. 构建与运行时平台迁移<br/>JDK 升级、构建工具、容器"] --> C
    C["2. 部署平台迁移<br/>Kubernetes、配置、密钥、可观测性"] --> D
    D["3. 框架升级<br/>如应用服务器到 Spring Boot、Micronaut 3 到 4"] --> E
    E["4. 数据访问层<br/>隔离 DAO 和 SQL 方言，然后迁移数据库"] --> F{"该服务的<br/>判定基准够强吗？"}
    F -->|"是：通过 11.2 节的闸门"| G["5. 跨语言重写<br/>一次一个服务"]
    F -->|否| H["留在 Java；<br/>加强判定基准或停止"]
    H -. 判定基准已改进 .-> F
```

*图 11.1. 现代化顺序。在第 5 步之前，每一步都是同语言的，并且可以独立回退。每个靠前的步骤还会为后面的步骤加强判定基准：容器让双跑环境变得便宜，隔离出的数据访问层让数据库迁移成为一个有边界的变更。*

这个顺序有三个特性，比具体步骤更重要（D）。

- **每一步只改变一个维度。** 迁到容器改变的是运行时，不是代码。升级框架改变的是代码，不是部署。某一步失败时，你知道是哪个维度出了问题。
- **每一步都能单独回退。** 容器镜像可以回退到虚拟机部署；框架升级可以还原；而跨语言重写一旦遗留代码被删掉，就回不去了。
- **每一步都在加强判定基准。** 容器化让新旧系统并排运行做双跑变得便宜。把 SQL 隔离到数据访问层之后，数据库迁移就变成了一个接口之后的变更，对账 harness 可以检查它。

### 决策规则：这个服务可以做跨语言重写了吗？

只有当以下条件全部满足时，才批准对一个服务做跨语言重写。阈值是起点（D）；在第一次重写之前就把你选定的阈值写下来，而不是之后。

| 条件 | 阈值 |
|---|---|
| 行为测试套件针对遗留系统运行并通过 | 在遗留构建上 100% 通过，在 CI 中运行 |
| 该套件在遗留代码上的变异分数 | 达到第 9 章等级 3 的下限：服务核心包中 ≥ 85% 的非等价变异体被杀死（任何跨语言重写都是等级 3） |
| agent 从未见过的留出测试组 | 已存在，规模达到第 9 章等级 3 的要求（约占行为用例的 30%），只在闸门时运行 |
| 读路径双跑 | 可用，且已测量噪声基线（11.3 节） |
| 写路径 | 可通过副本状态比较（11.4 节），或者该服务没有写路径 |
| 服务规模 | 每个切片最好 < 5 万行；超过就先分解 |
| 接口负责人和领域负责人 | 有容量的具名人员（第 10 章） |
| 业务理由 | 目标语言带来的收益（性能、安全、招聘）已明确陈述且可衡量 |

服务规模一行直接来自 RepoMod-Bench 在 5 万行以上的崩塌。变异分数一行来自 2026 年 11 月的复测，其中各 harness 的强度从抓住 20% 到 91% 的植入 bug 不等（[B](https://arxiv.org/abs/2611.23839)）。一个漏掉大部分植入 bug 的测试套件，也会漏掉大部分翻译 bug。

如果一个服务没有通过闸门，正确的做法通常是让它留在 Java、跑在现代平台上，把精力花在它的判定基准上。"同语言，新平台"本身就是一个完整而有价值的结果。

> [AUTHOR NOTE: 匿名描述你在自己的大型 Java 现代化项目中如何安排工作顺序，以及哪一步最终隐藏了最多的耦合。]

## 11.3 双跑与影子切换

### 技术

双跑的机制在第 9 章：一种是 GitHub Scientist 风格的进程内比较，它总是返回旧代码的结果并记录不匹配（[B, Scientist README](https://github.com/github/scientist)）；另一种是 Twitter Diffy 风格的三方服务级比较，它用主实例与副实例的比较来测量噪声，并默认跳过 POST、PUT 和 DELETE（[B, Diffy README](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)）。Scientist 适合在单个 JVM 内替换模块；Diffy 适合整个服务的替换。本章讲的是*分阶段推进*：一个切片如何从影子流量走到独占所有流量，以及什么会让它退回去。

### 操作步骤：把一个切片从影子推进到独占

每个阶段都有入口标准、出口标准和回滚触发条件。时间是最低要求；切片停留在某个阶段，直到其出口标准成立（D，改编自上述 Scientist 和 Diffy 的实践）。

1. **影子（用户可见 0%）。** 把读流量镜像到新切片；用噪声消除比较响应。*出口：* 满足第 9 章的双跑决策规则（至少一个完整业务周期，凡是涉及财务的就是一个月末；候选者不匹配率在噪声基线加约 0.01 个百分点以内；财务、监管或身份字段零不匹配），并且每个分歧聚类都已由人裁定：新系统的 bug、属于契约的遗留 bug，或可接受的差异。
2. **在隔离副本上对写操作做双跑。** 把一个捕获窗口内的写流量回放到新切片的副本数据库上，比较结果状态（11.4 节）。*出口：* 回放窗口的状态对账干净，或每个差异都已裁定。
3. **金丝雀（1%）。** 把 1% 的真实流量路由到新切片，尽可能让遗留路径在写操作上仍是权威。*出口：* 连续几天，错误率、延迟百分位和业务指标都处于与对照组约定的范围之内。
4. **爬坡（5% → 25% → 50%）。** 分步增加，每一步至少保持一个高峰期。*出口：* 每一步的标准与金丝雀相同。
5. **多数（95–100%），遗留系统保持热备。** 新切片承载几乎所有流量；遗留路径仍保持部署、接收数据更新（11.5 节），并能在几分钟内把流量接回去。*出口：* 一个完整业务周期内没有触发回滚，外加切换签核（第 10 章）。
6. **遗留系统只读，然后下线。** 停止向遗留系统写入，在约定的期限内保留其可查询状态以供审计，然后移除它及其路由。

```mermaid
stateDiagram-v2
    state "影子" as Shadow
    state "写回放" as WriteReplay
    state "金丝雀" as Canary
    state "爬坡" as Ramp
    state "多数" as Majority
    state "遗留只读" as LegacyReadOnly
    state "已下线" as Decommissioned
    state "工厂" as Factory
    [*] --> Shadow
    Shadow --> WriteReplay: 分歧已裁定，周期完成
    WriteReplay --> Canary: 副本状态已对账
    Canary --> Ramp: 指标在范围内
    Ramp --> Majority: 每一步都撑过高峰
    Majority --> LegacyReadOnly: 完整周期，已签核
    LegacyReadOnly --> Decommissioned: 审计期结束
    Canary --> Shadow: 回滚触发
    Ramp --> Shadow: 回滚触发
    Majority --> Ramp: 回滚触发
    Shadow --> Factory: 分歧 = 新系统的 bug
    WriteReplay --> Factory: 状态不匹配 = 新系统的 bug
    Factory --> Shadow: 修复后的切片通过判定基准
    Decommissioned --> [*]
```

*图 11.2. 切片的切换状态。回滚把流量退回一个或多个阶段；它从不需要部署代码。在影子或回放阶段发现的 bug 作为新的工作单元退回工厂，失败用例被加入判定基准。*

关于噪声：只归一化那些你已经裁定为噪声的东西（第 9 章的等价契约），把归一化清单置于等级 3 评审之下（第 10 章），并在解读任何候选者分歧之前先测量噪声基线。一个会对数字做归一化的比较器，就会把 GitHub 的 `42.0` bug 藏起来。

### 失效模式：从没见过写操作的双跑

**症状。** 一个切片通过了四周的影子阶段，分歧率接近零，爬坡到 100%；两周后，财务报告说某个夜间结算总额与账本对不上。

**原因。** 影子只镜像了读操作，Diffy 默认如此，大多数影子方案出于安全考虑也是如此。缺陷在写路径上：遗留代码在同一个事务中先插入再更新，新代码则分成了两个事务。读路径比较根本看不到它。文献综述得出了同样的结论：写路径和线上数据是验证体系中的难点；截至 2026 年 12 月，没有找到把影子验证应用于 LLM 驱动迁移的公开量化案例（D，基于对本节 B 级来源的检索）。

**修复。** 加上第 2 阶段（针对隔离副本的写回放，带状态对账），并在遗留系统与新系统之间加入业务层面的对账（按天的总额、计数、余额），作为贯穿多数阶段的常设检查。在评审中把事务边界变更当作等级 3。GitHub 的回归类别中就包括"状态 / 所有权 / 生命周期行为的改变"，这正是这个 bug 的跨语言版本。

## 11.4 数据迁移切换与对账

在现代化中，数据库切换通常是最难回退的一步，也是 AI 专属证据最薄弱的一步。对账工具（Google 的 Data Validation Tool、Ora2Pg、AWS DMS 验证）以及在静默快照上做的三级对账步骤（计数、聚合、规范行哈希）在第 9 章。Ora2Pg 声明的前提——"检查期间两侧都没有数据变更"（[B, Ora2Pg slides](https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf)；未复核）——恰恰就是切换的难题：线上系统从来不会安静。下面的步骤在快照对账的基础上，加入了线上切换所需的额外环节。

### 操作步骤：在线上系统上对数据库切换做对账

1. **盘点并分类每一张表**：参考数据、事务数据、只追加的历史数据、派生数据。每一类有不同的对账规则。
2. **在任何比较之前，先固定每种列类型的规范形式**（第 9 章）。之后再改规则，就是一次判定基准变更。
3. **在静默快照上做一次完整对账**：计数、聚合和规范行哈希，同第 9 章。
4. **在线上窗口期改为持续对账。** 当变更数据捕获（CDC）让目标库保持同步时，按*水位线*比较：修改时间戳或日志序列号早于复制延迟的行参与比较；更新的行跳过，等下一轮。
5. **加入业务不变量。** 账户余额等于其所有过账之和；每个订单恰好有一个当前状态。在两侧都检查这些。当两侧以同样的方式出错时，它们能抓到行哈希漏掉的语义错误。
6. **以一次干净的对账作为切换闸门。** 最后一次完整对账和最后 N 次持续对账中，零未解释差异；每个已解释的差异都经数据负责人裁定并签字。
7. **保持反向复制随时可用**（11.5 节），直到多数阶段跑完一个完整业务周期。

> [LAB TODO: 在一个从 Oracle 迁移到 PostgreSQL 的公开示例 schema 上执行第 3–5 步，植入已知的转换缺陷（精度丢失、NULL 与空字符串、时区偏移），并记录每个缺陷是被哪项检查抓到的。]

## 11.5 回滚设计

回滚是切换的一项功能，要在第一次金丝雀之前设计并测试好。原则很简单（D）：**下线之前的每个阶段，都必须能通过路由或配置变更回退，不需要部署代码，也不丢数据。**

这需要四种机制。

1. **路由控制。** 由路由器、服务网格规则或特性开关按请求决定走哪条路径。回滚就是改一个权重。在每次阶段切换时都测试它，包括排空进行中工作所需的时间。
2. **以"扩展–收缩"（expand-and-contract）形式做 schema 变更。** 先添加新列或新表（扩展），让新旧两个版本都针对扩展后的 schema 运行，只有在下线之后才移除旧结构（收缩）。永远不要在需要这次变更的代码所在的同一个版本里，发布一个删除或转换数据的迁移。
3. **反向数据流。** 在新切片拥有写入权期间，通过反向复制或带对账的双写让遗留系统保持最新，这样回滚时不会让切换后写入的数据搁浅。这是成本最高的机制，也是最常被省掉的。省掉它，回滚就会变成一次数据修复事故。
4. **事先写好的回滚触发条件。** 写明指标、阈值，以及无需开会就能拍板的人。例如：新路径错误率连续 15 分钟高于对照组两倍；货币列上出现任何对账差异；新路径上出现任何安全问题。

在金丝雀阶段刻意演练回滚，每个切片至少一次。一条从未跑过的回滚路径只是一个假设。

### 失效模式：藏在可逆步骤里的不可逆步骤

**症状。** 一个处于 25% 爬坡的切片出现延迟回归。团队把路由切回遗留系统。遗留系统开始报错，因为随新切片一起发布的一个迁移重命名了一个遗留系统仍在读取的列。

**原因。** 切换计划把代码和 schema 当作一个单元。代码可逆，schema 变更不可逆。

**修复。** 在评审中强制执行扩展–收缩：任何破坏性 DDL（删除、重命名、类型收窄）都是等级 3，切换流水线在该切片下线之前一律拒绝它。再加一项检查：在每个阶段，*遗留*构建的集成测试都要能在当前 schema 上通过。

## 11.6 增量交付与发布后回归

### 公开案例实际报告了什么

两个最坦诚的公开移植都发布了回归、都披露了它们、也都修复了它们。这才是现实的基线。

**Bun（Zig→Rust，2026）。** 535,496 行 Zig 被移植为约 780,000 行 Rust，11 天合并，所有平台的 CI 中测试套件 100% 通过。作者报告**引入了 19 个已知回归，全部已修复**。大多数是"在两种语言中语法完全相同、语义却不同"的代码，比如 `debug_assert!` 内部的副作用在 release 构建中消失了；Rust 的边界检查还暴露了一个被移植过来的差一错误（[B, bun.com, 8 Jul 2026](https://bun.com/blog/bun-in-rust)）。Bun v1.4.0 还修复了 128 个可在 v1.3.14 中复现的 bug（B，同一来源）。Zig 的创建者公开批评这次移植未经评审（[C, The Register, Jul 2026](https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743)）；原文也没有给出任何关于人工评审深度的数据。利益冲突：Bun 归 Anthropic 所有，且使用了 Anthropic 的预发布模型。

**GitHub Copilot runtime（TypeScript→Rust，2026）。** 截至 2026 年 9 月 14 日，"几十个已知移植回归，全部已修复"；大多是正确性问题，部分是性能问题；**有些进入了稳定版本**；没有一个涉及 `unsafe`。作者把它们归为三个根因类别：行为契约不同（TypeScript `number` 被移植为 `f64`，导致 ID 被序列化为 `42.0`）；状态、所有权或生命周期行为改变；功能遗漏或迁移不完整。他预计"零星的边角回归"还会持续出现，并表示在开始之前应该把端到端测试再加强一些（[B, GitHub Blog, Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)）。利益冲突：GitHub 用自己的 agent 移植了自己的产品。

两个案例都没有报告、任何公开案例也都没有报告的，是发布后六到十二个月的缺陷、事故或可维护性数据。请按"零星回归"真实存在来做计划。

### 把回归类别变成检测器

这些回归类别足够具体，可以据此构建检查。对 Java 资产而言（D）：

| 类别（来自公开案例） | Java 资产中的对应 | 检测器 |
|---|---|---|
| 行为契约漂移（`number` → `f64`，ID 变成 `42.0`） | `BigDecimal` 的小数位和舍入；`long` 与 `int` 型 ID；日期/时区和精度；JSON 中 null、缺失与空值的区别 | 每个端点的序列化黄金文件；往返转换的属性测试；*不*对数字格式做归一化的比较器 |
| 状态、所有权和生命周期变化 | 事务边界；Hibernate 会话范围和延迟加载；缓存与失效；线程池和连接池大小 | 带状态对账的写回放（11.3 节）；把事务边界 diff 标记为等级 3；按生产并发度做压测 |
| 功能遗漏或不完整 | 很少使用的端点、批处理作业、管理路径、错误分支、测试中关闭的特性开关 | 在金丝雀之前，根据生产访问日志和调度器配置做清单盘点，并与新切片的路由和作业对账 |
| 语法相同、语义不同 | 带副作用的断言；`equals`/`hashCode` 变更；整数溢出；基于反射的框架在新版本下行为不同 | 针对断言中副作用的静态检测器；对遗留测试套件做变异测试；在 CI 中同时构建 debug 和 release 配置 |

### 工厂模式下的增量交付规则

- **交付切片，而不是整个移植。** GitHub 的 128 个 PR 和 135 个版本就是范本：每个切片都经由切换流水线进入生产，同时 main 继续前进。
- **为每个切片预留稳定期。** Bun 从合并到发布的间隔，以及 GitHub 的发布后回归，都说明一个切片合并了并不等于完成了。为回归修复预留工厂产能，切片在多数阶段跑满一个完整业务周期之前，不要算作已迁移。
- **把每个回归反馈进判定基准。** 每个漏网回归都变成一个同时针对遗留和新系统运行的新行为测试，并复盘判定基准为什么漏掉了它。Bun 的原则在此适用：修"生成代码的流程，而不是手工修代码"（[B](https://bun.com/blog/bun-in-rust)）。
- **按切片跟踪漏网。** 如果某类切片产生的发布后回归比同类多，就把它的变更上调一个评审等级（第 10 章），并在该类的下一个切片之前加强它的判定基准。

## 11.7 AI 翻译代码的许可证与来源

法律风险是任何测试都抓不到的切换风险。截至 2026 年 12 月，还没有关于 AI 翻译代码著作权地位的法院判决，争论仍在进行。

- **欧洲自由软件基金会（FSFE）** 认为，"完全由 LLM 生成的输出没有人类作者，因而不受著作权保护，默认将被视为属于公有领域"，同时又称这对人机混合的作品而言"过于简单化"（[B, 倡导性分析, FSFE, 25 Aug 2026](https://fsfe.org/news/2026/news-20260825-01.html)）。这是一个倡导组织的分析，不是法律意见，也不是法律。
- Python 包 **chardet** 在 2026 年 3 月用 LLM 重新实现，并把许可证从 LGPL 改为 MIT。原作者认为重新实现的版本仍是衍生作品。这是"许可证洗白"（license laundering）的头号测试案例，尚无裁决（[C, Phoronix](https://phoronix.com/news/chardet-llm-rewrite-relicense)）。
- **Asahi Linux** 在 2026 年 11 月从 MIT 改为 GPL，理由是 LLM 辅助的许可证洗白（[C, Slashdot, 9 Nov 2026](https://tech.slashdot.org/story/26/11/09/0440238/)）。
- Debian 和 Boost 在 2026 年 2 月就 AI 辅助的贡献和许可证污染在邮件列表上展开了讨论（[C, debian-vote](https://lists.debian.org/debian-vote/2026/02/msg00044.html)；[C, LWN](https://lwn.net/Articles/1064541/)；未完整阅读）。

对遗留系统现代化来说，影响有三个方面（D，推断；不构成法律意见——请咨询法务）。

1. **你自己的专有代码。** 对你拥有的代码做 AI 翻译，结果很可能仍是你代码的衍生作品。这对你没问题，但意味着译文继承了原代码中嵌入的所有第三方义务。
2. **资产中的第三方代码。** 内嵌的库、复制来的代码片段、GPL 或 LGPL 组件，不会因为被翻译就变成你的。翻译它们并不能干净地洗掉许可证。在工厂碰它们之前先识别出来，要么继续作为依赖保留，要么按有文档记录的流程，从规格出发做净室重新实现。
3. **产出的著作权强度。** 如果完全由 AI 生成的代码在某些司法辖区只有很弱的著作权甚至没有著作权，那么当你出售或授权迁移后的系统、或依赖著作权来保护它时，这一点就很重要。

### 操作步骤：从第一天起逐文件记录来源

1. **在切片之前扫描遗留资产**，找出第三方代码和许可证。默认把第三方路径标记为不参与翻译。
2. **为每个生成的文件记录：** 它是从哪些源文件和哪个提交翻译来的；工作单元 ID；模型及版本；harness 版本；日期；是由确定性配方还是 LLM 生成的；以及评审、编辑或签核它的人。
3. **以能挺过 squash 合并的方式记录人类作者身份**：使用提交尾注（commit trailer）或由工厂生成的旁路清单文件，而不是让 agent 写自由文本。
4. **在 CI 中对工厂产出运行许可证和相似度扫描**，任何与 copyleft 语料匹配的结果都作为等级 3 闸门处理。
5. **让清单文件与代码一起保存**，直到遗留系统下线之后。遗留仓库归档后，清单文件就是译文代码与其来源之间唯一的联系。

## 切换就绪检查清单

每个切片用一份。每一项都需要证据（链接、运行 ID 或签名），而不是一句"是"。

**判定基准**

- [ ] 行为测试套件在遗留系统和新切片上都 100% 通过，在 CI 中运行。
- [ ] 遗留核心包上的变异分数达到你设定的阈值（11.2 节）。
- [ ] 留出测试组在闸门时通过；agent 从未接触过它。
- [ ] 自闸门以来，没有任何判定基准制品在未经等级 3 签核的情况下被修改。

**双跑**

- [ ] 已测量噪声基线（主实例对副实例）。
- [ ] 影子阶段跑满一个完整业务周期；分歧率低于阈值。
- [ ] 每个分歧聚类都已由具名人员裁定。
- [ ] 针对隔离副本的写回放已对账，或该切片没有写操作。

**数据**

- [ ] 归一化规则已写好，并经数据负责人签字。
- [ ] 在静默快照上完成完整对账：零未解释差异。
- [ ] 最后 N 次持续水位线对账均干净。
- [ ] 业务不变量在两侧都成立。

**回滚**

- [ ] 在金丝雀阶段测试过路由回滚；已测量排空时间。
- [ ] schema 变更只做扩展；下线之前没有破坏性 DDL。
- [ ] 反向数据流让遗留系统保持最新。
- [ ] 回滚触发条件、阈值以及有权采取行动的人都已写下。

**回归检测器**

- [ ] 每个端点都有序列化黄金文件，且不对数字格式做归一化。
- [ ] 事务边界变更按等级 3 评审。
- [ ] 来自生产日志和调度器的功能清单已与新切片对账。
- [ ] debug 和 release 配置都已构建并测试。

**来源与许可证**

- [ ] 已识别切片中的第三方代码，并已排除或妥善处理。
- [ ] 每个生成文件的来源清单都完整。
- [ ] 许可证和相似度扫描干净。

**人员**

- [ ] 服务负责人和值班负责人已签署切换。
- [ ] 值班手册覆盖爬坡和多数阶段的两条路径。
- [ ] 工厂中已为该切片预留稳定期产能。

## 要点

- 在工厂模式下，写一个切片很快，把它切换上线很慢。把两者解耦：工厂的合并永远不是发布，处于切换中的切片数才是真正的上限。
- 安排工作顺序，让每一步只改变一个维度并保持可逆：构建与运行时、容器与 Kubernetes、框架、数据访问，最后才是跨语言重写——一次一个服务，且只在判定基准通过明确闸门的地方进行。
- 在生产中把遗留系统当作判定基准：Scientist 式的进程内双跑、带噪声消除的 Diffy 式影子流量，以及针对副本的写回放，因为只读的影子流量永远看不到写路径上的 bug。
- 先在静默快照上对账数据，再按水位线持续对账，除了行哈希还要检查业务不变量。
- 把回滚设计为路由控制加扩展–收缩 schema 加反向数据流，并在金丝雀阶段演练。
- 预期会有回归。Bun 报告了 19 个，GitHub 报告了"几十个"，有些进入了稳定版本；没有任何公开案例报告六到十二个月后的缺陷数据。为已报告的类别构建检测器：契约漂移、状态与生命周期变化、功能遗漏，以及看起来相同、语义不同的代码。
- AI 翻译代码的许可证问题悬而未决（FSFE 的观点、chardet 争议、Asahi Linux 改换许可证）。默认排除第三方代码，并从第一天起逐文件记录来源。

## 来源

- Martin Fowler, "StranglerFigApplication": https://martinfowler.com/bliki/StranglerFigApplication.html
- Jarred Sumner, "Rewriting Bun in Rust", bun.com, 8 Jul 2026: https://bun.com/blog/bun-in-rust
- InfoQ，关于 Bun 的 Rust 重写，Sep 2026: https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/
- The Register，Zig 创建者对 Bun 移植的批评，14 Jul 2026: https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743
- Stephen Toub, "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, Sep 2026: https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- OpenAI, "Rapidly scaling online storage to serve over 1 billion ChatGPT users" (part one), 11 Sep 2026: https://openai.com/index/scaling-storage-one-billion-users-part-one/
- Google, arXiv 2501.06972: https://arxiv.org/abs/2501.06972
- Brex，工程日志中关于用 agent 自动化完成迁移的文章，Jul 2026: https://www.brex.com/journal/agent-automations-for-big-migrations
- Cursor, Navan 案例: https://cursor.com/blog/navan
- AWS, Amazon Q Developer Java 升级里程碑: https://aws.amazon.com/blogs/devops/amazon-q-developer-just-reached-a-260-million-dollar-milestone/
- Engineering at Meta, "Translating Java to Kotlin at scale", 18 Dec 2024: https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- Vercel, "Vercel Ship 2026 recap", 15 Oct 2026: https://vercel.com/blog/vercel-ship-2026-recap
- RepoMod-Bench, arXiv 2602.22518: https://arxiv.org/abs/2602.22518
- 对 LLM C→Rust 翻译器的独立复测，arXiv 2611.23839: https://arxiv.org/abs/2611.23839
- GitHub Scientist README: https://github.com/github/scientist
- Twitter Diffy README（已归档）: https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md
- G. Darold, Ora2Pg migration validation slides: https://darold.net/confs/ora2pg-migration-validation-pgconfnyc.pdf
- FSFE, "Copyrightability of LLM-generated code", 25 Aug 2026: https://fsfe.org/news/2026/news-20260825-01.html
- Phoronix，chardet 的 LLM 重写与许可证变更: https://phoronix.com/news/chardet-llm-rewrite-relicense
- Slashdot，Asahi Linux 更换许可证，9 Nov 2026: https://tech.slashdot.org/story/26/11/09/0440238/
- Debian-vote 讨论，Feb 2026: https://lists.debian.org/debian-vote/2026/02/msg00044.html ; LWN: https://lwn.net/Articles/1064541/
- 文献综述：`research/literature-review/reports/AI software factories for legacy modernization.md`；笔记 `04_verification_and_build_infra.md`（A1）、`06_open_problems_and_future.md`（法律/许可证）；案例文件 `research/cases/2026-bun-zig-to-rust.md`、`2026-github-copilot-runtime-rust.md`、`2026-openai-habitat-rust.md`、`2026-shopify-factories-lutke.md`。
