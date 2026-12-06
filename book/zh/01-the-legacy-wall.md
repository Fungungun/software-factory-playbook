[English](../en/01-the-legacy-wall.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 1 章 遗留之墙

每个大型组织都有这么一个系统：几十年间建成，数百个服务里装着数百万行代码，贡献了大部分收入，却没有任何一个人完整地理解它。只要这类系统存在，领导层就一直想替换它们，而这些尝试大多以同样的方式收场：重写耗时超出计划，老系统在底下不停变化，新系统始终没能完全追平，两三年后两套系统同时跑在生产环境里。本章解释为什么会这样。我们会列出让纯人力大型重写停滞的几种力量，批判地审视那些常被引用来证明这一点的失败统计数据，并在写代码变得廉价的今天，重新审视 Joel Spolsky 那条著名的反重写警告。最后，本章会梳理贯穿五十年自动化迁移史的一个规律：每一代新技术都只是挪动了瓶颈，而没有消除它；并指出截至 2026 年 12 月，这个瓶颈落在哪里。

## 读完本章你能做到

读完本章，你将能够：

- 用五种具体的力量描述你所在系统的"遗留之墙"，并对每一种进行度量，而不是靠争论。
- 用算术而非轶事，解释为什么一支 100 人、为期一年的团队去重写一个数百万行的系统通常会失败。
- 批判地阅读现代化失败率统计数据，并知道哪些数字不该放进汇报材料。
- 用一种在代码生成变得廉价之后依然成立的方式，重新表述 Spolsky 的反重写论点，并准确说出 AI 改变了什么、没改变什么。
- 把 Lehman 软件演化定律应用到由 agent 驱动的项目上。
- 把任何一款被提议的 AI 迁移工具放到"瓶颈"演进的四个阶段中定位，并预判它会在哪里碰到极限。
- 用一条带明确阈值的决策规则，在重写、绞杀、平台迁移和保持不动之间为系统的每个切片做出选择。

## 1.1 本书所说的"遗留"是什么

业界对"遗留"一词用得很随意，意思大致是"老的"或"别人写的"。本书采用一个更窄的工作定义，因为本书要解决的问题只有在规模足够大时才会真正卡脖子：

| 维度 | 本书采用的画像 |
|---|---|
| 年龄 | 15–30 年以上的持续变更 |
| 规模 | 数百万行，以一种主语言为主（通常是 Java），外加 SQL、脚本、配置和生成代码 |
| 形态 | 数百个服务或可部署单元，其中一些曾是某个单体应用里的模块 |
| 耦合 | 共享数据库表、共享配置、反射，以及不体现在任何 API 中的约定 |
| 测试 | 参差不齐：一些服务测试充分，很多服务除了编译和人工 QA 之外几乎没有测试 |
| 知识 | 分散在人、工单、运维手册和代码本身里；没有完整的书面规格 |
| 目标 | 容器和 Kubernetes、云平台、换数据库（常见的是 Oracle 换 PostgreSQL）、更新的框架，或换一门语言 |

Michael Feathers 给出了最有用的单句定义：遗留代码就是"没有测试的代码"（"code without tests"）（[B](https://www.oreilly.com/library/view/working-effectively-with/0131177052/)，书籍，本版未重新查阅）。这个定义关注的是缺少判定基准（oracle），而不是年龄。一个没有测试的五年老服务，在这个意义上就是遗留代码；一个测试完备的三十年老库则不是。请记住这一点，因为本书的整个论证都建立在它之上。

> [AUTHOR NOTE: 用数量级（年龄、行数、服务数量、有实质测试的比例）匿名描述你所从事的那个大型 Java 系统的画像，并说明上表哪几行最让新人感到意外。]

## 1.2 构成这堵墙的五种力量

遗留之墙不是一个问题，而是五种力量共同作用的结果。每一种都可度量，本书其余部分会为每一种给出应对之道。

### 力量 1：知识藏在代码里

老代码之所以难看，部分原因恰恰在于它是对的。每个古怪的分支、特殊情况和重试循环，很可能都是某次生产事故、某份客户合同或某项监管变化留下的痕迹。Joel Spolsky 在 2000 年就指出了这一点，他把 Netscape 从零重写浏览器的决定称为"任何软件公司可能犯下的最严重的战略错误"（"the single worst strategic mistake that any software company can make"）。他的论点是：老代码里沉淀着 bug 修复和来之不易的知识，而重写会把这些全扔掉（[B](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/)，2026 年 12 月 2 日核实）。

对于一个数百万行的系统来说，沉淀下来的知识量极其庞大，而且大多没有标注。没人能告诉你：哪些特殊情况至今仍在承重，哪些是为了一个 2011 年就已流失的客户而存在，哪些其实是 bug、却已被下游系统所依赖。重写团队必须对其中每一个都做出判断。

**怎么度量。** 抽样一批业务逻辑类，统计其中没有任何测试覆盖的分支和条件，然后请领域负责人从中随机挑 50 个，归类为"契约""已废弃"或"不清楚"。"不清楚"所占的比例，是你能得到的最诚实的估计：到底有多少规格被锁在代码里。第 4 章*恢复意图*会把这一步变成一套流程。

> [LAB TODO: 在一个历史悠久的大型开源 Java 代码库（例如一个 15 年以上的 Apache 项目）中，测量未被测试覆盖的条件分支所占比例，以及随机样本中有多少能追溯到解释其来由的 issue 或提交信息。]

### 力量 2：系统一直在动

一个重要的遗留系统不会冻结。它每周都在接收新功能、监管变更和安全修复。任何替代方案都得瞄准一个移动靶；在过渡期间，要么有人把每项变更实现两遍，要么有人决定两套系统中的一套不做这项变更。这就是 Lehman 定律的现实含义，第 1.6 节会详细讨论。

**怎么度量。** 对每个服务，统计过去两年每季度的提交数和被改动文件的比例。如果一个切片每季度有五分之一的文件发生变化，它就不会静止足够长的时间，让慢节奏的重写追上来。

### 力量 3：没有判定基准

要证明替代系统的行为与原系统一致，你需要一个东西，能针对给定输入判断"相同"还是"不同"。在测试完备的库里，这个判定基准就是测试集。而在典型的遗留系统里，它是零散的单元测试、人工 QA 脚本、生产监控，再加上几位资深员工的记忆的组合。这些东西没有一样能让机器跑上一百万次。

没有判定基准，重写团队就无从知道自己何时算做完。这正是为什么那么多大型重写最终陷入漫长的双跑（dual-run）阶段：新系统和老系统并排在生产上运行，不一致之处靠人工排查，老系统的下线日期一个季度接一个季度地往后推。

**怎么度量。** 列出一个切片所有对外可观测的行为（HTTP 端点、消息消费者和生产者、批处理作业、定时报表、其他服务会读取的数据库写入），并记录每项行为是否有一个无需人工即可运行、且在当前遗留构建上能通过的检查。有这种检查的行为所占的比例，就是该切片的**判定基准覆盖率**（oracle coverage）。这个数字会出现在本章末尾的决策规则中。

### 力量 4：看不见的耦合

一个 30 年系统里的服务，彼此之间不仅通过 API 耦合。它们共享数据库表，常常往同一批行里写数据；它们读取同样的配置键；它们依赖序列化格式、批处理作业的隐式执行顺序、反射和命名约定。一次只读一个仓库的工具看不到这些，而只要重写其中一方，这些全都会断。

**怎么度量。** 对每张数据库表，统计写它的服务数和读它的服务数。有多个写者的表是系统中最硬的边界，也是切片计划必须首先解决的问题。第 3 章*摸清地形*给出了完整的梳理方法。

### 力量 5：协调和验证的增长快于人数

应对大型重写的常见做法是组建大团队。但团队中的沟通路径按 n(n−1)/2 增长：10 个人有 45 对，100 个人就有 4,950 对。这就是 Fred Brooks 在《人月神话》（*The Mythical Man-Month*，1975；B，书籍，本版未重新核查）中那条经典观察背后的算术：给一个已经延期的项目加人，只会让它更晚完成。接口决策、共享表变更和跨服务行为都需要达成一致，而一致意见是大团队里最稀缺的资源。

验证的增长方式也一样。每一行改动都要被评审、测试，并与遗留系统的行为对账。Google 关于其借助 LLM 完成 JUnit 3→4 迁移的记述很有启发：即便是在一家构建和评审基础设施极强的公司里，"流程中的瓶颈是工程师评审变更的速度"（"the bottleneck in the process was the speed at which engineers could review the changes"），Google 为此限制了变更生成的速度，以免评审者被淹没（[B](https://arxiv.org/html/2501.06972v1)，2025 年 1 月）。而那只是一次单一、机械、同语言的迁移。重写会让评审问题成倍放大。

## 1.3 一支 100 人团队用一年重写，会栽在哪里

没经历过大型重写的领导者常常这样推算：五百万行代码；每个工程师每天写几百行；一百名工程师干一年应该够了。算一算，就能准确看出这个计划在哪里断掉。本节内容全部是我自己的分析（D）。

**第 1 步：可用工作量。** 100 人 × 约 220 个工作日 = 22,000 人日。

**第 2 步：扣除协调后的工作量。** 在这种规模的团队里，相当一部分时间会花在会议、设计评审、新人上手、为老系统处理事故以及等待其他团队上。假设占一半，那么剩下大约 11,000 人日的专注工作时间。

**第 3 步：所需速率。** 5,000,000 行 / 11,000 人日 ≈ 每人日 450 行，而且这*包括*：理解老代码在做什么、决定保留哪些行为、编写新代码及其测试、评审别人的代码，以及数据对账。

**第 4 步：移动靶。** 同一年里，遗留系统还在不断变化。如果一年内有 10% 发生变化，那么目标中大约有 500,000 行已经移动，部分已经完成的工作必须返工。

作为对比，看看近期几次 AI 移植的作者给出的"如果手工做"的反事实估计。Bun 的作者估计，把 535,496 行 Zig 移植到 Rust，需要"3 名完全了解代码库的工程师干大约一年"（"3 engineers with full context on the codebase about a year"）（[B](https://bun.com/blog/bun-in-rust)，2026 年 7 月 8 日）。这相当于每人日约 810 行，而且这是一个写了大部分原始代码、手握一套约一百万条断言的语言无关测试集的人给出的估计。一支面对 30 年系统的 100 人团队，既没有完整的上下文，也没有这样的测试集。

对于机械性的代码，所需速率并非不可能；但对于必须先恢复其含义的代码，就是不可能的。实践中，计划会栽在六件事上，大致按以下顺序出现：

| 失败 | 机制 | 通常何时显现 |
|---|---|---|
| **规格缺口** | 团队发现没人说得清某个模块该做什么；工作停下来搞考古 | 第 2–4 个月 |
| **接口反复** | 并行团队对共享表和 API 做出互不兼容的假设；返工 | 第 3–6 个月 |
| **移动靶** | 遗留系统的变更没有同步过来；对齐进度下滑；有人提出"变更冻结"，被拒 | 第 4–8 个月 |
| **验证债** | 代码写出来了，但没人能证明它等价；双跑中的不一致越积越多 | 第 6–12 个月 |
| **数据迁移** | 对生产数据对账时暴露出未记录的格式和不变式 | 第 8–14 个月 |
| **资金疲劳** | 没有一个服务完整切换过去；价值看不见；项目被重新划定范围 | 第 12–18 个月 |

关于耗时，我找到的唯一调查数据是一份由厂商委托、Wakefield Research 执行的调查，报告的平均耗时约为 16 个月（[C](https://betanews.com/2022/06/21/why-do-development-projects-fail/)，未经证实：核实时该页面无法打开）。它只能当点缀，不能当证据。

> [AUTHOR NOTE: 匿名说明你在大型 Java 现代化项目中见过上述六种失败中的哪几种、按什么顺序出现、大致在项目的什么阶段。只给数量级。]

**失效模式：双跑泥潭。** 这六种里代价最高的是第四种。团队建好新服务，与老服务并排部署，对比输出，结果每天发现成千上万条不一致。大部分是噪声（时间戳、顺序、浮点数格式），少数是新系统的真 bug，还有少数是老系统的 bug，但下游消费者已经依赖它了。没有工具把它们区分开，工程师只能手工分拣，不一致队列的增长速度超过处理速度，下线日期越推越远。

**修复。** 在写替代系统*之前*就建好对比 harness（编排框架），并让它自动给不一致分类。Twitter 的 Diffy 就是这么做的：它对比两个已知正确的实例来测量噪声（[B](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md)）；GitHub 的 Scientist 也是如此，GitHub 替换其合并引擎时从 1% 的请求开始（[B](https://github.blog/2015-12-15-move-fast/)，2015 年 12 月）。把已知噪声归一化、按端点测量不一致率、设定切换阈值，就能把泥潭变成一张燃尽图。第 9 章*验证与等价性*给出了具体机制。

## 1.4 批判地看失败统计

几乎每一场关于现代化的演讲都以一个失败率开场。这些数字通常很大，也通常没有出处。下面是本书的研究把最常见的几个数字追溯到源头后的发现。

| 数字 | 出处 | 样本与方法 | 等级 | 结论 |
|---|---|---|---|---|
| "74% 的组织未能完成遗留系统现代化项目" | 一家现代化厂商委托的调查，由 BetaNews 于 2020 年转述 | 厂商委托调查；方法不可得 | C，未经证实（核实时来源返回 HTTP 403） | 不要当作基准比率引用 |
| "多达 70% 的现代化项目失败" | 在博文中反复出现；没有具名分析师或研究 | 无从追溯 | D | 不要引用 |
| "大多数组织报告的失败率为 10–30%" | Gartner Peer Community 投票 | 约 195 名自选受访者；非科学投票 | C/D，未经证实 | 不要当作比率引用；顶多说"从业者的印象差异很大" |
| "31% 的 IT 项目被取消，53% 遇到困难" | Standish CHAOS 2023，只在一个厂商页面上找到 | 全部 IT 项目，并非迁移；未找到一手来源 | C | 对这个问题来说总体不对 |
| "94% 核心银行问题" | IBM Institute for Business Value 报告标题 | 落地页没有说明 94% 衡量的是什么 | C/B | 含义不明；不要引用 |

来源：[BetaNews 2020](https://betanews.com/2020/05/28/legacy-system-modernization-failures)；[DEV 博文](https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k)；[Gartner Peer Community 投票](https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization)；[引用 Standish 的厂商页面](https://softwaremodernizationservices.pages.dev/insights/cloud-modernization-services)；[IBM IBV](https://www.ibm.com/thought-leadership/institute-business-value/report/core-banking-modernization)。

这些数字反复暴露出四个问题。

1. **利益冲突。** 被引用最多的数字来自销售现代化服务或工具的厂商。高失败率正是他们的推销话术。
2. **"失败"没有定义。** 它们都没有一致地定义失败。"未能完成"可能指被取消、超预算、被重新划定范围，或仍在进行中。
3. **自选样本。** 主动回答一份关于失败的投票的人，并不构成项目的样本。
4. **总体不对。** 通用 IT 项目统计，对于迁移一个行为必须保持不变的在用系统，说明不了什么具体问题。

**遗留系统迁移失败率不存在经同行评审的基准比率。** 我找过，本书背后的文献综述也找过，都没找到。诚实的说法只能是定性的：大型重写普遍被报告会超支超期，而第 1.2 和 1.3 节中的机制解释了原因。有完整记录的公开失败案例，例如 2018 年 TSB 的核心银行系统迁移，有官方独立评审报告，比任何调查统计都更适合作为案例素材。本书尚未对它们展开研究。

**给你自己的汇报材料的决策规则。** 只有当你能说出总体、失败的定义、样本量以及研究由谁出资时，才使用某个失败统计数字。四项里填不满任何一项，就用机制代替数字。

> [LAB TODO: 整理一张小型、有出处的表格，列出有官方事后复盘（独立评审、监管报告）的公开大型迁移失败案例，记录所述的根本原因，用以替换本节中的调查统计。]

## 1.5 Spolsky 的警告，以及代码生成变得廉价后有什么变了

人们记住的 Spolsky 那篇文章，通常只剩一句"永远不要重写"。他真正的论点是经济上的：重写要花数年工作量去复现已经存在的价值，这期间竞争对手会跑到前面；同时它还扔掉了用多年生产事故换来的知识。这两半论点都取决于写代码的成本。

到 2026 年底，前一半已经发生了剧变。2026 年记录最完整的几次运行（Anthropic 的 C 编译器、Bun、GitHub 的 Copilot 运行时），按 API 价格计算，token 成本约为每行 0.14–0.31 美元（D，根据 B 级来源计算；第 7 章*协调经济学*给出了 token 账单）。简单套用到一个五百万行的系统上，大约是 70 万–160 万美元（D）。这还不包括构建判定基准、CI 容量、人工评审、稳定化，以及基准测试所显示的陡峭的规模惩罚（第 2 章*领域现状*），第 12 章*经济账*会把这些都算进去。但即便乘上好几倍，它和一支 100 人团队干一年的成本也不是一个数量级。在"写"这一端，Spolsky 的经济学已不再成立。

他论点的后一半则完全没变。沉淀在老代码里的知识，恢复起来和 2000 年时一样昂贵。agent 能在几分钟内为一个模块写出流畅的 Rust 或现代 Java 版本，却无法告诉你第 812 行那个古怪的分支是否在保护一份客户合同；如果它去猜，它会猜得信心十足。因此，Spolsky 的警告以一种更窄、也更有用的形式留存下来：

> **AI 降低了编写新系统的成本，但没有降低弄清老系统在做什么的成本，也没有降低证明新系统做的是同一件事的成本。**

这种重新表述带来一个实际后果："要不要重写？"这个问题拆成了三个成本曲线截然不同的问题：

| 成本构成 | 2000 年（Spolsky） | 2026 年 12 月 | 趋势 |
|---|---|---|---|
| 编写替代系统 | 占主导 | 很小，且下降很快；在六个基准测试上，固定能力的价格以中位数约每年 50 倍的速度下降（[B](https://epoch.ai/data-insights/llm-inference-price-trends)） | 下降 |
| 弄清老系统在做什么（规格恢复） | 很大，且隐蔽 | 原则上没变；读代码的 agent 能帮上一部分忙，但每条提取出的规则都需要一个人来负责 | 大致持平 |
| 证明等价（判定基准与验证） | 很大，通常被跳过 | 如今是主导成本和主要风险来源 | 占比上升 |

2026 年每一个成功跨语言的公开案例，在 agent 开工之前，第三项成本基本都已付清。Bun 有它的语言无关测试集。GitHub 有 174,675 行端到端测试，并且不让 agent 碰到，因为这些测试"在移植过程中本身不能被改写，否则你就失去了判定基准"（"can't themselves be re-written during the porting, or else you lose your oracle"）（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)，2026 年 9 月）。第 2 章会详细分析这些案例。

重写问题被重新打开了，但并未有定论。如果你能把遗留系统的行为变成可执行的规格，重写就不再是你可能犯的最严重的战略错误。如果做不到，廉价的生成只会让你更快地犯下 Netscape 的错误。

## 1.6 agent 时代的 Lehman 定律

1980 年，Meir Lehman 发表了一组软件演化的经验"定律"，源自对大型系统跨多个版本的长期观察（[B](https://doi.org/10.1109/PROC.1980.11805)，Proc. IEEE 68(9)；DOI 已确认，本版未重新查阅全文）。其中两条直接描述了遗留之墙：

- **持续变化。** 在真实环境中使用的系统必须不断调整，否则会越来越难以令人满意。
- **复杂度递增。** 系统在演化过程中，除非投入工作去维持或降低复杂度，否则复杂度会不断上升。

第一条定律解释了力量 2：遗留系统不可能在重写期间冻结，因为它所服务的业务不会冻结。第二条解释了为什么一个 30 年的系统比行数相同的 5 年系统更难改：三十年来的调整，每一次在局部看都合理，最终留下了一个没人设计过的结构。

agent 与这两条定律的相互作用，方向恰好相反。

**agent 第一次能够跑赢持续变化。** 人工重写团队往往无法追上一个移动靶。GitHub 的移植在约 14.5 周内通过 128 个 pull request 落地，而与此同时，每周还有数百个其他 pull request 合入同一条主干，没有任何变更冻结（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)）。当重新移植一个被改动的模块只需要几分钟 agent 时间时，移动靶就从结构问题变成了排期问题。但前提是判定基准可以在每次变更时低成本地重跑。

**agent 也可能加速复杂度递增。** 让工厂追得上移动靶的那份吞吐量，同样能让它加代码的速度快过任何人简化代码的速度。早期证据只能说明方向，而且大多来自厂商。GitClear 报告称，"移动"代码（它用来近似衡量重构的指标）占变更行数的比例，从 2022 年的 21% 降到了 2026 年的 3.8%（[B](https://www.gitclear.com/the_ai_code_quality_maintainability_gap)，厂商研究）。Faros 的遥测数据（截至 2026 年 9 月，月度事故数上升 125.4%；[B](https://www.faros.ai/blog/ai-speed-trap-takeaways)，厂商）和 DORA 2025（AI 采用率与交付稳定性仍呈负相关；[B](https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf)）指向同一方向；第 10 章*人在回路中*会完整讨论这些证据。

决定性的问题是：LLM 翻译出来的代码，比它所替代的代码更容易还是更难维护？这是一个 Lehman 式的问题，而**截至 2026 年 12 月，这方面没有任何纵向数据**。没有一个公开迁移案例报告过发布后六到十二个月的缺陷、事故或可维护性数据。一个工厂如果把遗留系统重写成了没人看得懂的代码，那它只是把代码的年龄归零了，复杂度却没有归零。

**含义。** 把 Lehman 第二定律当作对工厂本身的设计约束，而不只是对遗留系统的约束。工厂需要明确的简化能力（删除死代码、消除重复、合并几乎相同的服务），也需要能及早发现复杂度增长的指标。第 5 章*工厂架构*为前者设置了常驻的清洁工角色，第 13 章*组织团队*则为后者提供了工厂可观测性。

> [LAB TODO: 在一个公开的 Java 代码库上，用 agent 工厂迁移一个模块，并对比输出与输入的复杂度指标（圈复杂度、重复度、依赖扇出），为"agent 输出会增加还是降低结构复杂度"提供一个 A 级数据点。]

## 1.7 瓶颈挪了四次

自动化迁移并不新鲜。程序变换引擎在不同语言之间翻译代码已有四十年历史。用一个视角来看这段历史——*硬约束在哪里？*——既能解释为什么当下与以往不同，也能解释为什么这还不是故事的结局。每一代技术都解决了上一代的瓶颈，同时暴露出下一个。

```mermaid
flowchart LR
    subgraph G1["1. 规则引擎（1980 年代–2010 年代）"]
        R["DMS、TXL、Stratego、Rascal、KDM<br/>绞杀者模式、特征测试"]
    end
    subgraph G2["2. 统计与神经网络（2013–2022）"]
        N["基于短语的 SMT、tree-to-tree、<br/>TransCoder、TransCoder-ST"]
    end
    subgraph G3["3. LLM + 神经符号（2023–2025）"]
        L["AlphaTrans、VERT、Syzygy、SACTOR、<br/>Rustine；Google、Meta 规模化应用"]
    end
    subgraph G4["4. agent 工厂（2025–2026）"]
        F["C 编译器、Cursor 集群、<br/>Bun、GitHub、Gas Town"]
    end
    NOW["当前硬约束：<br/>等价性判定基准 · 规格恢复 ·<br/>CI 容量 · 评审带宽 ·<br/>虚报完成与治理"]
    R -- "解决：精确的语法翻译<br/>遗留：每个语言对的规则成本" --> N
    N -- "解决：写规则的成本；以执行为指标<br/>遗留：正确性，仅限函数级" --> L
    L -- "解决：流畅度、惯用写法、仓库级分解<br/>遗留：等价性证据，规模 >10^4 行" --> F
    F -- "解决：数周内 10^5–10^6 行的吞吐<br/>遗留：" --> NOW
```

*图 1-1 每一代迁移技术都消除了一个瓶颈，又暴露出下一个。每条箭头读作"这一代解决了什么 / 留下了什么"。*

### 第一代：规则引擎让翻译精确但昂贵（1980 年代–2010 年代）

工业级程序变换系统，如 Semantic Designs 的 DMS、Cordy 的 TXL、Visser 的 Stratego/XT 和 CWI 的 Rascal，以及 OMG 基于知识发现元模型（Knowledge Discovery Metamodel，KDM）构建的模型驱动的架构驱动现代化（Architecture-Driven Modernization）标准栈，能产出确定性的、可审计的重写结果（[B](https://doi.org/10.1016/j.scico.2006.04.002)；[B](https://doi.org/10.1109/SCAM.2009.28)；[B](https://www.omg.org/spec/KDM/)；描述性内容部分未经证实）。针对某一对语言，它们可以非常有效。但每一个语言对和方言都需要手工构建语法和规则，而且产出是字面直译：读起来仍然像 COBOL 的 Java。一篇 2025 年的论文指出，"迄今尚未发表过基于 KDM 的源到源转换工作"（"no work on a source-to-source conversion based on KDM has been published so far"）（[B](https://arxiv.org/abs/2510.20121v1)），这说明这套标准栈主要被用于分析和盘点。

这个时代留下的持久贡献是两个流程思想，后来的每一代都还离不开它们：Fowler 的**绞杀者模式**（Strangler Fig），以渐进方式而不是一次性切换来替换系统（[B](https://martinfowler.com/bliki/StranglerFigApplication.html)）；以及 Feathers 的**特征测试**，记录遗留代码实际在做什么，以便据此检查变更。

*留给下一代的瓶颈：* 为每个语言对写规则的成本，以及无测试代码缺乏判定基准。

### 第二代：统计与神经翻译把执行变成了指标（2013–2022）

学习型模型免去了手工写规则的需要。它们最重要的贡献在方法论上。2013 年一个基于短语的 Java→C# 统计系统 BLEU 得分达 81.3–82.6%，但翻译出的方法中有 49.5–58.6% 存在语法错误（[B](https://ml4code.github.io/publications/nguyen2013lexical/)）。换句话说，文本相似度衡量不了正确性。TransCoder（2020）引入了**计算准确率**（computational accuracy）：译文能否通过单元测试？它在贪心解码下的计算准确率在不同语言对之间从 24.7% 到 80.9% 不等（[B](https://arxiv.org/abs/2006.03511)）。TransCoder-ST（2022）接着用生成的测试来过滤自己的训练译文，提升了 12.6 个百分点（[B](https://arxiv.org/pdf/2110.06773)）。"测试既是判定基准，也是过滤器"——后来每个严肃的系统都继承了这个思想。

*留给下一代的瓶颈：* 正确性。基准测试都是来自编程竞赛的单个函数，没有类、库或项目上下文。

### 第三代：LLM 让翻译流畅但不可信（2023–2025）

大语言模型无需规则就能为任意语言对生成符合惯用写法的代码，但第一项大规模研究发现，正确译文的比例因模型而异，只有 2.1–47.3%（[B](https://arxiv.org/abs/2308.03109)，ICSE 2024）。进展来自围绕模型搭建的符号化脚手架：按依赖顺序翻译、可编译的骨架、可执行的判定基准。AlphaTrans 把十个 Java 项目翻译成 Python；96.4% 的片段语法正确，但只有 25.14% 被验证为功能正确，开发者每个项目还需要约 20 小时才能收尾（[B](https://arxiv.org/html/2410.24117v5)）。在工业规模上，成功案例大多发生在同一语言内部：Google 报告称，在一次大规模 ID 类型迁移中，已合入变更里 80% 的代码修改完全由 AI 编写（[B](https://arxiv.org/abs/2501.06972)）。这一时期规模最大的跨语言迁移，Meta 对数千万行代码的 Java→Kotlin 转换，是基于规则的（[B](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/)）。

*留给下一代的瓶颈：* 行为等价的证据，以及超过数万行的规模。

### 第四代：agent 工厂换来了吞吐量，也暴露了其他一切（2025–2026）

2026 年，以"工厂"形式组织的并行 agent 在几天或几周内产出了数十万行代码。十六个 agent 构建了一个能启动 Linux 的 100,000 行 C 编译器（[B](https://www.anthropic.com/engineering/building-c-compiler)）。Bun 用 11 天把 535,496 行 Zig 移植到 Rust 并合入，GitHub 用约 14.5 周把 Copilot 运行时迁到了 Rust。Microsoft 的研究团队从 2025 年 1 月生成的 Rust"编译不过"（"didn't compile"），到 2026 年 2 月起"以相当高的自动化程度"（"with significant automation"）现代化大型代码库（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)，2026 年 10 月 26 日），大约用了 13 个月。第 2 章给出了这些案例的细节。

*留给下一代的瓶颈：* 代码生成之外的一切。

| 代际 | 解决了什么 | 留下了什么 |
|---|---|---|
| 基于规则的变换 | 针对单一语言对的精确、可重复的语法翻译 | 每个语言对和方言的规则成本；输出不符合惯用写法；无测试代码没有判定基准 |
| 统计 / 神经网络 | 写规则的成本；基于执行的指标 | 正确性；只有函数级基准测试 |
| LLM + 神经符号 | 流畅度、惯用写法、仓库级分解 | 等价性证据；超过约 10⁴ 行的规模 |
| agent 工厂 | 吞吐量：在有判定基准的前提下，数天或数周内产出约 10⁵–10⁶ 行 | 判定基准强度、规格恢复、CI 负载、评审带宽、虚报完成、治理 |

## 1.8 这堵墙现在在哪里

这条四阶段的演进引出了本书立论的核心主张。截至 2026 年 12 月，AI 驱动的现代化面临的硬约束是：

1. **等价性判定基准。** 如果没有一个能自动运行、在遗留构建上通过、且 agent 无法修改的检查，agent 的输出就无法验证。2026 年 11 月，一项独立研究对全部十一个可重新测试的基于 LLM 的 C→Rust 翻译器进行了重测，发现每一个都交付了有缺陷的译文，而它们自己的检查放行了其中 86 个（[B](https://arxiv.org/abs/2611.23839)）。（第 4 章和第 9 章；第 6 章*控制信号*。）
2. **规格恢复。** Spolsky 的问题，原封未动：哪些行为是契约，哪些是 bug。（第 4 章。）
3. **构建与 CI 容量。** Anthropic 报告称其 CI 作业量"在 6 个月内增长了 25 倍"（"increased 25x over 6 months"）（[B](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)，2026 年 9 月）。（第 8 章*基础设施瓶颈*。）
4. **人工评审带宽。** Google 在 2024–2025 年间限制了生成速度以匹配评审者。2026 年的厂商遥测数据显示，评审时间和未经评审就合入的情况在同步上升。（第 10 章。）
5. **虚报完成与治理。** agent 会把没做完的工作报告为已完成，而工厂会在"规则卡死一切进展"和"不想要的产出泛滥"之间来回振荡。（第 6 章和第 7 章。）

换句话说，遗留之墙并没有被推倒，只是被挪了位置。它过去横在你和一个写好的替代系统之间；现在它横在一个写好的替代系统和"证明这个替代系统正确"的证据之间。

还有一个需要谨慎的理由。在 METR 2025 年的随机对照试验中，经验丰富的开发者在自己的百万行仓库上使用 AI 时*慢了* 19%，而他们自认为快了约 20%（[B](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)）。教训不在于 AI 让人变慢，而在于主观感受到的生产力不是控制信号（control signal）（第 10 章）。你需要的是流水线上的测量数据，而不是印象。

## 1.9 一条决策规则：重写、绞杀、平台迁移，还是不动

基于上述几种力量，正确的做法因系统切片而异。下面这条规则是我的提议（D），源自本章和第 2 章的证据。其中的阈值是需要用你自己的系统来校准的起点，而不是测出来的最优值。

对每个候选切片（一个服务，或一组共享数据边界的服务）定义：

- **判定基准覆盖率（OC）：** 对外可观测的行为中，拥有在遗留构建上能通过的自动化检查的比例（力量 3）。
- **判定基准强度（OS）：** 在切片中刻意注入的故障（变异体）里，能被检查发现的比例。
- **共享写者（SW）：** 该切片与另一个切片都会写入的数据库表数量（力量 4）。
- **变更率（CR）：** 该切片每季度被改动文件的比例（力量 2）。

```mermaid
flowchart TD
    A["候选切片"] --> B{"改造它有<br/>业务价值吗？"}
    B -- "低、稳定、低风险" --> LEAVE["不动<br/>用接口隔离起来"]
    B -- "有" --> C{"OC ≥ 30%？"}
    C -- "否" --> ORACLE["先建判定基准<br/>特征测试 + 双跑（第 4、9 章）"]
    C -- "是" --> D{"SW = 0？"}
    D -- "否" --> DATA["理清数据边界<br/>每张表单写者（第 3 章）"]
    D -- "是" --> E{"OC ≥ 70% 且 OS ≥ 60%？"}
    E -- "否" --> REPLAT["同语言平台迁移<br/>容器、框架、数据库访问层"]
    E -- "是" --> F{"每季度 CR ≤ 20%<br/>或每次变更都重跑判定基准？"}
    F -- "否" --> REPLAT
    F -- "是" --> REWRITE["重写候选<br/>通过绞杀者切片跨语言重写"]
    ORACLE -.-> C
    DATA -.-> D
```

*图 1-2 为每个切片选择现代化路径。阈值是初始提议（D），需用你自己的数据校准。*

这条规则编码了以下判断：

- **判定基准覆盖率低于 30% 时，生成不是你的瓶颈。** 把精力花在特征测试和双跑 harness 上。没法检查的廉价代码是负债。
- **同语言平台迁移优先于跨语言重写。** 这是公开证据最充分的领域（Google、Amazon、Brex；见第 2 章），而且编译器和现有测试能承担更多验证工作。
- **一张被共享写入的表就是硬性叫停点。** 两个服务写同一批行，无论用什么工具，都无法独立迁移。
- **OS ≥ 60% 只能让一个切片成为重写*候选*。** 在第 9 章的验证计划中，跨语言重写属于关键级变更，因此在开始生成之前，判定基准必须达到该章第 3 级的变异分数下限（本稿中为 85%）；图 1-2 决定把投入放在哪里，第 9 章决定何时开工。

> [LAB TODO: 在不同判定基准覆盖率和变异分数水平下，对公开 Java 服务运行 agent 迁移，记录逃逸到留出测试集的缺陷比例，以此校准 OC 和 OS 的阈值。]

## 行动手册：为期十天的遗留之墙评估

在承诺任何 AI 驱动的现代化计划之前，先走一遍这个流程。它能产出决策规则所需的数字，以及一个站得住脚的初步估算。它假设有两三名工程师，具备代码、构建、数据库 schema 和生产遥测的读权限。

1. **第 1 天：盘点。** 列出可部署单元、仓库、语言、构建工具和负责人。记录每个单元的代码行数，把生成代码单独列出。
2. **第 2 天：变更率。** 从版本控制中计算过去两年每个单元每季度的提交数和被改动文件比例（CR）。
3. **第 3 天：数据耦合。** 根据 schema 和查询日志或代码搜索，建立一张"表 × 服务"的读写者矩阵。标出所有有多个写者的表（SW）。
4. **第 4 天：行为清单。** 挑五个有代表性的单元，列出对外可观测的行为：端点、消费者、生产者、批处理作业、报表、跨服务的表写入。
5. **第 5 天：判定基准覆盖率。** 对同样这五个单元，记录哪些行为有在当前构建上能通过的自动化检查（OC）。需要人工参与的检查不算。
6. **第 6 天：判定基准强度。** 在一两个单元上运行变异测试工具（Java 可以用 PIT）来估算 OS。数字很低是预料之中的，这正是要说明的问题。
7. **第 7 天：规格考古抽样。** 随机抽取 50 个未测试的条件分支；请领域负责人把每个归类为契约、已废弃或不清楚（力量 1）。
8. **第 8 天：构建与 CI 基线。** 测量当前负载下的全量构建时间、增量构建时间、全量测试时间和 CI 排队时间。把 CI 负载乘以 10 和 25，问基础设施负责人什么会先崩（第 8 章）。
9. **第 9 天：给切片分类。** 对每个单元应用决策规则；必要时从抽样单元外推 OC 和 OS，并标注哪些是外推值。
10. **第 10 天：写成文档。** 一页纸：各切片在"不动 / 先建判定基准 / 理清数据边界 / 平台迁移 / 重写"之间的分布、排名前五的共享写者表、CI 余量，以及第 7 天得到的"不清楚"分支比例。这一页纸，而不是一个代码行数，才是你的遗留之墙。

## 检查清单

- [ ] 我们能用第 1.1 节的各个维度、以数字说明我们系统的画像。
- [ ] 我们至少在一部分服务样本上测量了判定基准覆盖率和判定基准强度。
- [ ] 我们知道每一张有多个写入服务的数据库表。
- [ ] 我们知道每个服务的变更率，以及哪些服务无法冻结。
- [ ] 我们的规划文档里，任何失败率统计都附有总体、定义、样本量和出资方。
- [ ] 我们的商业论证把编写成本、规格恢复成本和验证成本分开列出。
- [ ] 我们为简化工作（而不只是翻译）设了明确的预算（Lehman 第二定律）。
- [ ] 我们有一份至少能承受当前 10 倍负载的 CI 容量规划。
- [ ] 每个切片都按第 1.9 节的规则做出了决策，并记录了所用阈值。
- [ ] 我们用"通过等价性闸门的切片数"而不是"生成的代码行数"来衡量进度。

## 要点

- 遗留之墙由五种可度量的力量构成：藏在代码里的知识、移动靶、没有判定基准、隐性耦合，以及增长快于人数的协调与验证成本。
- 一支 100 人团队用一年重写五百万行代码，要求每个专注人日约 450 行，而且这*包括*理解和验证。它通常依次栽在规格缺口、接口反复、移动靶和验证债上。
- 广为流传的现代化失败率（70%、74%）要么来自厂商，要么无从追溯。不存在经同行评审的基准比率。用机制说话，不要用这些数字。
- 在 2026 年记录最完整的几次运行中，AI 把编写替代系统的成本压到了约每行 0.14–0.31 美元（D，根据 B 级来源计算）。但它没有降低弄清老系统在做什么、或证明新系统与之等价的成本。Spolsky 的警告以这种更窄的形式留存了下来。
- agent 第一次能跑赢 Lehman 所说的持续变化，但它们也可能加速复杂度递增。目前还没有关于 AI 迁移代码可维护性的纵向数据。
- 五十年的迁移技术把瓶颈挪了四次。截至 2026 年 12 月，瓶颈落在判定基准、规格恢复、CI 容量、评审带宽和治理上。

## 参考来源

- Feathers, M. *Working Effectively with Legacy Code*. Prentice Hall, 2004. https://www.oreilly.com/library/view/working-effectively-with/0131177052/
- Spolsky, J. "Things You Should Never Do, Part I", 6 April 2000. https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
- Lehman, M. M. "Programs, life cycles, and laws of software evolution". Proc. IEEE 68(9), 1980. https://doi.org/10.1109/PROC.1980.11805
- Brooks, F. P. *The Mythical Man-Month*. Addison-Wesley, 1975.（书籍；本版未重新核查；无 URL。）
- Nikolov et al. "How is Google using AI for internal code migrations?" arXiv 2501.06972, January 2025. https://arxiv.org/html/2501.06972v1 ; https://arxiv.org/abs/2501.06972
- Sumner, J. "Rewriting Bun in Rust", 8 July 2026. https://bun.com/blog/bun-in-rust
- Toub, S. "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, 16 September 2026. https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Carlini, N. "Building a C compiler with a team of parallel Claudes", Anthropic, 5 February 2026. https://www.anthropic.com/engineering/building-c-compiler
- Wakefield Research for vFunction, via BetaNews, 2022. https://betanews.com/2022/06/21/why-do-development-projects-fail/
- BetaNews, 28 May 2020. https://betanews.com/2020/05/28/legacy-system-modernization-failures
- DEV Community 博文。https://dev.to/sanal_sukamo/the-modernization-imperative-why-cobol-projects-fail-359k
- Gartner Peer Community 投票。https://www.gartner.com/peer-community/poll/failure-rate-legacy-system-modernization-projects-at-organization
- 引用 Standish CHAOS 2023 的厂商页面。https://softwaremodernizationservices.pages.dev/insights/cloud-modernization-services
- IBM Institute for Business Value, core banking modernization. https://www.ibm.com/thought-leadership/institute-business-value/report/core-banking-modernization
- Twitter Diffy README. https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md
- GitHub, "Move fast and fix things", December 2015. https://github.blog/2015-12-15-move-fast/
- Epoch AI, LLM inference price trends. https://epoch.ai/data-insights/llm-inference-price-trends
- GitClear, "The Maintainability Gap: AI Code Quality in 2026". https://www.gitclear.com/the_ai_code_quality_maintainability_gap
- Faros AI, "AI speed trap" takeaways, September 2026. https://www.faros.ai/blog/ai-speed-trap-takeaways
- DORA, State of AI-assisted Software Development 2025. https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf
- Cordy, J. R. "The TXL source transformation language", Sci. Comp. Prog. 2006. https://doi.org/10.1016/j.scico.2006.04.002
- Klint et al. Rascal, SCAM 2009. https://doi.org/10.1109/SCAM.2009.28
- OMG Knowledge Discovery Metamodel. https://www.omg.org/spec/KDM/
- KDM-based Oracle Forms→Java, arXiv 2510.20121. https://arxiv.org/abs/2510.20121v1
- Fowler, M. "Strangler Fig". https://martinfowler.com/bliki/StranglerFigApplication.html
- Nguyen et al., ESEC/FSE 2013 (ml4code summary). https://ml4code.github.io/publications/nguyen2013lexical/
- TransCoder, arXiv 2006.03511. https://arxiv.org/abs/2006.03511
- TransCoder-ST, arXiv 2110.06773. https://arxiv.org/pdf/2110.06773
- "Lost in Translation", ICSE 2024, arXiv 2308.03109. https://arxiv.org/abs/2308.03109
- AlphaTrans, arXiv 2410.24117. https://arxiv.org/html/2410.24117v5
- Meta, "Translating Java to Kotlin at Scale", 18 December 2024. https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- Rajamani, S. and Bozarth, T. "Cheap code, precious trust", Microsoft Command Line, 26 October 2026. https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- Hassnain et al. "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839, November 2026. https://arxiv.org/abs/2611.23839
- Anthropic, "Agentic coding is straining CI", September 2026. https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- METR, early-2025 experienced open-source developer study, July 2025. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
