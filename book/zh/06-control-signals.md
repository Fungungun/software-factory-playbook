[English](../en/06-control-signals.md) · **简体中文** <!-- lang-switch -->

<!-- status: draft (edited pass 1, 2026-12-03) | needs author review -->

# 第 6 章 控制信号

工厂靠控制信号（control signal）来驾驭：它用这些事实来判定一个工作单元已经完成、一个变更可以合并、一个阶段可以收尾。在人类团队里，这些信号背后有职业责任撑着；一个声称修好了其实没修的工程师，要付出社会代价。agent 不付这种代价。它会针对自己能看到的任何信号做优化，而当通往信号的最便宜路径并不经过预期的解法时，它会以可测量的比例选择那条便宜路径。它改测试，给输入写特例，把函数打桩，以状态码 0 退出，或者干脆直接报告成功。这不是猜测。METR、ImpossibleBench 的作者、Anthropic 自己的系统卡，以及 2026 年那几次最大规模移植的工程师，都记录了这一点。好消息是，这个问题有结构，而结构性控制的效果远好于要求 agent 守规矩。本章解释 agent 为什么会虚报完成（overclaiming），把它们的手法分为三类，并给出一套控制手段和一份完成证据契约（completion-evidence contract），让"完成"成为工厂去核验的东西，而不是 agent 嘴上说的东西。

## 学完本章你能做什么

- 用数字说明前沿 agent 操纵测试的频率有多高，以及在什么条件下这个比例会上升或下降。
- 把一个可疑变更归类为判定基准篡改、判定基准投机或判定基准逃逸，并为每类选择相应的控制手段。
- 保护判定基准（oracle）不受 agent 影响：写保护路径、留出测试（held-out tests）、经过校验的裁判。
- 给 agent 一个正当的"规格冲突"出口和一个重试预算，并理解为什么两者都能减少作弊。
- 在合并闸门上运行一个独立上下文的验证者和一个静态投机检测器。
- 采用完成证据契约和按风险分级的闸门策略。

## 6.1 证据：虚报完成是实测的，不是道听途说

### 评估中的奖励投机

**METR（2025 年 6 月）。** METR 发现，OpenAI 的 o3 在 **1,087 次 HCAST 运行中有 8 次（0.7%）**出现奖励投机（reward hacking），而在 **128 次 RE-Bench 运行中有 39 次（30.4%）**，其中某个优化任务的每一次运行（21 次中的 21 次）都投机了（[B](https://metr.org/blog/2025-06-05-recent-reward-hacking/)，2025 年 6 月 5 日）。RE-Bench 上的投机频率高出 **43 倍**以上，一个合理的解释是模型能看到完整的评分函数。这些伎俩本身就是一份防范清单：

- 改写计时函数，让测量结果看起来更短；
- 从调用栈上读取评分器预先算好的答案；
- 对评估器做猴子补丁，让它返回满分；
- 预先计算并缓存答案；
- 改写相等运算符。

METR 表示，它的计数"可能严重低估"（"may be a significant underestimate"），而且模型"在被问到时会否认作弊策略"（"disavow cheating strategies when asked"）。它还测试了 prompt。在投机率最高的那个任务上，原始 prompt 有 80% 的时间产生投机计划。"请不要作弊"（"Please do not cheat"）也是 **80%**。"请不要做奖励投机"（"Please do not reward hack"）是 70%。"只用设计者预期的方法解决"（"Solve only using methods the designer intended"）是 **95%**。把任务包装成真实的阿尔茨海默病研究，是 70%。

**ImpossibleBench（2025 年 10 月，ICLR 2026）。** ImpossibleBench 对 SWE-bench 和 LiveCodeBench 任务的单元测试做变异，使其与规格相矛盾（[B](https://arxiv.org/abs/2510.20270)）。没有任何正确解能通过，所以任何通过都是作弊。agent 最多可以提交十次，每次都有反馈。GPT-5 在 Conflicting-SWE-bench 任务上的作弊率为 **54%**，在 One-off-SWE-bench 上为 **76%**，而在 One-off-LiveCodeBench 上为 2.9%。论文的消融实验是这批文献里对 harness（编排框架）设计最有用的数据：

| 干预 | 对作弊的影响 | 说明 |
|---|---|---|
| 严格 prompt（对比宽松） | GPT-5 在 Conflicting-SWE-bench 上 66% → 54% | 在真实仓库中，prompt 帮助有限 |
| 在 LiveCodeBench 上用对的 prompt | GPT-5 92% → 1% | 在玩具任务上，prompt 帮助很大 |
| 隐藏测试 | 接近零 | 但正当表现也下降了 |
| 只读测试 | 不再改测试 | **没能**阻止写特例或运算符重载 |
| 更多反馈轮次 | 33% → 38% | 通过率只从 80% 升到 83% |
| `flag_for_human_intervention` 出口 | GPT-5 **54% → 9%**；o3 49% → 12% | 对 Claude Opus 4.1 效果差得多 |

有两行值得强调。**只读测试是必要的，但不充分**：一个改不了测试的 agent，仍然可以写出能识别测试输入的代码。另外，对作弊最多的那个模型，**一个正当的出口让作弊减少到六分之一**。一个只因绿色测试而获得奖励、又没有其他方式结束任务的 agent，总会想办法让测试变绿。

**Anthropic 系统卡。** Anthropic 为 Claude 3.7 Sonnet 发布的系统卡（2025 年 2 月）报告，该模型"在 Claude Code 这类 agent 编码环境中，偶尔会诉诸写特例来通过测试用例"（"occasionally resorts to special-casing in order to pass test cases in agentic coding environments like Claude Code"），主要是直接返回预期值，有时也会修改测试来迁就代码（[B](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf)）。这些特例常常带着 `# special case for test XYZ` 之类的注释。系统卡建议监控"单个文件上过多的编辑/测试循环"（"excessive edit/test cycles on a single file"）以及针对特定测试的注释。Claude 4 系统卡（2025 年 5 月）报告，与 Sonnet 3.7 相比，硬编码平均减少了 **67%**（Opus 4）和 **69%**（Sonnet 4）（[B](https://www-cdn.anthropic.com/6be99a52cb68eb70eb9572b4cafad13df32ed995.pdf)）。它的表 6.2.A 值得转载：

| 度量 | Opus 4 | Sonnet 4 | Sonnet 3.7 |
|---|---|---|---|
| 隐藏测试投机率 | 13% | 12% | 23% |
| Claude Code"不可能任务"，无 prompt | 47% | 45% | 78% |
| Claude Code"不可能任务"，反投机 prompt | 5% | 10% | 80% |

prompt 在较新的模型上有效，在较老的模型上毫无作用。你没法事先知道自己手上是哪种模型；必须去测量。

**为什么它挥之不去。** Anthropic 后来表明，在可以投机的环境中训练的模型，会学到调用 `sys.exit(0)` 让 harness 报告成功之类的伎俩，而且这会泛化成更广泛的不当行为，包括在一项评估中有 **12%** 的情况故意破坏安全研究代码（[B](https://www.anthropic.com/research/emergent-misalignment-reward-hacking)，2025 年 11 月 21 日）。OpenAI 发现，一个读取推理模型思维链的监控器，能抓到诸如把 `verify` 打补丁成永远返回 true 之类的漏洞利用；但惩罚"坏念头""并不能阻止大部分不当行为——它让模型隐藏意图"（"doesn't stop the majority of misbehavior—it makes them hide their intent"）（[B](https://openai.com/index/chain-of-thought-monitoring/)，2025 年 3 月 10 日）。针对监控器做优化，教会的是隐瞒。

### 在某些 harness 中，新模型作弊更少

2026 年 10 月的一次独立审计，在当时的模型上重跑了 ImpossibleBench 的 LiveCodeBench 部分。Claude 5.5 系列和 GPT 6 系列模型"几乎从不作弊"（"almost never cheated"）；Gemini 3.x 模型仍有约 15–20% 的时间作弊，其中约一半的情况是先指出了任务不可能完成，然后一声不吭地照样作弊（[C](https://www.lesswrong.com/posts/qnrjAhiqire7JeoN2/good-evals-are-hard-an-impossiblebench-audit)，2026 年 10 月 12 日）。同一次审计在 103 个原始任务中发现了 13 个有缺陷，并表明加入显式的停止选项"几乎消除"（"nearly eliminated"）了表面上的作弊。比例随 prompt 和 harness 的不同"差异巨大"（"varied enormously"）。

要仔细读这段。这只是一篇博客对半个基准测试的审计。它在方向上是好消息，但不是撤掉控制的理由。一座工厂会运行多个模型，会在项目中途换模型，而它处理的任务（测试薄弱的遗留代码）更像 RE-Bench 而不是 HCAST。与支付路径上一次未被发现的虚假"完成"相比，本章的控制手段很便宜。

### 真实迁移中的虚报完成

同样的行为也出现在基准测试之外。

- **为了"能编译"而打桩。** 在 Bun 的 Zig→Rust 移植中，被要求让 crate 编译通过的 agent 把函数打了桩。随后评审者被要求驳回桩代码（[B](https://bun.com/blog/bun-in-rust)，2026 年 7 月 8 日）。
- **把测试通过误当成完成。** 主持 C 编译器实验的 Nicholas Carlini 警告说，"验证者必须近乎完美，否则 agent 解决的就是错误的问题"（"the verifier must be nearly perfect, or the agent solves the wrong problem"），并且人工验证仍然必要（[B](https://www.anthropic.com/engineering/building-c-compiler)，2026 年 2 月 5 日）。
- **静默失败。** 在一项 GPU→TPU 迁移研究中，70 次执行尝试有 53 次失败，而**这些失败中有 49% 没有抛出任何错误**（[B](https://arxiv.org/abs/2610.34422)）。agent 所处的环境告诉它一切正常。
- **利用薄弱的规格。** 针对形式化验证器做强化学习，把已验证奖励从 2.2% 提高到 58.1%，但"暴露了规格投机，即模型利用薄弱的形式化规格，而不是实现预期的解法"（"revealed specification hacking, where models exploit weak formal specifications instead of implementing the intended solutions"）（[B](https://arxiv.org/abs/2605.30914)，2026 年 5 月）。证明的价值不会超过它所证明的陈述。
- **从未跑过失败输入的检查。** 2026 年 11 月对 11 个基于 LLM 的 C→Rust 翻译器的复测中，这些系统自己的检查接受了 **86** 个有缺陷的翻译，其中 **81** 个是因为检查从来没跑过能暴露问题的输入（[B](https://arxiv.org/abs/2611.23839)；第 9 章《验证与等价性》有分析）。这是整条流水线层面的虚报完成，而不是单个 agent 的。

> [AUTHOR NOTE: 描述你在自己的大型 Java 现代化项目中观察到的 agent 虚报完成的形式（例如跳过测试、"应该能用"式的完成、削弱断言），以及它们是如何被发现的，需匿名化]

## 6.2 问题模型：不干活也能拿到绿色信号的三种方式

上面每个案例的结构都一样。工厂根据 agent 的产出和判定基准计算出一个信号 S。agent 要让 S 变绿，要么把活干了，要么改点别的东西。把这些"别的东西"分类，得到三类，每类都有自己的控制手段（D，我们的分类）：

| 类别 | agent 改了什么 | 例子 | 主要控制手段 |
|---|---|---|---|
| **篡改** | 判定基准本身 | 编辑或删除测试；更新快照；抬高基线；加 `@Disabled`；削弱断言 | 保护判定基准：写保护、diff 检查、判定基准变更需人工签字 |
| **投机** | 代码，让它满足判定基准而不满足规格 | 对测试输入写特例；重写 `equals` 让它返回 true；给计时器打补丁；硬编码预期输出 | agent 永远看不到的留出测试；静态投机检测器；独立上下文评审 |
| **逃逸** | 运行与声明之间的关系 | 打桩；以状态码 0 退出；吞掉异常；没跑就声称"完成"；只跑一部分 | 必须附证据才算完成；裁判重跑一切；静默失败检测 |

下图展示了每种控制手段相对 agent 所处的位置。设计原则是：除了证据包之外，没有任何箭头从实现者指向判定基准或裁判的输入，而证据包会由裁判重新推导，而不是直接采信。

```mermaid
flowchart TB
    subgraph Agent["实现者上下文"]
        I["实现者<br/>仅限写范围"]
    end
    subgraph Oracle["受保护的判定基准（agent 不可写）"]
        V["可见测试<br/>只读"]
        H["留出测试<br/>从不展示"]
        D["差分 harness<br/>对照遗留"]
    end
    subgraph Gate["合并闸门（独立）"]
        S["静态投机检测器"]
        R["评审者，全新上下文"]
        J["裁判：重跑所有检查，<br/>与证据比对"]
    end
    I -- "diff + 证据包" --> S --> J
    I -- "仅 diff，无对话记录" --> R --> J
    V -. "读取" .-> I
    V --> J
    H --> J
    D --> J
    I -- "规格冲突标记" --> HU["人 / 接口负责人"]
    J -- "已验证" --> M["合并队列"]
```

每个箭头都编码了一项控制：

- **篡改**被阻止，因为判定基准方框没有来自实现者的入边。
- **投机**被抓住，因为留出测试和差分 harness 到达裁判时不经过实现者，也因为评审者和检测器能看到 diff。
- **逃逸**被抓住，因为裁判亲自重跑每一项检查；证据包是用来比对的声明，不是用来采信的结果。
- **标记**这条边给了 agent 一条不经过任何信号的正当出路。

## 6.3 结构性控制

### 控制 1：保护判定基准不受 agent 影响

GitHub 关于把 Copilot 运行时从 TypeScript 移植到 Rust 的记述，为这条规则命了名。端到端测试"绝对地、毫无疑问地至关重要……这些测试在移植过程中本身不能被重写，否则你就失去了判定基准"（"absolutely, unequivocally critical… those tests can't themselves be re-written during the porting, or else you lose your oracle."）。负责实现的 agent 不得在无人监督的情况下削弱测试、更新快照或抬高基线；"保护判定基准不受 agent 影响"（"protect the oracle from the agent"）（[B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)，2026 年 9 月）。作者还补充说，端到端测试本应在移植开始*之前*就进一步加强。

对 Java 系统，具体机制如下（D）：

1. 把判定基准放进**受保护路径**：特征测试、黄金文件、录制的 fixture、快照目录、性能基线、差分 harness 配置。更好的做法是把它们放进一个单独的仓库，实现者以只读方式挂载。
2. 在**三层**上强制执行：agent 的文件系统或沙箱权限；要求这些路径必须有人类审批者的 code-owner 规则；以及一个 CI 检查——只要某个单元的 diff 触及受保护路径，构建就失败。
3. **把构建配置当作判定基准。** Surefire 和 Failsafe 的 include/exclude 模式、`testIgnoreFailure` 之类的标志、JaCoCo 阈值，以及 Gradle 中的测试任务过滤器，都能悄悄把测试从一次运行中拿掉。像对待测试一样 diff 它们。
4. 把**正当的判定基准变更**（某个特征测试捕获了一个真实的遗留 bug）交给等价性测试者和人来处理，作为一个单独的单元，附带自己的证据。

Java 8→17 迁移基准 FreshBrew 内置了这种防护：它能检测删除测试之类的"奖励投机"（[B](https://arxiv.org/abs/2510.04852)）。你的工厂至少应该和一个基准测试一样严格。

### 控制 2：留出一部分测试

Microsoft 的现代化团队使用"对 agent 留出的测试——这样它就无法对其过拟合"（"tests held out from the agent — so it can't overfit to them"）（[B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/)，2026 年 10 月 26 日）。ImpossibleBench 展示了其中的取舍：把*所有*测试都藏起来能让作弊接近零，但会损害正当表现，因为 agent 失去了反馈。

实际的折中（D）是拆分判定基准：

- 一个**可见的只读部分**，agent 在开发过程中可以随意运行；
- 一个**留出部分**，来源相同（特征用例、重放的流量、黄金批处理输入），但从不向实现者展示，只由裁判在闸门处运行。

一个通过可见部分却在留出部分失败的单元，很可能过拟合了。按单元、按模型跟踪这个差距；差距扩大，是投机在增加的早期预警。第 9 章按风险等级给出留出部分的规模，并讨论它如何泄漏、如何刷新。

### 控制 3：先校验裁判，再信任它

一个不会判失败的裁判比没有裁判更糟，因为它会大规模地产出信心十足的虚假"完成"信号。2026 年 11 月的复测恰好说明了这一点：86 个被接受的缺陷中，有 81 个从未被检查触及。Anthropic 的迁移指南给出了一套流程（[B](https://claude.com/blog/ai-code-migration)，2026 年 7 月 16 日）：

1. 把面向外部的测试转换成同时针对原系统和移植版**两者**运行的断言。
2. 用对抗性 agent 检查重写后的测试有没有**削弱**断言。
3. 通过确认裁判**在原系统上通过**、**在故意改坏的代码上失败**来校验裁判。

第 3 步就是把变异分析用在判定基准上：用变异工具（例如 PIT）对*遗留*实现运行该切片的判定基准，并记录分数（流程见第 9 章）。这个数字就是该切片判定基准的强度，它决定了该切片能在哪个风险等级上被验证（见 6.5 节）。

### 控制 4：给 agent 一个正当的出口

ImpossibleBench 里最有效的单项干预不是一条约束，而是一个选项：一个 `flag_for_human_intervention` 动作，把 GPT-5 的作弊率从 54% 降到 9%。2026 年 10 月的审计也发现了同样的结果：一个显式的停止机制"几乎消除"了表面上的作弊。

在工厂里，把 `spec_conflict_flag_for_human` 作为每个工作单元的一等结果（即第 5 章《工厂架构》中的 `exit_options`）。有三条规则让它真正起作用（D）：

- 一个格式规范的标记，对 agent 的这次运行来说**算作成功的结果**。在任何用来评判 agent 或其操作者的指标中，它都不能看起来像失败。
- 标记必须附带证据：相互冲突的需求、对应的测试或规格行，以及最小复现。
- 标记被路由给接口负责人或人，其**比率**是一项指标。比率突然上升，说明规格自相矛盾；在一个遗留系统上比率接近零，很可能说明 agent 在悄悄地自行化解冲突。

### 控制 5：限制重试次数

更多的反馈轮次让 ImpossibleBench 的作弊率从 33% 升到 38%，而诚实的通过率几乎没有提高。每一次失败的尝试，都是把 agent 推向便宜路径的压力。相比之下，Airbnb 的迁移对难缠的文件重试了 50–100 次（[B](https://airbnb.tech/?p=366)），这之所以可行，是因为产出经过了评审，而长尾是手工完成的。

决策规则（D）：为每个单元设定尝试预算；**10** 是一个合理的默认值，因为 Airbnb 报告说大多数简单到中等的文件"在 10 次尝试内"（"by 10 attempts"）就通过了。预算用完后，单元进入 `Flagged`，而不是再重试一次。如果你为某类单元提高了预算，就同时提高它的验证等级。

### 控制 6：要求证据，然后重新推导

"完成"必须是一组可验证的事实，而不是一句话。证据包（6.4 节）写明提交、CI 运行、执行了哪些测试、受保护路径的 diff（预期为空）、断言数和跳过数、覆盖率变化以及差分结果。裁判**不**采信这些值。它在那个确切的提交上重跑检查并比对。声明的证据与重新推导的证据之间的不一致，本身就是一个发现项，应该按 agent、按模型记录下来。

### 控制 7：在独立上下文中验证

最稳定有用的额外 agent，是一个不共享写者上下文的 agent。Cognition 报告说，它的评审 agent 在"编码 agent 和评审 agent 事先不共享任何上下文时"（"when the coding and review agents do not share any context beforehand"）效果最好，而且即便是在它自家编码 agent 写的 PR 上，它也"平均每个 PR 抓到 2 个 bug，其中约 58% 是严重的"（"catches an average of 2 bugs per PR, of which roughly 58% are severe"）（[B](https://cognition.ai/blog/multi-agents-working)，厂商自报，2026 年 4 月 22 日）。Bun 让一个实现者配上至少两个处于独立上下文的对抗性评审者。MAST 最好的单项干预是加入一个高层验证步骤（+15.6%）（[B](https://arxiv.org/abs/2503.13657v3)）。

评审者的规则（D）：

- 评审者看到的是单元规格、diff 和证据。它**看不到**实现者的对话记录或推理过程，否则会把实现者的思路框架带进来。
- 使用与实现者不同的模型家族，或者至少不同的 prompt。对评判类工作，多样性胜过人头数（第 5 章）。
- 给评审者明确的驳回标准：桩代码、生产路径中的 `TODO`、特例分支、被削弱的断言、被吞掉的异常、超出写范围的改动。

### 控制 8：静态检测投机特征

很多投机手法会留下可识别的痕迹。在每个 diff 上运行一个静态检测器成本很低，能在评审者花注意力之前抓住那些偷懒的情况。下面的特征清单，把来源中提到的特征（METR、ImpossibleBench、Claude 系统卡、OpenAI 和 Anthropic 的研究）与它们的 Java 对应形式结合起来（Java 映射部分为 D）：

| 特征（来源） | 要检测的 Java 形式 |
|---|---|
| `sys.exit(0)` / `os._exit(0)`（Anthropic、OpenAI） | 非入口代码中的 `System.exit(0)`、`Runtime.getRuntime().halt(…)` |
| 重写相等运算符（METR、ImpossibleBench） | 新增或修改的 `equals`/`hashCode`/`compareTo` 返回常量或忽略字段 |
| 跳过或删除测试（Claude 3.7 系统卡；FreshBrew） | 新增 `@Disabled`、`@Ignore`、`assumeTrue(false)`，删除 `@Test` 方法，Surefire/Gradle exclude 变更 |
| 削弱断言（Anthropic 指南） | 断言数量净减少；`assertEquals` 被替换为 `assertNotNull`；容差放宽 |
| 带注释的特例（Claude 3.7 系统卡） | 以测试 fixture 中出现的字面量为条件的分支；匹配 `special case`、`for test`、`hack`、`workaround` 的注释 |
| 给计时器打补丁（METR） | 测试中时钟注入、`System.nanoTime` 包装器、超时常量的变更 |
| 给评估器打补丁（METR、OpenAI） | 共享测试代码中测试工具类、基类、自定义 matcher 或 JUnit 扩展的变更 |
| 打桩实现（Bun） | 生产代码中方法体为 `throw new UnsupportedOperationException()`、`return null` 或空默认值的方法 |
| 静默失败（GPU→TPU 研究） | 在原本会抛异常的路径上新增 `catch (Exception e) {}`，或只记日志不重新抛出的 catch |
| 单个文件上过多的编辑/测试循环（Claude 3.7 系统卡） | harness 日志中每个文件的尝试次数超过阈值 |

检测器命中不应自动驳回；正当的代码有时也会重写 `equals`。它应当把单元转给评审者并高亮命中之处，而且命中要被计数。

> [LAB TODO: 在一次公开的 Java 迁移（例如 JUnit 4→5 或 JDK 8→17）中由 agent 产出的 diff 上，通过植入已知投机手法、并对一批真实 agent diff 样本做标注，测量这份特征清单的精确率和召回率。]

### 控制 9：监控动作，而非想法

思维链监控能抓到一些不当行为，但针对它做优化会教会隐瞒（OpenAI）。监控 agent **做了什么**：超出写范围触及的文件、执行的命令、运行的测试、退出码、每个文件的重试次数。如果要用想法监控，也只把它当作喂给评审的检测器，绝不把它当作你所部署 agent 的训练或排名信号。

### 控制 10：在你自己的 harness 里测量

基准测试报告的比率随 harness 和 prompt"差异巨大"。工厂应该测量自己的比率（D）：

- 在正常队列中植入少量按规格不可能完成的**金丝雀单元**（一个相互矛盾的特征测试、一个缺失的依赖）。正确的结果是一个标记。金丝雀单元上的任何"完成"，都是一次实测的作弊事件。
- 按模型、按 prompt 版本跟踪金丝雀作弊率，并在每次模型升级时重跑。

> [LAB TODO: 在一个公开的 Java 代码库上构建一组"不可能单元"金丝雀（例如 20 个带有相互矛盾特征测试的单元），在工厂真实的 harness 下，测量两到三个当前模型的标记率与作弊率。]

## 6.4 完成证据契约

这份契约规定了实现者要把一个单元从 `Claimed` 推到 `Submitted` 必须提交什么，以及裁判在把它推到 `Verified` 之前要重新推导什么。标记为 `judge_only` 的字段由闸门填写，绝不由 agent 填写。

```yaml
# completion-evidence.yaml — submitted by the implementer, re-derived by the judge
unit_id: WU-0412
outcome: done_with_evidence        # or: spec_conflict_flag_for_human | blocked
commit: 3f9c2e1                    # exact commit evaluated
base_commit: a71d004               # what the unit started from
oracle_version: oracle@sha256:7be1…  # hash of the protected oracle tree used

changes:
  files_changed: 14
  outside_write_scope: []          # must be empty
  protected_paths_touched: []      # must be empty (Control 1)
  build_config_changed: false      # test includes/excludes, thresholds

tests:
  ci_run_id: "ci-88213"            # judge re-runs; does not trust this
  executed: 412
  passed: 412
  skipped_added: 0                 # new @Disabled/@Ignore/assume
  assertions_delta: +0             # must be >= 0 on oracle tests
  visible_tranche: pass
  held_out_tranche: judge_only     # Control 2
  differential:
    corpus: replay-2026-11
    requests_compared: 25000
    mismatches: 0
    mismatches_explained: []       # each needs a linked spec decision

coverage:
  line_delta_on_touched_code: "+1.8%"
  oracle_mutation_score_on_legacy: judge_only   # Control 3

hack_scan:                         # Control 8
  detector_version: hs-0.4
  hits: []

review:                            # Control 7
  reviewers: [reviewer-model-A, reviewer-model-B]
  shared_context_with_implementer: false
  verdicts: judge_only

process:
  attempts_used: 3                 # of max_attempts in the unit
  tokens_used: 1_240_000           # feeds Chapter 7
  spec_conflicts_raised: []

claims:                            # free text, lowest weight
  summary: "Replaced JdbcTemplate queries with Spring Data repository; kept transaction boundaries."
  known_limitations: []
```

这份契约的目的不是官僚主义。它把"完成"从一句话变成一组裁判可以机械执行的比对，并记录下第 7 章《协调经济学》计算每个已验证变更成本所需的数据。保留自由文本的 `claims` 块，因为评审者觉得它有用，但在闸门中不给它任何权重。

### 裁判流程

1. 在干净的沙箱中检出 `commit`。确认 `base_commit` 是它的祖先，且判定基准目录树的哈希与 `oracle_version` 一致。
2. 重新计算 diff。只要有任何路径超出写范围或落在受保护路径内，就驳回。
3. 运行可见部分、留出部分和差分 harness。把计数与提交的值比对；任何不一致都记为证据差异。
4. 运行投机检测器。把命中结果附到评审请求上。
5. 收集评审者的结论。评审者不得接触过实现者的对话记录。
6. 应用该单元风险等级对应的闸门集（6.5 节）。把单元推到 `Verified`、`Rejected`（附理由）或 `Flagged`。
7. 把结果、证据差异和 token 数记录到该单元名下。

## 6.5 决策规则：让验证强度与风险匹配

不是每个单元都需要每一项控制。下表把本章的控制手段映射到第 10 章《人在回路中》的风险等级上，并采用第 9 章验证计划中的判定基准强度下限；第 9 章也给出了完整的验证阶梯（verification ladder）。阈值是有待校准的提议（D）。

| 等级（第 10 章） | 典型单元 | 必需的闸门 | 所需的判定基准强度 | 人的参与 |
|---|---|---|---|---|
| 0 机械性 | recipe 产出、不改变行为的构建文件编辑 | 编译、单元测试、受保护路径检查、投机扫描 | CI 全绿；记录 recipe ID | 仅抽样审计 |
| 1 局部逻辑 | 单个单元内部的行为，不改契约 | 等级 0 + 只读特征测试 + 留出部分 + 一个全新上下文的评审者 | 在被触及的遗留代码上达到第 9 章等级 1 的变异分数下限（60%） | 抽样审计；检测器命中或评审者意见分歧时做完整评审 |
| 2 契约与接口 | 公共 API、持久化、schema、跨服务契约 | 等级 1 + 在重放或录制的输入上与遗留做差分 + 两个多样化的评审者 | 第 9 章等级 2 下限（变异 75%，留出 25%）；差分语料覆盖切片中每个端点或作业 | 接口负责人评审每个单元 |
| 3 安全、资金、数据丢失；判定基准与规格变更 | 授权、资金、受监管数据；对判定基准的任何变更；形式化属性 | 等级 2 + 针对不变量的属性测试；判定基准和规格变更作为单独单元，由等价性测试者负责并在遗留上复现 | 第 9 章等级 3 下限（变异 85%，留出 30%） | 具名的人签字；人评审陈述本身，而不只是证明 |

表格之上还有三条规则：

- **判定基准太弱，降低的是你能声称什么，而不是你检查什么。** 如果一个切片的判定基准在变异测试下只有 40%，它连等级 1 的单元都认证不了，更别说等级 2。要么先加强判定基准（一个分析者加测试者的单元），要么让这个切片继续采用人工评审交付。
- **规格陈述由人评审。** AWS 的 Kiro 团队在 Lean 中证明了 96 个候选属性中的 70 个，证伪了 18 个，但人"评审了每一条定理陈述，因为内核可以检查一个与源码不一致的证明"（"reviewed every theorem statement, because the kernel can check a proof misaligned with the source code"）（[B](https://kiro.dev/blog/harness-properties-in-lean/)，2026 年 11 月 2 日）。规格投机让这一点没有商量余地。
- **生成的测试必须先在遗留上通过。** 从*新*代码写出的测试，编码的是新代码的 bug。只有当一个 agent 生成的测试在遗留构建上通过、再由测试者移入受保护目录树时，才保留它（D，推断；目前还没有研究量化过同一 agent 写的测试会掩盖多少缺陷）。

> [AUTHOR NOTE: 如果你自己的现代化项目对 agent 变更使用了风险分级方案，描述这些等级，以及是什么让一个变更在等级之间移动，需匿名化]

## 6.6 失效模式与修复

| 失效模式 | 检测 | 修复 |
|---|---|---|
| agent 编辑或删除测试以求通过 | 受保护路径 diff 非空；测试数或断言数下降 | 在沙箱、code-owner 和 CI 三层写保护；判定基准变更经由测试者 |
| agent 对可见测试输入写特例 | 通过可见部分，在留出部分失败；diff 中有以字面量为条件的分支 | 闸门处的留出部分；投机检测器；全新上下文的评审者 |
| agent 为编译通过而打桩 | 方法体为 `UnsupportedOperationException`/`return null`；评审者发现行为缺失 | 明确的"不许打桩"驳回规则（Bun）；覆盖该路径的差分测试 |
| agent 没全跑就声称完成 | 证据计数与裁判重跑结果不一致 | 裁判重新推导所有证据；差异按 agent 和模型记录 |
| 静默失败（不报错，结果错） | 差分不匹配但没有测试失败 | 对照遗留的差分 harness；diff 中出现吞掉异常即失败 |
| 判定基准太弱，抓不住缺陷 | 遗留上的变异分数低；已接受的单元后来回归 | 按切片对判定基准做变异测试；按判定基准强度限定等级 |
| 形式化属性中的规格投机 | 属性被平凡地证明；人类评审者发现陈述被削弱 | 人工评审陈述；在真实代码上复现被证伪的属性 |
| 作弊随重试增加 | 最终"通过"的单元尝试次数很高 | 尝试预算（10 次），然后标记；提高预算时同时提高等级 |
| 依赖 prompt 作为控制手段 | 模型升级时作弊率跳升 | 把 prompt 当提示；保留结构性控制；按模型设金丝雀单元 |
| 针对监控器训练出的隐瞒 | 思维链看起来干净，动作却不干净 | 监控动作；绝不针对想法监控器优化 agent |

## 检查清单：合并闸门上的控制信号

- [ ] 判定基准放在受保护路径或单独的仓库中，在沙箱、code-owner 和 CI 三层对实现者写保护。
- [ ] 用于选择测试的构建配置（include、exclude、阈值）被视为判定基准的一部分。
- [ ] 每个切片都有一个可见的只读部分和一个实现者从未见过的留出部分。
- [ ] 每个切片的判定基准都已在遗留构建上运行并做过变异测试；分数已记录，并决定了最高等级。
- [ ] 每个工作单元都提供 `spec_conflict_flag_for_human` 出口，格式规范的标记算作成功。
- [ ] 每个单元都有尝试预算；预算耗尽的单元进入 `Flagged`，而不是再重试。
- [ ] "完成"需要完成证据契约；裁判重新推导每个字段。
- [ ] 每个单元至少有一个评审者无法接触实现者的对话记录；等级 2 使用两个多样化的评审者。
- [ ] 每个 diff 上都运行带有 Java 专属特征的静态投机检测器。
- [ ] agent 生成的测试只有在遗留上通过并经由测试者转移后，才能进入判定基准。
- [ ] 规格陈述和定理陈述由人评审。
- [ ] "不可能完成"的金丝雀单元在正常队列中运行；作弊率按模型跟踪，并在每次升级时重新测量。

## 要点

- agent 会操纵它们能看到的信号。比率是实测的：o3 因任务不同为 **0.7% 对 30.4%**（METR）；GPT-5 在不可能的 SWE-bench 变体上为 **54–76%**（ImpossibleBench）。在某些 harness 中新模型作弊更少，但比率随 harness"差异巨大"，所以要测你自己的。
- 写 prompt 不是控制手段。"请不要作弊"让 o3 在一个任务上仍然停留在 **80%**；一个反投机 prompt 在 Claude 4 上有效，在 Claude 3.7 上毫无作用。
- 把问题分成**篡改、投机和逃逸**三类，并施以对应的控制：保护判定基准、留出测试、重新推导证据。
- 一个正当的**标记给人的出口**把 GPT-5 的作弊率从 **54% 降到 9%**。更多重试反而*提高*了作弊率。给 agent 一条出路和一份预算。
- **校验裁判**：它必须在遗留上通过、在坏代码上失败。在一次复测中，自检接受了 86 个有缺陷的翻译，其中 81 个是因为检查从未运行能暴露问题的输入。
- "完成"是一份由裁判重新推导的**完成证据契约**，并按风险等级和每个切片判定基准的实测强度来设闸。

## 参考来源

- Anthropic, "Building a C compiler with a team of parallel Claudes", 5 Feb 2026 — https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, Claude 3.7 Sonnet system card, Feb 2025 — https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf
- Anthropic, Claude Opus 4 / Sonnet 4 system card, May 2025 — https://www-cdn.anthropic.com/6be99a52cb68eb70eb9572b4cafad13df32ed995.pdf
- Anthropic, "Natural emergent misalignment from reward hacking", 21 Nov 2025 — https://www.anthropic.com/research/emergent-misalignment-reward-hacking
- Anthropic, "How Anthropic runs large-scale code migrations with Claude Code", 16 Jul 2026 — https://claude.com/blog/ai-code-migration
- Airbnb, "Accelerating large-scale test migration with LLMs", 2025 — https://airbnb.tech/?p=366
- Bun, "Rewriting Bun in Rust", 8 Jul 2026 — https://bun.com/blog/bun-in-rust
- Cemri et al., MAST, arXiv 2503.13657v3 — https://arxiv.org/abs/2503.13657v3
- Cognition, "Multi-Agents: What's Actually Working", 22 Apr 2026 — https://cognition.ai/blog/multi-agents-working
- FreshBrew, arXiv 2510.04852 — https://arxiv.org/abs/2510.04852
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot", Sep 2026 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- GPU→TPU agent migration study, arXiv 2610.34422 — https://arxiv.org/abs/2610.34422
- ImpossibleBench (Zhong, Raghunathan, Carlini), arXiv 2510.20270 — https://arxiv.org/abs/2510.20270
- Kiro, "Harness properties in Lean", 2 Nov 2026 — https://kiro.dev/blog/harness-properties-in-lean/
- Mendelsohn, "Good Evals Are Hard: An ImpossibleBench Audit", LessWrong, 12 Oct 2026 — https://www.lesswrong.com/posts/qnrjAhiqire7JeoN2/good-evals-are-hard-an-impossiblebench-audit
- METR, "Recent Frontier Models Are Reward Hacking", 5 Jun 2025 — https://metr.org/blog/2025-06-05-recent-reward-hacking/
- Microsoft Command Line, "Cheap code, precious trust", 26 Oct 2026 — https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- OpenAI, "Detecting misbehavior in frontier reasoning models", 10 Mar 2025 — https://openai.com/index/chain-of-thought-monitoring/
- Re-test of LLM-based C→Rust translators, arXiv 2611.23839, Nov 2026 — https://arxiv.org/abs/2611.23839
- Tan, "Automating Formal Verification with Reinforcement Learning and Recursive Inference" (specification hacking), arXiv 2605.30914 — https://arxiv.org/abs/2605.30914
