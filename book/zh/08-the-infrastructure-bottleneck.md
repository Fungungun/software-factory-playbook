[English](../en/08-the-infrastructure-bottleneck.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 8 章 基础设施瓶颈

软件工厂（software factory）把钱变成代码的速度，比任何人类团队都快。但每个变更仍然要编译、测试、排队、合并，而这些步骤没有因为生成变便宜而跟着变便宜。每个变更都要经过同一张构建图、同一个测试选择服务、同一个合并队列（merge queue）、同一批共享缓存。2026 年，大规模运行 agent 的组织各自报告了同一件事：先扛不住的是这套机器，而不是 agent。CI 作业量六个月涨了 25 倍，测试套件一年翻了两番，三四个 agent 会话就能把一台笔记本跑满。本章把构建和 CI 容量当作工厂吞吐量的真正上限来讨论：负载会涨到多少，Java 生态里有哪些杠杆能把容量要回来，如何避免大量 agent 互相毁掉对方的构建，以及如何在开启前一百个 agent 之前（而不是之后）规划好控制平面（control plane）的容量。

## 读完本章，你将能够

- 估算工厂会产生的 CI 负载，并按当前量的 10–25 倍规划构建、测试和合并容量。
- 配置 Gradle 或 Maven 缓存，让各个 agent 的 worktree 真正共享结果；并判断何时该转向 Bazel 和远程执行（remote execution）。
- 为流水线的每个阶段在测试影响分析（test impact analysis）、预测性测试选择和全量运行之间做出选择。
- 解释为什么在工厂级吞吐量下合并队列会成为承重部件，并用算术说明。
- 隔离每个 agent 的环境（worktree、端口、数据库、容器），同时不让磁盘和内存占用随 agent 数量成倍增长。
- 设计一个带租约式垃圾回收的共享内容寻址存储，以及一个强制执行资源预算的构建代理（build broker）。

## 8.1 负载来得比任何人计划的都快

2026 年的一手证据相当一致。它们不是来自卖 CI 容量的厂商，而是来自描述自家系统的工程组织。

**Anthropic。** 2026 年 9 月，Anthropic 报告称"我们的 CI 作业量在 6 个月内增长了 25 倍"（"our CI job volume increased 25x over 6 months"）。其工程师"平均每季度交付的代码量是 2021–2025 年的 8 倍"，其中 80% 由 Claude 编写；测试数量增长了 10 倍，而公司只"象征性地增加了一些工程师"（[Anthropic, Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)；B）。最先坏掉的组件不是 runner 集群，而是测试影响分析服务：一个记录测试结果的监听器，加一个为每个 pull request 挑选测试的选择器，按单写者（single writer）进程构建。他们先后试了三个快速修复：核数翻倍、按包分片、每天重启服务。这三招分别撑了"70 天、29 天，然后不到一天"。修复的寿命越来越短，是因为负载在指数增长，而每次修复只换来一个常数倍。重新设计后，监听器 worker 变成无状态的：任何 worker 都可以"把[一条结果]追加到内存存储中的日志里"。Anthropic 的建议很直白："假设你的架构在两个季度内会承受 25 倍负载"，"在 v0 设计中按感知规模的 10–20 倍来考虑"，以及"从一开始就把状态放在进程之外"（"Keep state out of the process from the start"）（同一来源；B）。

**GitHub。** Octoverse 2026 报告称，到 2026 年 9 月，GitHub 上超过 40% 的 pull request 以 agent 写的初稿开始，而 3 月这个比例是 17%；仅 9 月就约有 1.1 亿个由 agent 发起的 PR。GitHub Actions"今年每秒运行 1,440 个作业"，是上一年总量的三倍多。合并的 PR"增长三倍多，达到 13 亿"（[Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/)；B）。统计窗口为 2025 年 10 月至 2026 年 9 月，涵盖公开和私有仓库。

**Linear。** 2026 年初以来，Linear 的测试套件几乎翻了两番。"现在我们大部分测试都是 agent 写的"，公司每周新增约 2,000 个测试（[Linear, Sep 2026](https://linear.app/now/ci-bottleneck-reworked)；B）。他们的改造是一份毫不光鲜的修复清单：把七个检查合并成两个作业，"每月节省约 87,000 runner 分钟，相当于我们 CI 总用量的 11.8%"；共享 Vitest 模块状态后，最慢的分片从约 300–379 秒降到约 195 秒，Linear 称之为"正确性风险最高的优化"。净效果：PR 等待时间从 6 分钟以上降到 5 分钟出头，每个测试的 runner 时间大约减半。花这么大力气，只是为了在测试套件翻两番的情况下让延迟持平。

**Shopify。** "CI 几乎一夜之间就得扩容一个数量级。合并队列成了承重部件。构建缓存成了一个产品"（"Merge queues became load-bearing. The build cache became a product"）（[Shopify Engineering, May 2026](https://shopify.engineering/under-the-river)；B）。在开发者机器这一侧，"只要三四个 [agent] 工作流就能把一台笔记本跑满"，所以 Shopify 构建了按会话分配的远程 Mac 和 Linux 环境（[Shopify Remote Dev, Oct 2026](https://shopify.engineering/remote-dev)；B）。

由此得出三条教训。

1. **负载在两个维度上同时增长。** 变更更多了，每个变更携带的测试也更多了，因为 agent 写测试和写代码一样顺手。Linear 每周 2,000 个测试是一种会复利累积的二阶成本：除非有机制做选择或裁剪，否则今天加的每个测试，未来每个 PR 都要为它买单。
2. **有状态的控制平面最先坏。** runner 花钱就能水平扩展。测试选择服务、不稳定测试数据库、合并队列状态和缓存元数据，通常都是为人类规模流量设计的单实例系统。Anthropic 那串越来越短的修复寿命，正是有状态组件承受指数负载的典型特征。
3. **厂商和博客的说法不是证据基础。** "原本按每小时 10 次构建设计的构建队列现在要面对 100 次"或"CI 成本一个季度内翻倍"这类说法流传很广（[Qovery](https://www.qovery.com/blog/ai-devops-2026-cicd-pipeline-bottleneck)；[CRECSO](https://www.crecso.com/journal/how-ai-coding-agents-change-cloud-server-requirements/)；D）。它们与一手数据一致，但没有增加任何信息。请使用上面的一手数字。

没有找到 Meta 或 Google 在 2025–2026 年关于 agent 驱动的 CI 增长的一手披露。截至 2026 年 12 月，上述四家组织就是全部公开记录。

> [AUTHOR NOTE: 匿名描述你在自己的大型 Java 现代化项目中引入 agent 后观察到的 CI 负载增长量级（例如"每日构建数在 M 个月内增长约 N 倍"），以及哪个组件最先出故障。]

### 失效模式：一次比一次撑得短的修复

**症状。** 某个 CI 控制平面服务（测试选择、结果采集、不稳定测试跟踪、合并队列协调器）性能下降。有人加了核数，或者每晚重启。它恢复了，然后又退化，而且更快。

**诊断。** 把事故间隔画出来。如果它在几何级缩短，就像 Anthropic 的 70 → 29 → <1 天那样，说明负载增长快于任何常数倍修复。纵向扩容和重启都只是常数倍。

**修复。** 按水平扩展重新设计：无状态 worker，状态放在外部存储里（只追加日志、数据库、带持久化的内存存储），采集做成幂等的，任何 worker 都能处理任何事件。要在负载到来之前做。Anthropic 的经验法则——v0 按感知规模的 10–20 倍设计——是本章里最便宜的保险。

## 8.2 容量规划手册：按 10–25 倍规划

"多准备点 CI"不算计划。下面的工作表把公开的倍数换算成容量目标。这些倍数来自 8.1 节的一手数据：Anthropic 六个月 25 倍的 CI 作业，Shopify 一个数量级，GitHub 全站 Actions 作业同比三倍多。各项阈值是我的建议（D），不是公开标准。

**操作步骤：10–25 倍容量规划工作表**

1. **用一个有代表性的星期测出今天的基线。** 记录每日 CI 作业数、每日 runner 小时数、P50 和 P95 排队等待、P50 和 P95 的 PR 到合并时间、主干绿灯率（主分支处于通过状态的时间占比）、构建缓存命中率，以及每个 PR 执行的测试数。
2. **估算工厂模式下的变更量。** 每日变更数 ≈（并发运行的 agent 数）×（每个 agent 每天落地的变更数）+ 人类变更数。每个 agent 每天的数字取自你的试点，不要取自厂商的演示文稿。
3. **乘上测试增长系数。** 假设每个 PR 的测试数随套件一起增长。如果允许 agent 添加测试，就按一年内套件翻一番或翻两番做预算（以 Linear 的翻两番为参照）。
4. **算出目标。** 目标 runner 小时数 ≈ 基线 runner 小时数 × 变更倍数 × 测试增长系数 ÷ 选择节省系数。选择节省系数是测试选择把每个 PR 工作量缩减的倍数：按 Meta 发表的结果（8.4 节），约 2 倍是站得住的规划数字，不要用厂商的最好情况。
5. **单独规划控制平面。** 对 CI 中的每个有状态服务（测试选择、结果采集、缓存元数据、合并队列、制品存储），按今天事件速率的 25 倍设计。这些服务不会随投入线性扩展，而 Anthropic 那里坏掉的正是它们。
6. **告警设在容量的一部分，而不是故障点。** 任何控制平面服务超过其实测容量的 40% 时就告警，这样重新设计时还来得及。
7. **每月重新测量。** 用实际数据重新计算倍数，而不是用计划里的数。

一个算例（示意，D）。某 Java 资产有 300 名人类工程师，每天落地约 600 个变更。工厂试点运行 200 个并发 agent，每个每天落地约 4 个已验证变更：agent 变更 800 个，总量升到每天约 1,400 个（2.3 倍）。如果第一年套件翻一番，而预测性选择把每个 PR 的工作量减半，runner 小时数落在今天的 2.3 倍左右。看起来还能应付。但测试选择服务和合并队列的事件速率由变更数和测试结果决定，与选择无关，它已经翻了一倍多。把 agent 数扩到 1,000，变更数升到每天约 4,600 个（7.7 倍）。再加上套件翻番，控制平面看到的大约是 15 倍。组织就是这样在没人规划的情况下进入 10–25 倍区间的。

### 决策规则：何时停止增加 agent

agent 数量应该跟着已验证吞吐量走，而不是反过来。下列任一条件持续整整一周时，就停止提高并发，先修基础设施（阈值为 D，我的建议）：

| 信号 | 阈值 | 解读 |
|---|---|---|
| P95 CI 排队等待 | > 工厂上线前的 2 倍 | runner 容量不足 |
| 主干绿灯率 | < 90% | 集成在失败；合并队列缺失或配置错误 |
| P95 从"agent 完成"到"已合并"的时间 | > 4 小时 | agent 在流水线上空转，token 花在了 rebase 上 |
| agent 构建的构建缓存命中率 | < 50% | 跨 worktree 的缓存失效了（8.3 节） |
| 控制平面事故 | 间隔逐月缩短 | Anthropic 模式；先重新设计再扩容 |

超过这些上限后再加 agent，不会产出更多合并的变更。只会产出更多等待、更多 rebase、更多冲突，以及更高的每个已验证变更的 token 消耗（tokens per verified change）。

> [LAB TODO: 在一个公开的多模块 Java 项目上，测量并发 agent 数按 1 → 4 → 16 → 64 增长时的 CI 作业数、runner 分钟数和排队等待，分别在有无共享构建缓存和测试选择的条件下进行。报告每增加一个 agent 的倍数。]

## 8.3 Java 构建加速：让每次构建更便宜

有效的杠杆并不新。它们的价值变大了，是因为构建次数变多了。对 Java 资产来说，可选方案排成一架梯子，从"把已有的东西配置好"一直到"换构建系统"。

### Gradle：构建缓存、配置缓存与可重定位性

Gradle 的构建缓存按任务输入的哈希复用任务输出。配置缓存在重复构建时跳过配置阶段，还能让同一个子项目里的任务并行运行。在 Gradle 自己的小型参考项目上（Gradle 8.13），`./gradlew clean build` 耗时 8 秒；开启并行执行或 `--build-cache` 后降到 5 秒；`--configuration-cache` 降到 4 秒（[Gradle performance guide, 9.9.0](https://docs.gradle.org/9.9.0/userguide/performance.html)；B）。这是个玩具数字，只能说明效果的方向。在几百个模块的资产上，光配置阶段就可能要几十秒，而 agent 每次内循环构建都要付这笔钱。

对 agent 来说关键的细节是**可重定位性（relocatability）**。每个 agent 在自己的 git worktree 里工作，所以每个 agent 的检出绝对路径都不一样。Gradle 的本地构建缓存默认放在 Gradle User Home 下，所以同一主机上同一用户的所有 worktree 本来就共享一个缓存目录（[Gradle build cache](https://docs.gradle.org/current/userguide/build_cache.html)；B）。但只有当任务的输入可重定位时，缓存条目才能从另一个路径复用。Gradle 文档写得很明确：以 ABSOLUTE 路径敏感度声明的输入"被视为不可重定位"，而且 ABSOLUTE"是未声明路径敏感度的属性的默认值"（[Gradle build cache concepts](https://docs.gradle.org/current/userguide/build_cache_concepts.html)；B）。Gradle 内置任务声明了可重定位的敏感度，自定义任务和很多内部插件没有。结果就是：缓存对在某个目录里构建过的那个人完美生效，对每个 agent worktree 都未命中。

**操作步骤：为 agent worktree 审计 Gradle 缓存的可重定位性**

1. 在两个不同路径的 worktree 中检出同一个提交。
2. 在 worktree A 中用 `--build-cache` 运行构建，填充缓存。
3. 在 worktree B 中用 `--build-cache` 运行同样的构建，并生成 build scan 或 `--info` 输出。
4. 列出所有实际执行了、而不是 `FROM-CACHE` 的任务。每一个都是可重定位性或非确定性缺陷。
5. 对每个自定义任务，给文件输入加上 `@PathSensitive(PathSensitivity.RELATIVE)` 注解（合适时用 `NAME_ONLY`/`NONE`），并从输出中去掉绝对路径、时间戳和主机名。
6. 重复以上步骤，直到第二个 worktree 的构建完全走缓存；然后把双 worktree 检查加进 CI，防止新任务造成回退。

**截至 2026 年 12 月，没有找到任何针对并发 agent worktree 间共享 Gradle 或 Maven 缓存的 Java 专项基准测试**，也不存在可与 8.7 节 Rust 工具相比的、感知 agent 的 JVM 构建代理。基础原语有文档可查（B，见上方 Gradle 文档）；工具和基准测试的缺失，是本书的文献综述在定向检索后确认的空白。

> [LAB TODO: 在一个公开的 Gradle 多项目构建上，测量可重定位性审计前后第二个 worktree 的缓存命中率，以及 16 个并发 agent 构建的挂钟时间差异。]

### Develocity：远程缓存、预测性测试选择、测试分发

Develocity（前身为 Gradle Enterprise）为 Gradle 和 Maven 提供共享远程构建缓存、预测性测试选择（Predictive Test Selection，PTS）和测试分发（Test Distribution）。它自己的数字是厂商报告的，应该如实标注。

- Gradle 发布的 Netflix 客户案例声称"借助 Build Cache、Predictive Test Selection 和 Test Distribution，每年节省超过 280,000 开发者小时"，总构建时间减少 50%，串行测试执行时间减少 60%。案例引用一位 Netflix 工程师的话说，PTS 加 Test Distribution"把我们的测试执行时间整整降低了一个数量级"，再加上 Build Cache，"把我们的平均构建时间从 10 分钟以上降到 1–2 分钟"（[Gradle customer story](https://gradle.com/customers/story/netflix)；D，厂商报告）。
- Gradle 曾宣传 PTS 能节省 35–70% 的测试时间，别处还说最多 90%。截至 2026 年 12 月，当前产品页已不再给出这些百分比，旧页面会被重定向（[Gradle PTS](https://gradle.com/develocity/product/predictive-test-selection/)；D，未经证实）。

文档比营销材料有用。PTS 有一个用于 PR 和合并前构建的"relevant tests"模式，还有一个"remaining tests"模式，用于"合并后或夜间构建，以确保完整覆盖"，从而做到"每个测试在每个变更集上最多运行一次"。PTS"是一个扩展，你的安装中可能没有启用"（[Develocity PTS manual, 2026.2](https://docs.gradle.com/develocity/2026.2/using-develocity/predictive-test-selection/)；B）。合并前跑选中的测试、合并后跑其余的——无论你用什么工具，都应照抄这个组合。

### Maven：构建缓存扩展

Maven 资产可以用 Apache Maven Build Cache Extension，它"需要 Apache Maven 3.9.0 或更高版本（包括 Maven 4）"，只重建模块图中被修改的部分。它的文档里有一句每个工厂团队都该读的警告：缓存结果"只是对另一次构建的近似，带有一定的容差（由实现、配置和环境决定）"（"is just an approximation of another build with some tolerance level"）（[Maven build cache extension: concepts](https://maven.apache.org/extensions/maven-build-cache-extension/concepts.html)；B）。正确性取决于输入是否声明完整。一个未声明的输入，比如生成源码目录或某个插件读取的环境变量，会造成过期的缓存命中；而在工厂里，过期命中就是一个假"绿灯"，agent 会很乐意把它报告为完成。Develocity 自家的商业 Maven 构建缓存文档现已标为"legacy"（[Develocity docs](https://docs.gradle.com/develocity/maven-build-cache)；B，未复核）。

### Bazel：封闭性与远程执行

Bazel 提供最强的保证：声明了输入的封闭（hermetic）动作、内容寻址的动作缓存和输出存储，以及 Remote Execution API——它让一个共享集群为所有客户端运行构建和测试动作。Java 支持来自 Bazel 的 Java 规则，第三方 Maven 依赖通常由 [rules_jvm_external](https://github.com/bazelbuild/rules_jvm_external) 管理（B，项目页面；我们的综述中未复核）。

唯一的非厂商数字来自 2024 年一项针对 383 个 Bazel 项目的研究：对长构建项目，CI 缓存带来的加速中位数为 4.22 倍（[arXiv 2405.00796](https://ar5iv.arxiv.org/html/2405.00796)；B，未复核）。厂商案例在非 Java 构建上报告了更大的收益，比如 Iterable 的 Scala P90 从 42 分钟降到 17 分钟（[EngFlow, Jul 2026](https://blog.engflow.com/2026/07/28/iterable-cuts-p90-build-time-from-42-minutes-to-17-minutes-with-engflow/)；D，厂商报告），Envoy Mobile 的构建加测试从约 2 小时降到约 20 分钟（[EngFlow case study](https://www.engflow.com/caseStudies/envoymobile)；D，厂商报告）。Snowflake 发现，远程执行的耗时可能主要花在远程缓存和本地机器之间搬运大型制品上（[Snowflake engineering](https://www.snowflake.com/en/engineering-blog/fast-reliable-builds-snowflake-bazel)；B，未复核）。这一点对 agent 很重要：一台主机上一百个 agent 下载同样几百兆的输出，可能在 CPU 跑满之前先把网络打满。

### 决策规则：先拉哪根 Java 构建杠杆

| 情况 | 第一步 | 原因 |
|---|---|---|
| Gradle 资产，有自定义任务，没有共享缓存 | 可重定位性审计 + 共享远程缓存 | 最便宜；把 worktree 未命中变成命中 |
| Gradle 或 Maven，测试时间 > CI 时间的 50% | PR 上做测试选择，合并后或夜间完整运行"remaining tests" | 有了 agent，测试增长快于代码 |
| Maven ≥ 3.9 资产，模块很多 | 构建缓存扩展 + 显式输入声明，用"从干净状态重建"的对比来验证 | 避免过期命中 |
| 服务很多，跨服务构建很重，团队已有能力运营平台 | Bazel + 远程缓存，然后上远程执行 | 封闭性和集群级共享 |
| 数百个服务，构建工具五花八门 | **不要**从 Bazel 迁移开始 | 迁移数百个服务的构建本身就是一个项目（D） |

最后一行值得强调。对一个 30 年的老资产，构建系统迁移会和现代化本身争抢同一批人。本书经核实的笔记得出的结论是：对大型 Maven 或 Gradle 资产，风险最低的第一步是共享远程缓存加 PR 构建上的测试选择，合并时或夜间跑完整套件（D，由 B 级来源推断）。

> [AUTHOR NOTE: 匿名描述你在自己的 Java 现代化项目中最先采用了哪些构建加速杠杆，哪些见效了，哪些失败了（例如过期缓存命中）。]

## 8.4 测试选择：少跑测试，但不漏掉失败

当测试套件翻两番、PR 数量涨十倍时，每个 PR 跑全部测试意味着 40 倍的成本增长。测试选择不再是可选项。

学术上的锚点是 Meta 的预测性测试选择（ICSE-SEIP 2019）。它已在生产中部署，"把测试代码变更的基础设施总成本降低了一半"，同时"保证超过 95% 的单个测试失败和超过 99.9% 的有缺陷变更仍会被报告"。它选出的测试"不到按构建依赖关系选出的测试的三分之一"（[arXiv 1810.05286](https://arxiv.org/abs/1810.05286)；B）。这句话里有两个数字值得分开看。99.9% 的缺陷变更捕获率意味着每一千个有缺陷的变更里有一个会漏过合并前选择。每天 5,000 个变更，就是每天漏过五个有缺陷的变更，每一个都要等后面的全量运行才被发现。选择把发现推迟了，并没有消除它。

由此得到一个三层模式：

1. **合并前（每个 PR）：** 只跑选中的测试，依据构建依赖图加预测。
2. **合并队列（每个批次）：** 针对合并后批次选出的测试，加一组固定的冒烟测试。
3. **合并后或夜间：** 跑所有剩余测试，确保每个测试在每个变更集上至少运行一次（Develocity 的"remaining tests"模式；见上文，B）。

对 agent 还有第四个考虑。C 编译器项目给 agent 提供了一个确定性的 `--fast` 模式，只跑 1% 或 10% 的测试样本，因为 agent 有"时间盲"（time blindness），否则每次编辑后都会跑全量套件（[Anthropic, Feb 2026](https://www.anthropic.com/engineering/building-c-compiler)；B）。样本对每个 agent 是确定的，所以每个 agent 看到的是一个稳定子集，不同 agent 覆盖不同子集。这就是内循环里的测试选择，而且做起来很便宜。

### 失效模式：漏网的失败冤枉了错的 agent

**症状。** 夜间全量运行失败。失败的测试当天没有被任何 PR 选中。有十二个 agent 在受影响的模块里落地了变更。

**诊断。** 选择按设计工作：它用一个很小的漏网率换取成本。问题在于归因。没有归因，要么有人手动二分，要么每个 agent 都被告知"去修构建"，然后撞在一起。

**修复。** 让夜间运行自动对当天合并的变更做二分，并把失败连同出问题的 diff 路由给所属的工作单元。把这次漏网记到选择器头上，让它的召回率随时间被测量，而不是被假设。如果每千个变更的漏网数超过你们约定的预算（我建议从已发表的 0.1% 缺陷变更水平起步；D），就放宽该模块的选择范围。

## 8.5 合并队列：为什么集成会成为承重部件

合并队列实现的是"不是火箭科学规则"（not rocket science rule）：先测试合并结果，再落地（[GitHub merge queue docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue)；[Bors](https://bors.tech/)；B）。在人类的吞吐量下，很多组织不用它也能过得去。在工厂的吞吐量下不行。

Uber 的 SubmitQueue 论文（EuroSys 2019）给出了基线和算术。在 SubmitQueue 上线前的一周里，Uber 的 iOS 主干"只有 52% 的时间是绿的"。还有："每天一千个变更，每个变更通过所有构建步骤需要 30 分钟，那么最后一个入队变更的周转时间将超过 20 天"（[Uber EuroSys 2019](https://lethain.com/static/blog/2019/eurosys19uber.pdf)；B）。这就是串行队列问题：1,000 × 30 分钟 = 500 小时。Uber 的答案是推测执行：并行构建队列中可能出现的结果，预测哪些变更会通过、哪些会冲突。在每小时 500 个变更、500 个 worker 的条件下，推测执行让 P50、P95 和 P99 周转时间都落在一个预先知道结果的理想判定者（oracle）的 1.2 倍以内（同一来源；B）。2025 年的后续工作加入了机器学习预测的构建时间、一个优先处理短构建的概率模型，以及一个推测阈值。在 Uber 的 Go、iOS 和 Android 单体仓库中，它把 CI 资源用量降低了约 53%，CPU 用量降低 44%，P95 等待时间降低 37%（[arXiv 2501.03440](https://arxiv.org/abs/2501.03440v1)；B）。

现在乘上工厂倍数。一个每天往一个仓库里落地 1,000 个 agent 变更的工厂，恰好就是 Uber 的那个思想实验。非推测式队列跟不上。只做批处理而不做推测的队列，每当一个批次失败就退化成二分查找；而当批次内容由互相看不到对方变更的 agent 编写时，批次失败得更频繁。

```mermaid
flowchart LR
    subgraph Agents["Agent worktree（各自单写者）"]
        A1[Agent 1 的变更]
        A2[Agent 2 的变更]
        A3[Agent N 的变更]
    end
    A1 & A2 & A3 --> PR["合并前 CI：<br/>选中的测试，<br/>带缓存的构建"]
    PR -->|通过 + 证据| Q["合并队列<br/>（推测式批次）"]
    PR -->|失败| Back[退回所属 agent]
    Q --> S1["推测构建：<br/>main + c1"]
    Q --> S2["main + c1 + c2"]
    Q --> S3["main + c1 + c2 + c3"]
    S1 & S2 & S3 --> Land{"最长的通过前缀<br/>落地"}
    Land -->|已落地| Main[(main：绿)]
    Land -->|失败的变更| Evict["逐出 + 二分，<br/>路由给所属者"]
    Main --> Night["合并后 / 夜间：<br/>剩余测试，<br/>自动二分漏网失败"]
    Night -->|漏网| Evict
```

*图 8-1. 各类测试在哪里运行，失败流向哪里。合并前选择让 PR 的 CI 保持便宜；推测式队列让 main 保持绿色；夜间全量运行捕获选择漏网的失败并把它们路由回所属者。*

**工厂合并队列的实用规则（D，综合自上述来源）：**

- **对队列分区**，按依赖图中相互独立的区域划分，使一个服务的失败不会卡住无关的服务。Shopify 按单体仓库区域对队列分区的做法由其厂商描述过，但在我们的核实中未能取回该客户页面（未经证实）。
- **热点文件串行化。** lockfile、依赖清单、共享的 schema 迁移和生成代码的注册表，同一时间只应由一个指定的工作单元修改。KB-0002 把这些列为经典的冲突点。
- **入队需要证据。** PR 要带上 CI 运行 ID、测试文件 diff（对实现类 agent 应为空）和覆盖率变化。第 6 章（*控制信号*）讲了原因。
- **每天测量主干绿灯率。** 如果连续一周低于 90%，就停止提高 agent 并发（8.2 节）。

## 8.6 每个 agent 的独立环境

agent 需要隔离的原因和人类一样，但需要得更多，因为它们在同一台机器上并行运行，而且察觉不到自己踩到了别人。Bun 的移植以 4 个分片、每片 16 个 agent 运行，在 agent 用 `git stash` 和 `git reset` 互相破坏之后，不得不限制 git 命令（[bun.com](https://bun.com/blog/bun-in-rust)；B）。C 编译器项目里有一个 agent 执行了 `pkill -9 bash`，把自己的循环杀掉了（[Anthropic](https://www.anthropic.com/engineering/building-c-compiler)；B）。

KB-0002 里的隔离清单经得起已核实证据的检验：

| 资源 | 每个 agent 独占 | 跨 agent 共享 |
|---|---|---|
| 源码检出 | 每个 agent 一个 git worktree | 对象存储（`.git`） |
| 构建输出目录 | 每个 worktree 一份（`build/`、`target/`） | 内容寻址缓存（本地和远程） |
| 依赖 | — | 只读的内容寻址存储（Gradle User Home 缓存、Maven 仓库代理） |
| 端口 | 从一个区间里按 agent 分配 | — |
| 数据库 | 每个 agent 一个（容器或 schema） | 只读的参考快照 |
| 临时目录 | 每个 agent 一个 | — |
| 容器 | 每个 agent 独占，并打上 agent ID 标签 | 镜像层 |
| 进程 | 会话结束时按 agent 标签清理孤儿进程 | — |

在 Java 里，每个 agent 一个数据库通常意味着每次测试运行启动一个容器（Testcontainers 是 JVM 上的常见选择），或者在共享实例上每个 agent 一个 schema。容器方案隔离更好，也更贵。schema 方案更便宜，但共享缓冲池和连接上限，一个 agent 失控的测试就能拖慢所有人。

有些工作负载根本不能在开发者机器上运行。Shopify 的 agent 跑在 Linux 上，无法构建 iOS 应用，所以他们搭了一批可通过 SSH 访问、带模拟器的远程 Mac，另外还有单独的 Linux 主机跑 Android 模拟器。"每个 River 会话都有自己的环境"（[Shopify Remote Dev](https://shopify.engineering/remote-dev)；B）。在遗留 Java 资产里，对应的是那些只能连授权数据库、大型机连接器或特定应用服务器才能运行的服务。从一开始就为它们规划好按会话分配的远程环境。

harness 的卫生和隔离同样重要。C 编译器项目使用简洁的控制台输出，并把 `ERROR` 和原因放在同一行，这样 agent grep 日志时不用读几千行就能找到原因（[Anthropic](https://www.anthropic.com/engineering/building-c-compiler)；B）。Gradle 和 Maven 默认很啰嗦。把它们包一层，让 agent 看到简短摘要和完整日志的路径。

> [AUTHOR NOTE: 匿名描述你在自己的大型 Java 资产中遇到的每 agent 隔离问题（端口冲突、共享测试数据库、孤儿 JVM），以及哪种修复奏效了。]
