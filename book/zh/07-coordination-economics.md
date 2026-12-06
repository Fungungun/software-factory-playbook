[English](../en/07-coordination-economics.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 7 章 协调经济学

工厂一旦运转起来，就受两份预算约束：token 和人的注意力。关于前者的公开数据，现在已经足够用来做推理。2026 年几次最大规模的运行公布了它们的 token 数，而且有同一种成本形态：agent 的大部分 token 花在*读*上（仓库、文档、测试输出、彼此的工作），写的部分相对很少。协调会把这种读放大。多 agent 系统的 token 消耗约为一次聊天的十五倍；一个处于 plan 模式的 agent 团队约为单个会话的七倍。关于第二份预算——人的注意力——的公开数据表明，它已经是更稀缺的那一个，而忽视它的工厂会在"什么都产不出"和"产出多到没人消化得了"之间来回振荡。本章展示 token 花到了哪里、公开运行案例每个会话和每行代码花了多少、哪些杠杆能改变账单，以及如何管控工厂的产出速率，让 token 变成已验证的变更而不是返工。章末给出我们建议你从第一天起就跟踪的那个指标：每个已验证变更的 token 消耗（tokens per verified change）。

## 学完本章你能做什么

- 读懂一座工厂的 token 账单，说清钱花到了哪里：重复读取、缓存、输出、协调、返工。
- 根据公开的参照数据估算一次迁移的 token 成本，并列出这个估算漏掉了什么。
- 应用有公开证据支持的成本杠杆：缓存、上下文卫生、抽样测试、模型路由，以及按可验证工作量确定 agent 数量。
- 在 agent 协调中，在共享状态和消息传递之间做选择。
- 识别治理振荡（governance oscillation，规则太多，然后产出太多），并运行规则预算和节奏闸门（pace gate）来避免它。
- 定义、埋点并报告每个已验证变更的 token 消耗。

## 7.1 token 花到了哪里

### 公开运行案例以输入为主

有三次大型运行公布的信息足以看清成本形态（表 7.1）。所有数字都是完成工作的组织自报的，按 API 标价计算。

**表 7.1 — 公开大型运行的 token 账单**

| 运行 | Token | 成本 | 产出 | 推导比率（D，本文计算） |
|---|---|---|---|---|
| Anthropic C 编译器，2026 年 2 月（[B](https://www.anthropic.com/engineering/building-c-compiler)） | 约 20 亿输入，1.4 亿输出 | 略低于 $20,000 | 约 10 万行 Rust；16 个 agent；约 2,000 个会话；2 周 | 输入:输出 ≈ 14:1；每会话 ≈ $10；每行 ≈ $0.20；每 agent 周 ≈ $625 |
| Bun Zig→Rust，2026 年 5–7 月（[B](https://bun.com/blog/bun-in-rust)） | 59 亿非缓存输入，720 亿缓存读取，6.9 亿输出 | 约 $165,000 | 535,496 行 Zig → 约 78 万行 Rust，用时 11 天 | 输入:输出 ≈ 113:1；输入中缓存占比 ≈ 92%；每源码行 ≈ $0.31 |
| GitHub Copilot 运行时 TS→Rust，2026 年 9 月（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)） | 总计约 1,363 亿；prompt 缓存命中率 96.22% | 约 $120,000 | 约 14.5 周产出 832,378 行生产 Rust | 每行 ≈ $0.14 |

一个更小、更早的参照点：Syzygy 用 2024 年末的模型把 Zopfli（约 3,000 行 C）移植成安全 Rust，花了约 $2,500，约合每行 $0.83（[B](https://arxiv.org/abs/2412.14234)）。

由此得出两点观察。

第一，**读占主导**。在 C 编译器项目中，约 2,000 个全新会话中的每一个，都要重新读足够多的仓库内容、笔记和测试输出才能动手；输出只占 token 总数的 7%。在 Bun 的运行中，输出不到 1%。一支 agent 队伍的工作，大部分是理解，而且每个会话都要重复一遍。

第二，**缓存让账单变得可以承受**。Bun 的 720 亿缓存读取和 GitHub 96% 的缓存命中率意味着，大部分重复读取是按供应商打折后的缓存输入价计费的（缓存读取通常比非缓存输入便宜；请查看你所用供应商的最新价目表）。一个破坏缓存前缀的 harness（编排框架），比如在上下文顶部放时间戳或随机排序，可以在工作量不变的情况下让账单成倍增加。

### 协调放大了读取

有几个来源量化了这个倍数：

- **Anthropic 研究系统。** 单 agent 的 token 用量约为聊天的 **4 倍**；多 agent 系统约为 **15 倍**。在 BrowseComp 上，单是 token 用量就解释了约 **80%** 的性能方差；token 用量、工具调用和模型选择三者合计解释了约 95%（[B](https://www.anthropic.com/engineering/multi-agent-research-system)，2025 年 6 月 13 日）。
- **Claude Code agent 团队。** "当队友在 plan 模式下运行时，agent 团队使用的 token 约为标准会话的 7 倍，因为每个队友都维护自己的上下文窗口，并作为独立的 Claude 实例运行"（"Agent teams use approximately 7x more tokens than standard sessions when teammates run in plan mode, because each teammate maintains its own context window and runs as a separate Claude instance"）（[B](https://code.claude.com/docs/en/costs)，截至 2026 年 12 月）。agent 团队默认是关闭的。
- **Cursor。** Cursor 报告其长时间运行的实验（一个浏览器、一次原地框架迁移、一个 Java 语言服务器、一个 Windows 7 模拟器和一个电子表格）总共消耗了"数万亿 token"（"trillions of tokens"），但没有按项目细分（[B](https://cursor.com/blog/scaling-agents)，2026 年 1 月 14 日）。

综合公开证据，协调 token 花在五个地方（D，我们的综合）：

1. **重复加载上下文。** 每个全新的执行者都要重新读仓库、规格和进度笔记。这是 14:1 和 113:1 这两个比率的主体。
2. **重跑测试并阅读其输出。** 冗长的测试日志进入上下文。C 编译器团队发现，agent 会花几个小时跑完整测试，并用输出污染上下文。
3. **解决合并冲突。** 在 C 编译器项目中很频繁；由 agent 解决，要付出 token 成本。
4. **规划与评判循环。** 规划者重新读取状态来下发单元；裁判重新读取证据。这是第 5 章《工厂架构》所推荐的层级结构的代价，通常值得。
5. **碰撞造成的无效工作。** 16 个 agent 扎在同一个内核 bug 上，或者 20 个 agent 等一把锁、有效吞吐只有两三个（[B](https://cursor.com/blog/scaling-agents)）。花在随后被覆盖或丢弃的工作上的 token。

再加上账单里看不到的第六类：**被驳回或被回滚的产出所造成的返工**。花在一个未通过验证的单元上、或者合并后又被撤销的单元上的 token，什么也没买到。7.5 节会表明，当治理失效时，这一类可能让其他几类相形见绌。

> [AUTHOR NOTE: 描述在你自己的大型 Java 现代化项目中 token 花到了哪里（读与写的占比、测试输出、构建日志、冲突解决），只给数量级，需匿名化]

> [LAB TODO: 在一个公开 Java 代码库上对一次工厂运行做埋点，把总 token 按角色（规划者、实现者、评审者、裁判）和类别（初始上下文加载、工具输出、测试日志、生成、重试、被丢弃的单元）拆分。]

## 7.2 一个会话、一行代码、一个开发者日要花多少

### 每会话和每行

由表 7.1，按 API 价格计算，公开大型运行每行迁移或生成代码的成本约为 **$0.14–0.31**，C 编译器项目约为**每会话 $10**（D，计算所得）。这些数字是有用的参照，也很容易被误用。每次运行都有一个强大的、事先就存在的判定基准（oracle）：编译器有 GCC 和现成的测试套件，Bun 有一个约含一百万条断言的与语言无关的测试套件，GitHub 有 174,675 行端到端测试。它们都不是测试薄弱的多服务遗留系统。

把这个数字天真地外推到一次 500 万行的移植，得到大约 **$70–160 万的 token 成本**（D）。这个数字不包括：

- 构建判定基准：特征测试套件、差分 harness、数据对账（第 9 章《验证与等价性》）；
- 构建和 CI 容量：Anthropic 的 CI 作业量在六个月内增长了 **25 倍**（[B](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)）（第 8 章《基础设施瓶颈》）；
- 人工评审：Bun 和 GitHub 的报告要么没有计算这部分成本，要么只算作主导工程师的时间（GitHub 的移植约为三个开发者周，外加一个支持团队）；
- 合并后的稳定化（Bun 的第一个 Rust 版本，在 11 天合并之后大约三个月才发布）；
- 规模惩罚：在 RepoMod-Bench 上，agent 成功率从 1 万行以下仓库的 91.3%，降到 5 万行以上仓库的 15.3%（[B](https://arxiv.org/abs/2602.22518)）。成功率越低，每个已验证代码行需要的尝试和返工就越多。

### 每开发者日

日常使用 agent 比工厂运行便宜得多。截至 2026 年 12 月，Claude Code 文档给出的企业平均值约为**每位开发者每个活跃日 $13**，**每位开发者每月 $150–250**，且"90% 的用户每个活跃日低于 $30"（"below $30 per active day for 90% of users"）（[B](https://code.claude.com/docs/en/costs)）。把它当作交互式使用的下限，而不是工厂的基准。

### 一个需要警惕的数字

Steve Yegge 说，他的工厂全速运转时"实际的 API 额度用量大概一年 150 万"（"actual API credit usage is like 1.5 million a year"）。在同一次访谈中，他提到 21 个 Claude Max 订阅、每月实际支出约 $5,000，以及一座"想让我每月花 12,000"（"wants me to spend 12,000 a month"）的工厂（引语见 [B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)，2026 年 11 月 24 日）。这 $150 万是包月订阅下按标价折算的用量，与现金数字自相矛盾，不应作为基准（作为成本数字为 D）。

### 每 agent 周与每工程师周的成本

按 C 编译器项目的数字，一个 agent 周的 token 成本约为 $625（D，计算所得：$20,000 ÷ 16 个 agent ÷ 2 周）。这远低于一个工程师周的全口径成本。但单看这个比较是有误导性的，因为这个 agent 周的产出仍需要作者坚持的那种验证；而 7.5 节的评审瓶颈数据表明，人的成本只是被推到了下游，并没有消失。

## 7.3 能改变账单的杠杆

有四个杠杆有公开证据支持。第五个来自基准测试审计，它告诉你脚手架是用来干什么的、不是用来干什么的。

### 杠杆 1：缓存命中率与上下文卫生

既然输入占主导，最便宜的 token 就是你不用以非缓存方式重新发送的那个。GitHub 96.22% 的缓存命中率是值得瞄准的公开标杆。C 编译器的 harness 展示了让上下文保持小而稳定的卫生习惯（[B](https://www.anthropic.com/engineering/building-c-compiler)）：

- 控制台输出保持简洁，完整日志写入文件而不是上下文；
- `ERROR` 和它的原因放在同一行，这样 `grep` 能找到；
- 用预先算好的汇总统计代替原始输出；
- 用 README 和进度文件代替长期记忆。

Claude Code 的成本文档在产品层面列出了同样的杠杆（截至 2026 年 12 月）：任务之间清空上下文；让模型与任务匹配；把冗长的操作委派给子 agent；把很少用到的指令从始终加载的项目文件移到按需加载的 skill 中；减少工具服务器的开销（[B](https://code.claude.com/docs/en/costs)）。

具体到 Java 构建（D）：Maven 和 Gradle 会产生非常长的日志。把它们包装一下，让 agent 看到一份简短的摘要（构建了哪些模块、跑了哪些测试、失败项及其文件和行号），完整日志则是一个需要时可以打开的文件路径。

### 杠杆 2：内循环中的抽样测试

C 编译器团队给每个 agent 提供了一个确定性的 `--fast` 选项，运行测试套件的 **1% 或 10%** 样本，以对抗 agent 的"时间盲"（"time blindness"）（[B](https://www.anthropic.com/engineering/building-c-compiler)）。完整套件在闸门处运行。抽样同时减少了墙钟时间和读测试输出所花的 token。让每个 agent 的样本是确定性的（以 agent 或单元 ID 为种子），这样不同 agent 覆盖不同的测试，失败也可以复现。第 8 章介绍测试影响分析，它是同一思路的严谨版本。

### 杠杆 3：模型路由

在判断力重要的地方用贵的模型，在量大的地方用便宜的模型：

- Anthropic 的研究系统用 Opus 4 作主 agent、Sonnet 4 作子 agent，比单 agent 的 Opus 4 高出 90.2%（[B](https://www.anthropic.com/engineering/multi-agent-research-system)）。
- Cursor 为规划者和执行者角色选择了不同的模型（[B](https://cursor.com/blog/scaling-agents)）。
- Claude Code 的文档建议 agent 团队的队友和小型、自包含的团队任务使用 Sonnet（[B](https://code.claude.com/docs/en/costs)，截至 2026 年 12 月）。

迁移工厂的一张路由表（D，我们的提议）：

| 角色 | 模型档次 | 原因 |
|---|---|---|
| 规划者、接口负责人、裁判 | 前沿 | 调用少，杠杆大；错误会传播到每个单元 |
| 处理 recipe 残余、等级 0–1 单元的实现者 | 中档 | 量大，强判定基准能抓住错误 |
| 处理等级 2 单元的实现者 | 前沿 | 契约、持久化、资金；返工代价高 |
| 评审者 | 两个不同的模型家族 | 对评判类工作，多样性胜过人头数（[B](https://arxiv.org/abs/2602.03794)） |
| 日志摘要、分诊 | 小型 | 机械性工作；输出由其他 agent 读取 |

每次有模型发布都要重新评估这张表；每个档次的价格和能力都变化很快（7.4 节）。

### 杠杆 4：按可验证的工作量确定队伍规模

协调的收益随*相互独立、可验证*的单元数量增长，而不是随 agent 数量增长（第 5 章）。超出这个数量的 agent 只会增加重复读取、碰撞和等待，而这些都要花 token。Yang 等人发现"2 个多样化的 agent 可以达到或超过 16 个同质 agent 的表现"（"2 diverse agents can match or exceed the performance of 16 homogeneous agents"）（[B](https://arxiv.org/abs/2602.03794)），这同样是一个成本发现：对重判断的角色，多样性是更便宜的杠杆。第 5 章的规则（就绪队列 ≥ 写者数的 2 倍；只有当已验证吞吐提高 ≥ 1.5 倍时才翻倍）既是吞吐控制，也是成本控制。

### 脚手架买到的是什么：成本，而非能力

一项对 SWE-bench Pro V2 的方差分解发现，任务解释了解决/失败方差的 32%，模型解释了 2.7%，而**脚手架只解释了 0.3%**；"脚手架改变的是成本"（"What the scaffold moves is the cost"），不同脚手架之间每个已解决任务的 token 消耗相差约 2 倍（[B](https://arxiv.org/abs/2610.24206)）。对工厂设计而言（D）：评判 harness 的改动，主要看它对每个已验证变更 token 消耗的影响，而不是看基准测试通过率上的细微差别。

## 7.4 价格趋势，以及如何在其下做预算

Epoch AI 发现，在六个基准测试上，达到固定性能水平的价格**每年下降 9 倍到 900 倍**，**中位数为每年 50 倍**；下降最快的都是最近的，这让它们能否持续更不确定（[B](https://epoch.ai/data-insights/llm-inference-price-trends)，2025 年 3 月 12 日）。在某个基准上，GPT-4 级别的性能每年便宜约 40 倍。

Yegge 从用户角度提出了相反的看法："推理成本并没有按它应有的方式下降"（"Inference costs are not dropping the way that they should"），token 将是未来 18 个月的约束（[引语 B，预测 D](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)）。两者可以同时为真。*固定*能力的价格下降很快，但工厂总是运行*最新*的能力，而且随着 harness 允许更长的运行，每个任务用的 token 也越来越多。

由此得出的预算规则（D）：

- **先按每个已验证变更的 token 消耗做预算，再换算成美元。** 每个单元的 token 消耗是你工厂的属性；每个 token 的价格是市场的属性。把两者分开，你才能看出成本变化是来自你的流程还是你的供应商。
- **每季度重新定价。** 在某个季度定下的路由表，两个季度后很可能就不对了。
- **不要为了等 token 降价而推迟项目。** 对现代化项目而言，token 很少是主要成本（7.2 节）；判定基准、CI 容量和评审才是。这些可不会每年便宜 50 倍。

## 7.5 协调设计：共享状态、消息与节奏

### 共享状态与消息传递

Anthropic 的研究系统列出了早期的几种多 agent 失效模式，它们其实都是伪装起来的协调成本：为简单查询派生 50 个子 agent、无休止的搜索、**过多的更新干扰其他 agent**，以及因任务说明含糊而造成的重复工作（[B](https://www.anthropic.com/engineering/multi-agent-research-system)）。agent 读到的每一条消息，都是一份 token 成本和一次分心。

真正扩展起来的公开工厂，用的是**共享的、有版本的状态**，而不是对话：

- C 编译器项目完全没有 agent 间消息。共享的 git 上游、锁文件和进度笔记是唯一的协调渠道（[B](https://www.anthropic.com/engineering/building-c-compiler)）。
- Cursor 的执行者"不与其他执行者协调"（"don't coordinate with other workers"）；规划者通过任务进行沟通（[B](https://cursor.com/blog/scaling-agents)）。
- Gas Town 用 Beads（一个有版本的问题跟踪器）作为工作台账和共享记忆（[B](https://yegge.ai/gastown)）。

Cognition 的反向原则"共享完整的 agent 轨迹，而不仅仅是单条消息"（"share full agent traces, not just individual messages"）（[B/D](https://cognition.ai/blog/dont-build-multi-agents)）并不矛盾。它论证的是：当一个 agent 必须基于另一个 agent 的决策行动时，有损的摘要很危险。解决办法（D）是把决策本身变成任何 agent 都能读取的持久制品（接口文档、映射文档、工作单元、证据包），而不是靠闲聊式的消息或完整的对话记录。

决策规则（D）：

| 协调需求 | 机制 |
|---|---|
| 谁在做什么 | 带租约认领的工作台账（第 5 章） |
| 关于某个接口或惯用法做了什么决定 | 由接口负责人维护的有版本文档 |
| 一个单元产出了什么，为什么算完成 | 证据包（第 6 章《控制信号》） |
| 紧急叫停或调整优先级 | 规划者修改单元状态；不向执行者广播 |
| agent 之间自由形式的闲聊 | 避免。如果确有必要，给它定预算（每个 agent 每天的消息数） |

### 治理振荡：围栏、洪水与回滚

工厂治理失效最清晰的公开案例，来自 Yegge 对他自己工厂的描述（[B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)，自报轶事）：

1. 事后复盘的裁定不断累积，变成"四到六百道围栏"（"four to 600 fences"），之后"没有任何动作是合法的了"（"no moves became legal"）。工厂停摆。
2. 一个模型提议削减到 14 道围栏，外加一次"信任重置"（"trust reset"）。随后工厂每天落地"230 到 300 个"（"230 to 300"）功能和修复。
3. 玩家认为大量新产出是"垃圾"（"garbage"）。这些产出不得不回滚，并加上了"硬性的人工叫停"（"hard human stops"）。
4. 他的结论是："编码已经不是瓶颈了。真正的瓶颈是决定什么是重要的。"（"Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important."）

从 token 的角度看，第二步和第三步才是昂贵的。花在产出那些被回滚功能上的每一个 token，买到的都是负价值：工作必须撤销，而撤销又要花更多的 token 和人的时间。**回滚就是返工，而返工是工厂账单中最大的隐藏项**（D）。

行业遥测数据展示了大规模的洪水一侧：截至 2026 年 4 月，Faros 客户的评审时间中位数上升了 **441.5%**（[B](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways)，厂商遥测）。第 10 章《人在回路中》会全面讨论评审过载（review overload）的证据。

截至 2026 年 12 月，我们没有找到任何经同行评审、从控制论角度处理工厂治理的研究。下图是我们对这个回路的模型（D），也标出了后面两节的两种控制手段——规则预算和节奏闸门——作用在哪里。

```mermaid
flowchart LR
    G["agent 生成<br/>单元"] --> Q["评审与验证<br/>队列"]
    Q --> M["已合并的变更"]
    M --> F["现场反馈：<br/>回滚、事故、<br/>用户拒绝"]
    F -- "事后复盘新增规则" --> RB["规则集"]
    RB -- "规则太多：<br/>没有合法动作" --> G
    PG["节奏闸门：<br/>上限 = 实测评审容量"] -- "限流" --> G
    Q -- "队列深度、等待时长" --> PG
    BUD["规则预算：<br/>最多 N 条、到期、负责人"] -- "修剪" --> RB
    F -- "返工率" --> PG
```

振荡的两种失效状态，对应着两条反馈边。规则太多会饿死生成（Yegge 的 400–600 道围栏）。规则太少又没有节奏闸门，会淹没队列和现场（每天 230–300 个，然后回滚）。稳定运行既需要一个修剪规则集的**规则预算**，也需要一个把生成速度与验证、消化能力的实测值挂钩的**节奏闸门**。

### 给规则定预算

本书背后的工作笔记提出，把工厂规则当作一种有预算的资源来对待。一个具体版本（D，阈值为提议）：

- **给生效的规则集设上限。** 从一个硬上限开始（例如整个工厂 25 条规则，每个角色 10 条）。Yegge 的工厂在 400–600 条时锁死，从 14 条重新开始；合适的数字离后者近得多。
- **每条规则都有负责人、来源和到期日。** 来源是催生它的事故或事后复盘。默认 90 天到期；续期需要证据，证明这条规则在这段时间内触发过、并阻止了一个真实的缺陷。
- **到上限时一进一出。** 在上限处新增一条规则，就要退役一条。
- **测量规则的成本。** 每次规则阻止或修改 agent 的动作都记录下来。一条阻止了很大比例尝试（例如超过 10%）的规则，要么是在拦截一个应该在上游修复的系统性问题，要么是一道已经变成了墙的围栏。
- **优先用结构性控制，而不是文字规则。** 一个写保护路径（第 6 章）是一项不会让 prompt 膨胀的控制；而系统 prompt 里一段要求 agent 不要改测试的话，是一条每次调用都要花 token、又不可靠的规则。

### 节奏闸门

第二种控制是**节奏闸门**：把 agent 的产出上限与实测的人工评审容量挂钩。Little 定律给出了算术：在制品数量等于吞吐乘以在系统中的时间，所以如果评审者每天能签批 R 个等级 2 单元，任何高于 R 的生成速率都会让队列无限增长，而队列的等待时长会变成过时的、相互冲突的、被回滚的工作（D）。第 10 章给出了流程（按等级测量评审容量，按约 0.8 倍容量放行，当队列超过约两天的容量时停止下发）。对账单而言，还有两点补充很重要。闸门要管*范围*，而不只是数量：迁移计划之外的功能或行为变更，在任何 agent 开工之前都要先由人做决定，因为 Yegge 的回滚源于功能的过度生产，而迁移工厂里的对应物就是没人要求的"改进"。另外，从只读的观察者 agent 开始，让它们跟踪、报告和提建议；它们花费很少，却能产出节奏闸门所需的容量测量数据（第 13 章《组织团队》）。

> [AUTHOR NOTE: 描述在你自己的大型 Java 现代化项目中，agent 产出是如何按评审容量控制节奏的，以及没有这样做时发生了什么，需匿名化]

## 7.6 指标：每个已验证变更的 token 消耗

### 为什么需要一个新指标

代码行数、PR 数量和"AI 编写代码的百分比"都在奖励产量，而 7.5 节表明，工厂恰恰败在产量上。本书背后的工作笔记曾追问，是否存在"每个已合并变更的 token 消耗"的公开基准。截至 2026 年 12 月，**没有找到**；最接近的公开数据点就是表 7.1 中的那些运行。我们提出一个更严格的版本，只计入通过了验证且存活下来的变更。

### 定义

一段时期内的**每个已验证变更的 token 消耗（TPVC）**为：

> TPVC = （该时期内所有 agent 消耗的全部 token）÷（该时期内的已验证变更数）

其中：

- **全部 token** 包括每个角色（规划者、实现者、评审者、裁判、摘要器）、每次尝试、每个被丢弃的单元和每次回滚，并拆分为非缓存输入、缓存输入和输出。
- 一个**已验证变更**是满足以下条件的工作单元：(a) 按完成证据契约（第 6 章）通过了其风险等级的每一道闸门；(b) 已合并；(c) 在一个存活窗口内（例如等级 0–1 为 14 天，等级 2 为 30 天）没有被撤销，也没有牵涉到回归。

报告时要附上三个配套指标，因为单看 TPVC 可以通过下发琐碎单元来操纵：

| 指标 | 公式 | 能抓住什么 |
|---|---|---|
| 每个已验证变更的成本 | TPVC × 混合单价，按等级 | 供应商价格变化；路由错误 |
| 每个已验证变更的人工分钟数 | （评审 + 处理标记 + 返工时间）÷ 已验证变更数 | 被推到下游、转嫁给人的成本 |
| 返工率 | 花在被驳回、被撤销或被丢弃单元上的 token ÷ 全部 token | 治理振荡；判定基准薄弱 |
| 缓存命中率 | 缓存输入 ÷ 全部输入 | harness 卫生的退化 |

按等级和单元规模档次归一化。一个移植持久化层的等级 2 单元，和一个等级 0 的 recipe 修补不可相提并论。

### 埋点流程

1. **给每次模型调用打标签**，标明单元 ID、角色、尝试次数和模型。大多数 agent harness 都会暴露每次调用的 token 用量；分别采集非缓存输入、缓存输入和输出。
2. **与单元结果关联**，数据来自裁判的日志：已验证、被驳回、已标记、已合并、已撤销（附日期）。
3. **在把变更计为已验证之前，先等存活窗口关闭。** 每周报告临时 TPVC，窗口关闭时报告最终 TPVC。
4. **归因回滚。** 当一个已合并的单元被撤销时，把它从已验证计数中移出，并把撤销本身的 token 加到该时期。
5. **每周按等级发布一张表**：已验证变更数、TPVC、每个已验证变更的成本、每个已验证变更的人工分钟数、返工率、缓存命中率。
6. **用它来做决策。** 模型路由的变更、harness 的变更和 agent 数量的变更，都应以 TPVC 和每个已验证变更的人工分钟数来评估，理想情况下在可比单元上做 A/B 拆分。METR 的经验表明，"用 AI 与不用 AI"的对照试验正变得不切实际（[B](https://metr.org/blog/2026-02-24-uplift-update/)）；剩下可做的，是在流水线内部比较 harness 的不同变体。

> [LAB TODO: 针对在一个公开 Java 代码库上的一次工厂运行，按等级报告至少两种模型路由配置下的 TPVC、每个已验证变更的人工分钟数和返工率。]

### 一个估算示例

用一个示例展示各部分如何组合。下面每个数字都是用于说明的假设（D），不是测量值：

| 项目 | 假设 | 结果 |
|---|---|---|
| 系统规模 | 300 万行 Java；60% 由 recipe 处理，40% 由 agent 处理 | 120 万行 agent 工作量 |
| 每行 agent token 成本 | 取表 7.1 的 $0.14–0.31，因判定基准更弱和规模惩罚 ×2 | 每行 $0.28–0.62 |
| agent token 成本 | 120 万 × $0.28–0.62 | ≈ $34–74 万 |
| 返工余量 | 25% 的 token 花在被驳回或被撤销的单元上 | ≈ +$8–19 万 |
| token 合计 | | ≈ $40–90 万 |
| 未包括 | 判定基准构建、CI 容量（第 8 章）、人工评审和标记处理、稳定化 | 通常比 token 合计更大 |

这个示例的教训在最后一行。对遗留系统现代化而言，token 账单很可能是几大成本中最小的一项，也是下降最快的一项。第 12 章《经济账》会建立完整的成本模型。

> [AUTHOR NOTE: 如果合适，把这个估算的数量级与你自己在大型 Java 现代化项目中 token 成本相对人力和基础设施成本的经验作比较，需匿名化且不给出确切数字]

## 7.7 失效模式与修复

| 失效模式 | 检测 | 修复 |
|---|---|---|
| 重复读取让账单爆炸 | 输入:输出比率上升；缓存命中率下降 | 稳定的上下文前缀；简洁的 harness 输出；日志写入文件；全新会话加书面笔记 |
| 测试输出淹没上下文 | token 拆分中工具输出占比很大 | 构建和测试输出做摘要；内循环中使用确定性的抽样测试 |
| 什么都用前沿模型 | 等级 0–1 单元上每个已验证变更的成本很高 | 按角色和等级的路由表；每季度重新定价 |
| agent 更多，已验证产出不变 | TPVC 随 agent 数上升；等待时间 > 20% | 按就绪队列确定队伍规模（第 5 章）；投入判定基准切分 |
| agent 闲聊 | 每个单元的消息数上升；重复工作 | 用台账、文档和证据包取代消息；给消息定预算 |
| 围栏过多：什么都动不了 | 单元被规则阻止；标记率飙升；吞吐接近零 | 带到期日的规则预算；修剪到一个小的核心集；用结构性控制取代文字规则 |
| 洪水：产出超过评审能力 | 评审队列 > 2 天容量；未经评审的合并增加；撤销增加 | 节奏闸门设在实测容量的约 80%；队列过深时停止下发 |
| 过度生产的工作被回滚 | 返工率高；撤销集中出现在一次吞吐高峰之后 | 对计划外功能设范围闸门；TPVC 中设存活窗口，让成本显现出来 |
| 用琐碎单元操纵成本指标 | TPVC 下降，而每个变更的人工分钟数上升 | 按等级和规模档次报告 TPVC，并附配套指标 |

## 实操手册：按预算运行工厂

1. **先埋点，再扩展。** 给每次模型调用打上单元、角色、尝试次数和模型标签；分别采集缓存输入、非缓存输入和输出。
2. **定一条上下文卫生标准。** 稳定的 prompt 前缀、构建输出摘要、日志写入文件、全新会话加进度笔记。目标是像 Bun 和 GitHub 那样，缓存命中率达到 90% 以上。
3. **写出路由表。** 规划、接口负责、评判和等级 2 实现用前沿模型；等级 0–1 实现用中档模型；评审用两个模型家族。
4. **在内循环中抽样测试。** 开发期间每个 agent 用确定性的 1–10% 样本；闸门处用完整判定基准。
5. **按可验证的工作量确定队伍规模。** 就绪队列 ≥ 写者数的 2 倍；有证据才翻倍（第 5 章）。
6. **通过状态来协调。** 工作台账、有版本的接口和映射文档、证据包。没有预算就不允许 agent 自由闲聊。
7. **从观察者开始。** 先部署只读的跟踪 agent，按等级测量评审容量。
8. **安装节奏闸门。** 对需要人工把关的等级，把下发量限制在实测评审容量的约 80%；队列超过两天时停止下发。
9. **给规则定预算。** 上限、负责人、来源、90 天到期、一进一出；记录每一次阻止。
10. **每周报告 TPVC**，按等级，并附成本、人工分钟数、返工率和缓存命中率。依据这些数字决定路由、harness 和队伍规模的变更。

## 要点

- agent 队伍把 token 花在**读**上：C 编译器项目的输入输出比约为 14:1，Bun 约为 113:1，大型移植中 92–96% 的输入来自缓存。缓存和上下文卫生是一阶成本杠杆。
- 协调会放大成本：多 agent 系统约为聊天的 **15 倍**，plan 模式下的 agent 团队约为标准会话的 **7 倍**。
- 公开大型运行的 token 成本约为**每行 $0.14–0.31**。这些运行都有强判定基准；token 账单不包括判定基准构建、CI、评审和稳定化，而这些通常花得更多。
- 固定能力的价格以**每年 50 倍**的中位数下降，但工厂运行的是前沿模型；按每个已验证变更的 token 消耗做预算，再单独换算成美元。
- 治理会在**规则太多**（400–600 道围栏，什么都动不了）和**产出太多**（每天 230–300 个变更，被当作垃圾回滚）之间振荡。与实测评审容量挂钩的规则预算和节奏闸门，就是控制手段。
- 跟踪**每个已验证变更的 token 消耗**（带存活窗口），同时跟踪每个已验证变更的人工分钟数和返工率。目前还没有公开基准；你自己的数据将是第一批你能信得过的数据。

## 参考来源

- Anthropic, "Building a C compiler with a team of parallel Claudes", 5 Feb 2026 — https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, "How we built our multi-agent research system", 13 Jun 2025 — https://www.anthropic.com/engineering/multi-agent-research-system
- Anthropic, article on scaling test impact analysis under agentic CI load, 2026 — https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Bun, "Rewriting Bun in Rust", 8 Jul 2026 — https://bun.com/blog/bun-in-rust
- Claude Code docs, costs — https://code.claude.com/docs/en/costs
- Cognition, "Don't Build Multi-Agents", 12 Jun 2025 — https://cognition.ai/blog/dont-build-multi-agents
- Cursor, "Scaling long-running autonomous coding", 14 Jan 2026 — https://cursor.com/blog/scaling-agents
- Epoch AI, "LLM inference price trends", 12 Mar 2025 — https://epoch.ai/data-insights/llm-inference-price-trends
- Faros AI, "AI Acceleration Whiplash" takeaways, 12 Apr 2026 — https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot", Sep 2026 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- METR, "We are Changing our Developer Productivity Experiment Design", 24 Feb 2026 — https://metr.org/blog/2026-02-24-uplift-update/
- RepoMod-Bench, arXiv 2602.22518 — https://arxiv.org/abs/2602.22518
- Scaffold variance decomposition on SWE-bench Pro V2, arXiv 2610.24206 — https://arxiv.org/abs/2610.24206
- Software Engineering Daily #1980, Steve Yegge transcript, 24 Nov 2026 — https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Syzygy, arXiv 2412.14234 — https://arxiv.org/abs/2412.14234
- Yang et al., agent scaling via diversity, arXiv 2602.03794 — https://arxiv.org/abs/2602.03794
- Yegge, Gas Town — https://yegge.ai/gastown
