[English](../en/05-factory-architecture.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 5 章 工厂架构

软件工厂（software factory）不等于"很多 agent"。它是一组角色、一种把工作切成单元的方法，以及一套规则：谁可以在什么时候、对照哪个判定、写什么。2025 和 2026 年，公开记录里出现了一批大规模运行：16 个 agent 构建的 C 编译器，几百个 agent 写出的浏览器，两个移植到 Rust 的生产运行时，还有一次横跨 180 个微服务的框架升级。它们的拓扑各不相同，但在几个结构性事实上意见一致。并行*读*和并行*验证*既便宜又安全。并行*写*很危险，除非每个写者独占自己的工作单元，且该单元有自己的通过/失败信号。扁平的对等协调在争用下会崩溃。带独立裁判的层级结构效果更好，而中央集成者会变成瓶颈。批量模式归确定性工具，agent 要在长尾上挣回它们消耗的 token。本章把这些事实变成一套可以为大型 Java 系统搭建的架构，并标出证据仍然薄弱的地方。

## 学完本章你能做什么

- 选择一种工厂拓扑（扁平、乐观并发、层级或无编排器），并用关于争用和错误传播的公开证据解释为什么。
- 定义一个 agent 能完成的工作单元（work unit）：一个写者、一个独立判定、有界的影响范围。
- 判断何时该增加 agent，何时增加 agent 反而会拖慢你。
- 把一次迁移拆成确定性的批量层（如 OpenRewrite 这样的 codemod）和处理长尾的 agent 层。
- 为 Java 现代化设计一条五角色流水线（分析者、接口负责人、实现者、等价性测试者、跨模型评审者），外面再包上规划者和裁判。
- 识别常见的架构失效模式，并应用已知的修复方法。

## 5.1 在每种拓扑下都成立的一条规则：写操作保持单线程

2026 年多 agent 编码文献中最有用的一句话，来自开发 Devin 的 Cognition。在公开反对多 agent 设计一年之后，它报告说多 agent 系统"在今天效果最好的情况是：写操作保持单线程，额外的 agent 贡献的是智力而不是动作"（"work best today when writes stay single-threaded and the additional agents contribute intelligence rather than actions"）（[B](https://cognition.ai/blog/multi-agents-working)，2026 年 4 月 22 日）。同一篇文章还说，并行写者集群里"大多数性感的想法""仍然没有得到有意义的采用"（"most of the sexy ideas"…"still don't see meaningful adoption"）。

这个推理可以追溯到 Cognition 2025 年 6 月的文章，其中提出了两条原则："共享上下文，共享完整的 agent 轨迹，而不仅仅是单条消息"（"Share context, and share full agent traces, not just individual messages"），以及"动作隐含着决策，相互冲突的决策带来糟糕的结果"（"Actions carry implicit decisions, and conflicting decisions carry bad results"）（[B/D](https://cognition.ai/blog/dont-build-multi-agents)，2025 年 6 月 12 日）。它举的例子很小，但让人过目不忘：让两个子 agent 分别构建一个 Flappy Bird 克隆的不同部分。一个做出了超级马里奥风格的背景，另一个做出的小鸟与之完全不搭，因为两者都看不到对方的决策。

遗留系统现代化面临同样的问题，只是规模大得多。每一次编辑都嵌着决策：抛哪种异常类型，怎样把 `java.util.Date` 映射到 `java.time`，某个 DAO 方法是否保留它的事务边界。同一个工作单元上的两个写者会做出不同的决策，而冲突不会以合并冲突的形式出现。它会在几周后以行为差异的形式冒出来。

因此，本章的立足规则是：

> **多读者，多验证者，每个工作单元只有一个写者。**

其余一切——层级、裁判、worktree、codemod——都是让这条规则在同时运行大量 agent 时依然成立的机制。

## 5.2 四种拓扑及其结局

有四种拓扑背后有公开的第一方证据。表 5.1 汇总了它们，下文逐一讨论。

**表 5.1 — 有公开证据的拓扑（截至 2026 年 12 月）**

| 拓扑 | 谁运行过 | 协调机制 | 结果 |
|---|---|---|---|
| 带锁的扁平对等 | Cursor，2026 年初 | 带锁的共享文件 | 20 个 agent → 有效吞吐只有 2–3 个 |
| 扁平对等，乐观并发 | Cursor，2026 年初 | 无锁；写入时检测冲突 | 更简单，但 agent 变得"规避风险" |
| 层级：规划者 → 子规划者 → 执行者 → 裁判 | Cursor，2026 年 1 月 | 规划者创建任务；执行者互不理会；每轮一个裁判 | 运行约一周；为一个浏览器写了 100 万行以上 |
| 无编排器，锁文件 + 共享上游 | Anthropic C 编译器，2026 年 2 月 | 任务锁 = `current_tasks/` 中的一个文件；git 同步 | 16 个 agent，约 10 万行，能构建 Linux 6.9 |
| 分片工作流，实现者/评审者分离 | Bun，2026 年 5 月 | 4 个分片 × 16 个 agent，每个分片一个 worktree | 约 53.5 万行 Zig，11 天移植到可合并 |

### 带锁的扁平对等：争用吃掉了并行度

Cursor 2026 年 1 月的文章，是对协调失效最清晰的公开测量（[B](https://cursor.com/blog/scaling-agents)，2026 年 1 月 14 日）。它的第一版设计让 agent 以对等方式，通过一个由锁保护的共享文件来协调。agent"会持锁太久，或者干脆忘了释放"（"would hold locks for too long, or forget to release them entirely"）。有的在持锁时失败，有的重复获取自己已经持有的锁，有的不拿锁就写文件。文章接着说："即使锁机制工作正常，它也成了瓶颈。二十个 agent 的有效吞吐会降到两三个，大部分时间都花在等待上。"（"Even when locking worked correctly, it became a bottleneck. Twenty agents would slow down to the effective throughput of two or three, with most time spent waiting."）

这相当于损失了名义产能的大约 85–90%，而且完全是协调造成的。下次有人提议"再多加几个 agent 就行"时，记住这个数字。

### 乐观并发：agent 不再冒险

Cursor 的第二版设计去掉了锁，改用乐观并发控制。它"更简单、更健壮"（"simpler and more robust"），但"没有层级时，agent 变得规避风险"（"with no hierarchy, agents became risk-averse"）。它们回避难的任务，只做小而安全的改动，工作反复折腾却没有进展（同一来源）。这里的教训很微妙。当每个 agent 都看得出任何大改动都可能冲突，而难题又没人负责时，局部理性的选择就是做点小事。必须有人*指派*难活。

### 带裁判的层级：真正扩展起来的配置

Cursor 的第三版设计被保留了下来：

- **规划者**"持续探索代码库并创建任务。它们可以为特定领域派生子规划者，让规划本身也并行且递归"（"continuously explore the codebase and create tasks. They can spawn sub-planners for specific areas, making planning itself parallel and recursive."）。
- **执行者**认领一个任务，"不与其他执行者协调"（"don't coordinate with other workers"），一直干到完成并推送。
- 每轮结束时，一个**裁判** agent 决定是否继续，并且"下一轮迭代会从头开始"（"the next iteration would start fresh."）。

还有两个细节对架构很重要。Cursor 曾构建一个负责质量控制和冲突解决的**集成者**角色，后来又把它去掉了，因为"它制造的瓶颈比它解决的还多"（"it created more bottlenecks than it solved."）。执行者自己解决冲突，几百个执行者推送"到同一个分支，冲突极少"（"to the same branch with minimal conflicts."）。另外，"我们仍然需要定期从头开始，来对抗漂移和隧道视野"（"we still need periodic fresh starts to combat drift and tunnel vision"）；agent"偶尔会运行得太久"（"occasionally run for far too long"）（[B](https://cursor.com/blog/scaling-agents)）。

Cursor 还为不同角色选用了不同模型。截至 2026 年 1 月，它发现 GPT-5.2"在长时间自主工作上好得多"（"much better at extended autonomous work"），Opus 4.5 倾向于"更早停下、走捷径"（"stop earlier and take shortcuts"），而 GPT-5.2 作为规划者也比 GPT-5.1-Codex 更好。把这些当作有时效的观察，而不是排名。持久的要点是：规划者、执行者和裁判是不同的工作，可能各自适合不同的模型（成本方面见第 7 章《协调经济学》）。

产出是将近一周写出一个浏览器的一百多万行代码，但产出量不等于质量：发布时这个浏览器的 CI 是失败的，而一次原地的 Solid→React 迁移"仍需仔细评审"（"still needs careful review"）（案例细节见第 2 章《领域现状》）。

### 完全没有编排器：锁文件加共享上游

Anthropic 的 C 编译器项目表明，当判定基准（oracle）足够强时，层级结构不是唯一选择（[B](https://www.anthropic.com/engineering/building-c-compiler)，2026 年 2 月 5 日）。16 个 agent（Claude Opus 4.6）在没有编排器、没有 agent 间消息的情况下运行：

- 每个 agent 跑一个 `while true` 循环，在自己的 **Docker 容器**里启动一个全新的 Claude Code 会话。
- 一个裸的上游 git 仓库挂载在 `/upstream`；每个 agent 把它克隆到 `/workspace`。
- 认领任务的方式是在 `current_tasks/` 里写一个**锁文件**。如果 git 同步撞车，第二个 agent 就换个任务。
- 推送后释放锁。合并冲突很频繁，而"Claude 一般都能解决"（"Claude generally resolved"）。
- README 和进度文件取代了会话之间的记忆。

这之所以行得通，是因为测试套件源源不断地提供*相互独立*的失败测试，每个都是天然的任务。一旦这一点不再成立，它就不灵了（见 5.4 节）。这次运行还在功能执行者之外设置了常驻的**清洁工角色**：去重、性能、代码生成质量、Rust 代码批评和文档。

### 分片，加实现者/评审者分离

Bun 的 Zig→Rust 移植运行了约 50 个 Claude Code"动态工作流"，组织成"4 个工作流分片，每个有自己的 worktree……每个运行 16 个 claude"（"4 workflow shards each with their own worktree… each running 16 claudes"）（[B](https://bun.com/blog/bun-in-rust)，2026 年 7 月 8 日）。每个实现者都配有"2 个或更多对抗性评审者"（"2 or more adversarial reviewers"），各自在独立的上下文窗口里："实现者不评审，评审者不实现。"（"The implementer doesn't review. The reviewer doesn't implement."）规划制品在批量生成之前就产出并经过评审：一份从 Zig 到 Rust 的 `PORTING.md` 惯用法映射，以及一份为每个结构体字段提出生命周期的 `LIFETIMES.tsv`，后者本身也经过对抗性评审。推广从三个文件开始，然后扩展到全部 1,448 个。在 agent 用 `git stash` 和 `git reset` 互相覆盖对方的工作之后，git 命令受到了限制。Bun 归 Anthropic 所有，这次运行用的是一个 Anthropic 预发布模型，所以读这些数字时要考虑到这层利益关系。

### 常驻的具名角色

Steve Yegge 的 Gas Town 于 2026 年 1 月 1 日开源，被描述为"有史以来第一座软件工厂，一座'黑灯工厂'"（"the first-ever software factory, a 'Dark Factory'"）（[B](https://yegge.ai/gastown)）。它贡献的是词汇而不是测量。执行者（"polecats"）各自拥有一个共享 monorepo 的克隆。"精炼厂"（"Refineries"）把合并串行化。大约"18 到 20 个"具名的监督席位，比如产品负责人、质量、安全，以及一个名为"Bat"的技术项目经理席位，负责跟踪工作，而"非常、非常少"（"very, very rarely"）亲自实现（[B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)，访谈文字稿，2026 年 11 月 24 日；自报）。这又是同样的分工：很多角色负责观察、规划和评判，很少角色负责写，写操作在一个地方串行化。

## 5.3 多 agent 系统研究补充了什么

从业者的报告与日益增多的研究文献相互印证。有四个结果对架构很重要。

**多 agent 消耗的 token 多得多，而这往往正是它奏效的原因。** Anthropic 测得单 agent 的 token 用量约为聊天的 **4 倍**，多 agent 系统约为 **15 倍**（[B](https://www.anthropic.com/engineering/multi-agent-research-system)，2025 年 6 月 13 日）。在它的 BrowseComp 评估中，单是 token 用量就解释了约 80% 的性能方差。一个 Opus 4 主 agent 配 Sonnet 4 子 agent 的组合，在一项内部研究评估中比单 agent 的 Opus 4 高出 90.2%。同一篇文章也提醒，编码不如研究适合这种方式：大多数编码工作真正可并行的子任务更少，而在 agent 必须共享上下文或实时协调的场景下，这种做法也不太合适。第 7 章会回到成本问题。

**很大一部分失败是验证失败。** MAST 是 UC Berkeley 提出的一个分类法，把多 agent 失败分为三大类共 14 种模式：系统设计、agent 间错位、任务验证（[B](https://arxiv.org/abs/2503.13657v3)）。它基于 150 条专家标注的轨迹构建（标注者间 κ = 0.88），并扩展到七个框架下的 1,600 多条轨迹。验证类包括"过早终止"（"premature termination"）、"无验证或验证不完整"（"no or incomplete verification"）和"验证错误"（"incorrect verification"）。在 ChatDev 上，更好的角色规格让任务成功率提高了 9.4%。加入一个高层任务目标验证步骤，则提高了 **15.6%**，是最大的单项收益。MetaGPT 的设计类和错位类失败比 ChatDev 少 60–68%，但验证类失败多了 1.56 倍。架构可以让失败在类别之间挪动，却不能让它消失。

**效果是正是负取决于任务。** Kim 等人在六个 agent 基准测试和五种架构上运行了 260 种配置，工具、prompt 和算力保持不变（[B](https://arxiv.org/abs/2512.08296)）。多 agent 相对单 agent 的表现，从可分解金融推理上的 **+80.8%**，到顺序规划上的 **−70.0%** 不等。一旦单 agent 基线已经很强，收益就递减；工具密集型任务要付出协调开销；而且**没有集中验证的架构，错误传播得更多**。Yang 等人发现，增加同质 agent 的收益递减得很厉害："2 个多样化的 agent 可以达到或超过 16 个同质 agent 的表现"（"2 diverse agents can match or exceed the performance of 16 homogeneous agents"）（[B](https://arxiv.org/abs/2602.03794)）。

**唯一一条编码专属的扩展曲线很温和。** Agensh 是一个没有中央编排器的自组织 harness（编排框架），它把 ProgramBench 上最难的五个任务的平均最终测试通过率，从 1 个 agent 时的 19.31% 提到 128 个 agent 时的 28.78%；在 pandoc 上，从 1 个 agent 的 33.89% 提到 1,024 个 agent 的 55.06%（[B](https://arxiv.org/abs/2609.26781)，预印本，仅摘要）。agent 数量增加 128 倍，换来大约 49% 的相对提升。它衡量的是固定墙钟预算下的质量，不是成本效率。没有任何公开研究报告过编码 agent 集群中每美元的已验证吞吐随 agent 数量的变化。

### 调和这些证据

乍一看证据互相矛盾。Cursor 去掉了中央集成者，Agensh 和 C 编译器项目根本没有编排器，可 Kim 等人却发现集中验证能限制错误传播。调和的办法（D，我们的综合）是区分两种集中化：

- **把认领和合并去中心化。** 执行者从队列中领任务，自己解决冲突。一个经手每次变更的中央集成者，会变成 Cursor 去掉的那种瓶颈。
- **把验证集中化。** 由一个独立的裁判（CI 加一个上下文全新的验证 agent）决定一个单元是否完成。MAST 的 +15.6% 和 Kim 等人关于错误传播的结果，支持的正是这个角色。

这样理解的话，C 编译器项目*确实*有集中验证：测试套件，后来还有 CI。它缺的是中央规划者，而它没有规划者也能过关，是因为测试套件白白生成了相互独立的任务。

## 5.4 工作单元设计：每个工作单元有自己的判定和唯一写者

### C 编译器的内核插曲

有记录的最有启发性的架构失效，发生在 C 编译器项目的中途（[B](https://www.anthropic.com/engineering/building-c-compiler)）。在有大量相互独立的失败测试时，16 个 agent 并行得很好。每个都去挑"下一个最明显的"失败测试。然后目标变成了一个整体性任务：编译 Linux 内核。现在只剩一个判定，于是"所有 agent 同时撞上同一个内核 bug，互相覆盖对方的修复，16 个 agent 没有带来任何加速"（"all agents hit the same kernel bug at once and overwrote each other's fixes, so 16 agents gave no speedup."）。

解决办法是人为制造相互独立的判定。团队用 **GCC 作为参照判定基准**。大部分内核文件用 GCC 编译，随机抽一部分用新编译器编译，这样每个 agent 看到的都是一个*不同*的失败文件。然后用增量调试（delta debugging）找出只有放在一起才会失败的文件对。

一般性原则（D，推断自此案例和下文来源）是：

> **并行工作的单位，由是否存在独立的通过/失败信号来定义，而不仅仅由模块边界定义。**

模块边界之所以重要，只是因为它能提供一个干净的、可单独测试的接口。在一个纠缠不清的遗留系统里，构建按切片划分的判定基准往往是关键路径上的投入，而不是附带任务。

### 把 GCC 技巧搬到 Java 系统上

遗留系统本身就是它自己的参照实现。同样的技巧适用（D）：

- **服务级。** 把一个随机子集的端点或请求类型路由到新实现，其余走遗留实现。每个 agent 负责自己那个子集上的失败。
- **模块级。** 在单体中，大部分模块用遗留制品构建，选定的一部分用迁移后的代码。这样，一个失败的集成测试就指向一小组只有一个负责人的模块。
- **批处理级。** 对批处理作业，在同一个输入分区上分别运行遗留作业和新作业，按分区 diff 输出。每个分区就是一个工作单元。
- **一起失败的成对单元。** 当两个工作单元只在组合时才失败，用增量调试把这一对隔离出来，交给*一个*写者。

差分 harness 本身见第 9 章《验证与等价性》。架构上的要点是：正是这些 harness 让并行成为可能。

### 关于任务分解的佐证

其他来源也指向同一方向：

- Microsoft 报告说，"按功能逐个迁移，比逐行翻译一个组件效果更好"（"migrating feature by feature works better than translating a component line by line"）（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)，2026 年 10 月 26 日）。
- DepWareTrans 按依赖感知的批次翻译了一个 5.1 万行的工业级 Java→Kotlin 系统，编译和测试成功率达到 100%，而文件级翻译分别只有 38% 和 9%（[B](https://arxiv.org/abs/2608.14128)，仅摘要）。
- CodePlan 把仓库级编辑当作在依赖图上做规划，配合变更可能影响分析。每次编辑都会在调用方、重写方和类型依赖方上产生新的"义务"（"obligations"），所以计划是一条移动的前沿，而不是一份固定清单。它让 6 个仓库（每个 2–97 个相互依赖的文件）中的 5 个通过了有效性检查，而上下文相同但没有规划的基线一个都没通过（[B](https://arxiv.org/abs/2309.12499)）。
- Airbnb 让约 3,500 个测试文件中的每一个都经过一个按文件运行的状态机，每一步都由 lint、类型检查和 Jest 验证，并把错误反馈进重试（[B](https://airbnb.tech/?p=366)，2025）。

综合这些，得到一种分工（D）：依赖图决定**顺序和影响范围**；agent 集群执行**当前前沿上相互独立的叶子节点**；判定基准决定**是否完成**。

目前还没有经同行评审的研究正面比较各种切片策略（按模块、接口优先、绞杀者模式（strangler fig）、逐测试）。把你的切片方案当作一个假设，并去测量它。

> [LAB TODO: 在一个公开的多模块 Java 项目上，比较三种切片方案在 4、8、16 个写者时每 agent 小时的已验证单元数——按 Maven/Gradle 模块切、按失败的特征测试切、按依赖排序的批次切。]

### 工作单元规格

一个工作单元应该是一个小文件，agent、验证者和人都能读懂。下面的模板是一个起点；附录 A 有完整版本。

```yaml
# work-unit.yaml — one per unit; owned by the planner, read-only to the implementer
id: WU-0412
title: "Migrate OrderRepository from JDBC templates to Spring Data JPA"
writer: implementer-07            # exactly one; enforced by the claim lock
write_scope:                      # paths the writer may change
  - services/orders/src/main/java/**/order/persistence/**
read_scope:                       # paths it may read but not change
  - services/orders/src/main/java/**
  - docs/interfaces/orders-v3.md
protected_paths:                  # never writable by this unit (Chapter 6)
  - services/orders/src/test/characterization/**
  - oracle/**
interfaces_frozen:                # owned by the interface owner; change = escalate
  - OrderRepository (docs/interfaces/orders-v3.md#repository)
verdict:                          # the independent pass/fail signal
  - "gradle :orders:test --tests '*Characterization*'"
  - "diff-harness run --slice orders.persistence --corpus replay-2026-11"
risk_tier: 2                      # selects the gate set in Chapter 6
depends_on: [WU-0398]             # from the dependency frontier
budget:
  max_attempts: 10
  max_tokens: 4_000_000
exit_options: [done_with_evidence, spec_conflict_flag_for_human, blocked]
```

有三个字段承担了大部分分量。`writer` 强制执行单写者规则。`verdict` 指定一个在单元开始*之前*就已存在的信号；如果没有这样的信号，这个单元就不该下发。`exit_options` 给 agent 一个正当的途径说"按规定的方式做不到"，第 6 章《控制信号》表明这能大幅减少作弊。

### 图：一个工作单元的一生

下面的状态机展示了谁把单元从一个状态推到另一个状态。只有裁判能把单元标记为完成。

```mermaid
stateDiagram-v2
    state "就绪" as Ready
    state "已认领" as Claimed
    state "已提交" as Submitted
    state "已标记" as Flagged
    state "被驳回" as Rejected
    state "已验证" as Verified
    state "已合并" as Merged
    [*] --> Ready: 规划者下发单元 - 判定已存在，依赖已合并
    Ready --> Claimed: 一个实现者取得租约
    Claimed --> Submitted: 实现者附上证据
    Claimed --> Flagged: 实现者报告规格冲突
    Claimed --> Ready: 租约过期 - 崩溃或超时
    Submitted --> Rejected: 裁判或评审者发现缺口
    Rejected --> Claimed: 重试 - 尝试预算未用完
    Rejected --> Flagged: 尝试预算耗尽
    Submitted --> Verified: CI + 留出测试 + 独立评审通过
    Flagged --> Ready: 人或接口负责人解决规格问题
    Verified --> Merged: 合并队列
    Merged --> [*]
```

### agent 数量的决策规则

证据支持以下规则。阈值是我们的提议（D），应在你自己的流水线中校准。

1. **数判定，不数模块。** 在一个阶段开始前，数一数有独立判定、且没有未合并依赖的单元。每个这样的单元最多一个写者，并让就绪队列保持在**写者数量的 2 倍**以上，免得写者被迫去做重叠的工作。如果队列跌到写者数的 1 倍以下，就别再加 agent，转而投入到切分判定基准上（GCC 技巧）。
2. **有证据才翻倍。** 新阶段从 4–8 个写者开始。只有当上一次翻倍让每小时已验证单元数至少提高 **1.5 倍**，*并且*写者花在等锁、等构建、等合并上的墙钟时间少于 **20%** 时，才再翻倍。Cursor 的 20→2–3 正是这条规则要防范的失效。
3. **一个判定，一个写者。** 当一个阶段只有一个整体性判定（一套非绿即红的端到端套件、一次内核构建）时，只跑一个写者，其他 agent 当读者用：分诊、二分定位、日志分析、提出假设。这就是 Cognition 说的"贡献智力而不是动作"。
4. **评判类工作重多样性，轻人头数。** 对评审和验证角色，来自不同模型家族或使用不同 prompt 的两个 agent，比同一个 agent 的许多副本更划算（Yang 等人）。

## 5.5 单写者执行者的隔离机制

单写者规则需要物理隔离才能守住。公开的运行案例和厂商指南趋同于以下做法（截至 2026 年 12 月）：

- **每个写者一个检出。** Claude Code 的文档建议在 git worktree 中运行并行会话，"这样并发编辑不会相撞。……每个 git worktree 都是一个独立的检出，在它自己的分支上"（"so concurrent edits don't collide. … Each git worktree is a separate checkout on its own branch"）（[B](https://code.claude.com/docs/en/common-workflows)）。C 编译器项目走得更远：独立的容器，独立的克隆，通过共享上游合并回去。Bun 给每个分片一个自己的 worktree。
- **每个写者一个沙箱。** 独立的端口、数据库、临时目录，可能的话还有独立容器。Shopify 发现"只要三四个 [agent] 工作流就足以把一台笔记本跑满"（"just three or four [agentic] workflows were enough to max out a laptop"），于是构建了按会话分配的远程环境（[B](https://shopify.engineering/remote-dev)）。第 8 章《基础设施瓶颈》介绍跨 worktree 共享构建缓存，这正是 JVM 构建最痛的地方。
- **受限的命令集。** 在 agent 用 `stash` 和 `reset` 互相覆盖之后，Bun 限制了 git 命令。在 C 编译器项目里，有个 agent 执行了 `pkill -9 bash`，把自己的循环给杀了。用策略而不是 prompt 来禁止破坏性命令（改写历史、强制推送、杀沙箱外的进程）。
- **热点文件串行化。** 锁文件（lockfile）、根构建文件、共享的数据库迁移目录和生成的 API 客户端会被许多单元触及。对它们的修改要经由单一负责人或合并队列中的一个步骤，而不是让每个写者都去改。
- **全新会话加书面状态。** C 编译器的 agent 每个任务开一个新会话，把状态保存在 README 和进度文件里。Cursor 的裁判每轮都从头开始。长期存活的上下文会漂移；书面状态能在重启后保留，也可以审计。
- **用租约，不用锁。** 认领如果不续约就应该过期。Cursor 的 agent 忘了释放锁，还会在持锁时失败。带心跳的租约会自动把崩溃 agent 的单元退回队列。

> [AUTHOR NOTE: 描述在你自己的大型 Java 现代化项目中，并行 agent 的隔离是怎样搭建的（检出、构建沙箱、共享缓存），以及最先坏掉的是什么，需匿名化]

## 5.6 批量交给确定性 codemod，长尾交给 agent

性价比最高的工厂，不会让 agent 去做规则能做的事。纵观公开案例，批量工作越来越多地由确定性手段完成：

- **Meta** 用一条围绕 IntelliJ J2K 转换器构建的基于规则的流水线，而不是 LLM，把"数千万行"Android Java 转成了 Kotlin（[B](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)，2024 年 12 月）。
- **Brex** 结合"确定性脚本（用于可预测的语法变更）与 LLM 推理"（"deterministic scripting (for predictable syntax changes) with LLM reasoning"），用一个工程师月把 180 个微服务从 Micronaut 3 升级到 4，相对真实的历史基线实现了**人均 32 倍**的提升（[B](https://www.brex.com/journal/agent-automations-for-big-migrations)，2026 年 7 月 22 日；案例见第 2 章）。
- **Stripe** 通过"蓝图"（"blueprints"）运行它的无人值守"Minions"。蓝图是"用代码定义的工作流"（"workflows defined in code"），"把工作流的确定性和 agent 的灵活性结合起来"（"combine the determinism of workflows with agents' flexibility"），只在需要灵活性的地方放置 agent 节点（[B](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)）。
- **Uber** 据报道在一次 JUnit 迁移中，生成式方法一次迁移多个测试文件失败后，退回到了 OpenRewrite，只用 AI 来调试（[C](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/)，未经证实的聚合来源）。

另一面是，光靠 recipe 很少能完成一次迁移。FreshBrew 是一个包含 228 个 Maven 仓库的基准测试，这些仓库在 JDK 8 上能构建、在 JDK 17 上失败。在它上面，基于规则的 OpenRewrite 基线端到端成功率只有 **7.0%**，而一个基于 Gemini 2.5 Flash 构建的 agent 达到 **52.3%**（[B](https://arxiv.org/abs/2510.04852)）。recipe 处理可预测的变换；剩下的编译错误、测试失败和库的怪癖才是它搞不定的。这些残余就是 agent 的活。

Airbnb 的 Enzyme→RTL 迁移展示了这些残余的形态：约 3,500 个文件，四小时批量运行完成 **75%**，经过四天调优达到 **97%**，最后 **3%** 用一周手工完成（[B](https://airbnb.tech/?p=366)）。按这条曲线做计划：一次快速的批量处理，一段调优期，一条手工长尾。

### 决策规则：recipe、agent 还是人

按每种变更模式应用（D，我们的提议）：

| 条件 | 路由 |
|---|---|
| 该模式在超过约 50 处重复出现，且可以表述为语法层面或类型导向的重写 | 编写或采用一个 recipe（Java 用 OpenRewrite）。先跑它。agent 只修它剩下的。 |
| 该模式重复出现，但每处都需要局部判断（命名、错误处理、事务范围） | 每处一个 agent，以一份经过评审的映射文档（Bun 的 `PORTING.md`）作为固定上下文 |
| 某处在尝试预算（如 10 次）用完后仍未通过验证 | 标记给人，附上 agent 的最后一次尝试和失败日志作为起点 |
| 某个设计决策影响到被多个单元使用的接口 | 由接口负责人一次性决定并写下来，然后各单元再继续 |

第一行的意义不只是成本。recipe 是确定性的、可审计的：同样的输入永远产生同样的输出，评审者可以读 recipe，而不用读一千个 diff。这把评审工作量从输出转移到了生成输出的过程上，也就是 Bun 作者所说的"修复生成代码的过程，而不是手工修代码"（"fixing the process that generates the code instead of hand-fixing the code"）（[B](https://bun.com/blog/bun-in-rust)）。

## 5.7 Java 现代化的参考架构

本书背后的工作笔记提出过一条用于 Java 系统现代化的五角色流水线：并行的**模块分析者**提取行为规格；单个**架构师** agent 固定接口；并行的**实现者**；一个独立的**等价性测试者**根据遗留行为构建测试；以及一个**跨模型评审者**。2026 年的证据支持这个形态，并在三个地方做了细化：

1. **按判定切片，而不只是按模块。** 分析者应同时产出规格和按切片划分的判定（特征测试、差分 harness 配置）。没有判定的模块还不能交给实现者。
2. **测试者的判定基准必须先在遗留上通过，并对实现者写保护。** 从*新*代码推导出的测试，编码的是新代码的 bug。这就是 GitHub 说的"保护判定基准不受 agent 影响"（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)），第 6 章会展开。
3. **用规划者和裁判包住流水线。** 规划者维护依赖前沿并下发单元；裁判掌管"完成"的定义。两者都不写生产代码。

```mermaid
flowchart LR
    subgraph Plan["规划（只读）"]
        P["规划者<br/>依赖前沿，<br/>下发工作单元"]
        A["模块分析者 ×N<br/>规格 + 按切片判定"]
        IO["接口负责人 ×1<br/>冻结契约"]
    end
    subgraph Build["编写（每单元一个写者）"]
        R["Codemod recipe<br/>批量模式"]
        W["实现者 ×N<br/>独立 worktree + 沙箱"]
    end
    subgraph Verify["验证（独立上下文）"]
        T["等价性测试者<br/>判定基准在遗留上通过，<br/>写保护"]
        X["跨模型评审者 ×2"]
        J["裁判 + CI<br/>'完成'的唯一权威"]
    end
    A --> IO --> P
    P -- "带判定的单元" --> R --> W
    T -- "受保护的判定基准" --> J
    W -- "diff + 证据" --> X --> J
    J -- "已验证" --> MQ["合并队列"]
    J -- "驳回 / 标记" --> P
```

顺着箭头读这张图。信息*流入*写者只有三条路：工作单元、冻结的接口和 recipe 的输出。写者的产出*流出*只经过评审者和裁判。判定基准到达裁判，不经过任何写者。没有任何写者有通向判定基准的边。

**角色章程（D，我们的提议）。** 每个角色都应有一段章程，说明它读什么、可以写什么、决定什么、何时上报：

| 角色 | 读 | 写 | 决定 | 何时上报 |
|---|---|---|---|---|
| 规划者 | 依赖图、单元状态、判定清单 | 工作单元 | 顺序、分批、写者数量 | 就绪队列 < 写者数；同一接口反复被标记 |
| 模块分析者 | 遗留代码、日志、schema、流量样本 | 规格、特征测试（经评审）、判定配置 | 遗留代码实际*做了*什么 | 行为看起来像 bug 而不是契约 |
| 接口负责人 | 规格、跨服务调用 | 接口文档、映射文档 | 契约和惯用法映射 | 变更影响到其他团队的消费方 |
| 实现者 | 自己的单元、冻结的接口、映射文档 | 仅限其写范围内的代码 | 局部实现 | 规格冲突；尝试预算用完 |
| 等价性测试者 | 遗留构建、规格 | 判定基准（受保护目录树） | 判定基准是否足够强（第 4 章《恢复意图》；第 9 章） | 判定基准在遗留上失败；变异分数过低 |
| 评审者 ×2 | diff、单元、证据——*不*看实现者的对话记录 | 评审结论 | 接受 / 驳回并说明理由 | 评审者之间意见不一 |
| 裁判 | 证据、CI 结果、留出测试结果、评审 | 单元状态 | 完成 / 未完成 | 证据缺失或自相矛盾 |
| 清洁工 | 已合并的代码 | 小型清理单元（经由规划者） | 去重、文档、性能 | — |

清洁工这一行沿用了 C 编译器项目的做法。在迁移中，许多写者并行工作时，重复的辅助函数和分歧的惯用法会迅速累积；设一个常驻角色，只提出清理*单元*，再让这些单元走同一条流水线，就能让这笔债始终可见。

> [AUTHOR NOTE: 把这个角色布局与你自己的大型 Java 现代化项目中使用的布局作比较——有哪些角色，哪些被合并了，哪些是新增的——需匿名化]

## 5.8 让编排保持轻薄：harness 的半衰期

围绕当下模型弱点搭建的架构，半衰期很短。Yegge 写道，"Gas Town 在 Opus 4.7 上散架了"（"Gas Town fell apart at the seams with Opus 4.7"），原因是一种"'再做两件事就好'的毛病"（"'just two more things' tic"），还补充说"它也有别的问题"（"it had other problems, too"）（[B](https://simonwillison.net/2026/Aug/4/)，2026 年 8 月 4 日）；而 Anthropic 为其 Claude 5 代模型删掉了 Claude Code 系统 prompt 的 80% 以上（[B](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)，2026 年 7 月 24 日）。第 14 章《当 harness 融入模型》讨论 harness 被模型吸收（harness absorption）的记录，以及如何对新模型做资格认定。架构上的结论（D）是：把工厂分成预期寿命不同的几层：

- **长寿层：** 判定基准、工作单元 schema、证据契约、隔离与构建基础设施、合并队列、角色章程。它们编码的是你系统的真相和你的风险策略。更好的模型不会让它们过时。
- **短寿层：** prompt、规划启发式、分解提示、重试策略、针对特定模型的变通办法。预计每一代模型都要重写它们，并保留一套有代表性的单元作为回归套件，这样在模型升级进入生产之前，你就能知道它有没有把工厂搞坏。

## 5.9 失效模式与修复

| 失效模式 | 如何发现 | 修复 | 证据 |
|---|---|---|---|
| 锁争用：agent 很多，吞吐很少 | agent 等锁或等合并的时间 > 约 20%；agent 增加而每小时已验证单元数持平 | 去掉共享文件锁；使用带就绪队列和租约认领的层级结构 | Cursor 20→2–3（[B](https://cursor.com/blog/scaling-agents)） |
| 规避风险：agent 只做简单的活 | 难的单元在队列里越积越久；大量小的、表面性的 diff | 规划者显式指派难的单元；跟踪单元的等待时长 | Cursor 乐观并发（[B](https://cursor.com/blog/scaling-agents)） |
| 扎堆在同一个 bug 上 | 很多 agent 报告同一个失败测试或同一个堆栈 | 切分判定（参照判定基准技巧）；对成对单元做增量调试；剩余部分只派一个写者 | C 编译器（[B](https://www.anthropic.com/engineering/building-c-compiler)） |
| 集成者瓶颈 | 某个角色的队列无限增长 | 去掉它；执行者自己解决冲突；只集中验证 | Cursor（[B](https://cursor.com/blog/scaling-agents)） |
| 相互冲突的隐式决策 | 切片之间行为漂移；惯用法不一致 | 批量工作之前，先有接口负责人 + 经评审的映射文档 | Cognition（[B/D](https://cognition.ai/blog/dont-build-multi-agents)）；Bun `PORTING.md`（[B](https://bun.com/blog/bun-in-rust)） |
| agent 互相覆盖 | 提交丢失；reflog 里出现 reset | 每个写者独立 worktree 或容器；限制 git 命令 | Bun（[B](https://bun.com/blog/bun-in-rust)） |
| 长会话漂移 | 每个单元的尝试次数上升；超出范围的编辑 | 每个单元一个全新会话；状态写入进度文件；由裁判触发重启 | Cursor；C 编译器（B） |
| agent 重做规则能做的事 | 几百个几乎一模一样的 agent diff | 先用 recipe，agent 处理残余 | Meta、Brex、Stripe（B）；Uber（C） |
| 模型升级后工厂坏掉 | 升级后样本单元回归套件失败 | 编排保持轻薄；prompt 版本化；先在样本单元上灰度新模型 | Gas Town（[B](https://simonwillison.net/2026/Aug/4/)） |

## 实操手册：搭建工厂架构

1. **盘点判定。** 对每个候选切片（服务、模块、批处理作业），记录今天是否已存在独立的通过/失败信号。没有的切片先交给分析者和等价性测试者；它们还不是实现者的活。
2. **写章程。** 每个角色一段话：读什么、写什么、决定什么、何时上报。把"实现者不评审，评审者不实现"写明白。
3. **固定接口和映射。** 接口负责人发布每个切片必须遵守的契约，以及一份针对反复出现的惯用法的映射文档（例如 EJB 到 Spring、JDBC 模板到 JPA、`Date` 到 `java.time`）。在批量工作开始前，由人评审这些文档。
4. **构建批量层。** 找出在超过约 50 处重复出现的模式。编写或采用 recipe，先跑它们。记录它们剩下了什么。
5. **下发工作单元。** 使用工作单元 schema。每个单元都写明一个写者、写范围、受保护路径、判定、风险等级、尝试预算，以及"标记给人"的出口。
6. **隔离写者。** 每个写者一个 worktree 或容器，沙箱化的端口和数据库，限制破坏性命令，租约式认领，热点文件串行化。
7. **小规模试点。** 用 2–4 个写者端到端跑 3 到 10 个单元，就像 Bun 先跑三个文件那样。修过程，不修产出。
8. **按决策规则扩展。** 就绪队列保持 ≥ 写者数的 2 倍。只有当已验证吞吐提高 ≥ 1.5 倍且等待时间保持 < 20% 时，才把写者翻倍。
9. **验证集中化，其余一切去中心化。** 裁判和 CI 是通往"完成"的唯一路径。认领和冲突解决留给执行者。
10. **安排清洁工。** 去重、文档和性能角色通过同一条流水线提出清理单元。
11. **保留一套模型升级回归集。** 一组固定的、有代表性的单元样本，在任何模型或 prompt 变更上线前重新跑一遍。

## 要点

- 架构上的不变量是**每个工作单元一个写者**；读和验证可以自由并行。
- 扁平的对等协调在争用下会失败（Cursor：**20 个 agent → 有效吞吐只有 2–3 个**）。由规划者、执行者和裁判构成、并定期从头开始的层级结构，才是真正扩展起来的配置。中央集成者会成为瓶颈；限制错误传播的是集中的*验证*。
- 工作单元由**独立判定**来定义，而不是由模块边界。当判定是整体性的，并行写者带不来任何加速；应当像 C 编译器团队用 GCC 那样，构建参照判定基准切片。
- 多 agent 系统的 token 消耗约为聊天的 **15 倍**。增加 agent 数量的回报取决于任务（从 **+80.8% 到 −70.0%**），对评判类角色而言，多样性胜过人头数。
- 把批量模式交给**确定性 recipe**，用 agent 处理长尾。按 75% → 97% → 100% 的曲线做计划，并预留手工长尾。
- 用心构建长寿层（判定基准、单元 schema、证据、隔离），让短寿层（prompt、启发式）保持轻薄，因为下一代模型到来时它们会被重写。

## 参考来源

- Anthropic, "Building a C compiler with a team of parallel Claudes", 5 Feb 2026 — https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, "How we built our multi-agent research system", 13 Jun 2025 — https://www.anthropic.com/engineering/multi-agent-research-system
- Anthropic, "The new rules of context engineering for Claude 5 generation models", 24 Jul 2026 — https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
- Airbnb, "Accelerating large-scale test migration with LLMs", 2025 — https://airbnb.tech/?p=366
- Brex, "Agent automations for big migrations", 22 Jul 2026 — https://www.brex.com/journal/agent-automations-for-big-migrations
- Bun, "Rewriting Bun in Rust", 8 Jul 2026 — https://bun.com/blog/bun-in-rust
- Cemri et al., "Why Do Multi-Agent LLM Systems Fail?" (MAST), arXiv 2503.13657v3 — https://arxiv.org/abs/2503.13657v3
- Claude Code docs, common workflows (worktrees) — https://code.claude.com/docs/en/common-workflows
- CodePlan, arXiv 2309.12499 — https://arxiv.org/abs/2309.12499
- Cognition, "Don't Build Multi-Agents", 12 Jun 2025 — https://cognition.ai/blog/dont-build-multi-agents
- Cognition, "Multi-Agents: What's Actually Working", 22 Apr 2026 — https://cognition.ai/blog/multi-agents-working
- Cursor, "Scaling long-running autonomous coding", 14 Jan 2026 — https://cursor.com/blog/scaling-agents
- DepWareTrans, arXiv 2608.14128 — https://arxiv.org/abs/2608.14128
- FreshBrew, arXiv 2510.04852 — https://arxiv.org/abs/2510.04852
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot", Sep 2026 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Kim et al., "Towards a Science of Scaling Agent Systems", arXiv 2512.08296 — https://arxiv.org/abs/2512.08296
- Meta Engineering, "Translating Java to Kotlin at scale", Dec 2024 — https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- Microsoft Command Line, "Cheap code, precious trust: Code modernization at scale", 26 Oct 2026 — https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- Agensh, arXiv 2609.26781 — https://arxiv.org/abs/2609.26781
- Shopify Engineering, remote development environments — https://shopify.engineering/remote-dev
- Simon Willison, quoting Steve Yegge, 4 Aug 2026 — https://simonwillison.net/2026/Aug/4/
- Software Engineering Daily #1980, Steve Yegge transcript, 24 Nov 2026 — https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Stripe, "Minions" Part 2 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- Yang et al., "Understanding Agent Scaling in LLM-Based Multi-Agent Systems via Diversity", arXiv 2602.03794 — https://arxiv.org/abs/2602.03794
- Yegge, Gas Town — https://yegge.ai/gastown
- zylos.ai, "LLM-powered code migration at scale" (secondary, unconfirmed) — https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/
