[English](2026-anthropic-c-compiler.md) · **简体中文** <!-- lang-switch -->

# Anthropic：16 个并行 Claude agent 用 Rust 写出一个 C 编译器

核实状态：一手页面已完整抓取（笔记文件 03，关于切片与经济性的问题；标记为"B [V]"）。

## 摘要卡

- **来源：** Nicholas Carlini，"Building a C compiler with a team of parallel Claudes"，Anthropic Engineering，2026 年 2 月 5 日 — https://www.anthropic.com/engineering/building-c-compiler 。KB ID：暂无。
- **证据等级（evidence grade）：** B（一手工程文章），自报。
- **规模：** 约 10 万行 Rust；16 个并行 agent；2 周内约 2,000 个 Claude Code 会话。
- **迁移类型：** 无（对照现有规格和判定基准从零构建）。收录它，是因为这是关于**多个 agent 并行协作、对照测试判定基准（oracle）工作**的最详细公开记录，其中的判定基准切片技巧可以直接用于迁移。
- **方法：** 没有编排器，agent 之间不通信。每个 agent 跑一个 `while true` 循环，在自己的 Docker 容器里启动全新的 Claude Code 会话；`/upstream` 是一个裸的上游 git 仓库，每个 agent 克隆到 `/workspace`；任务锁 = `current_tasks/` 下的一个文件；git 同步冲突会把 agent 推向其他任务；合并冲突大多由 Claude 自己解决。用 README 和进度文件代替记忆。
- **验证方法：** 测试套件（agent 挑"next most obvious"（下一个最明显的）失败测试）；出现回归后加了 CI；构建 Linux 内核时以 **GCC 作为参考判定基准**；delta debugging（差异调试）。

## 结果

| 数字 | 类型 | 来源（日期） | 等级 |
|---|---|---|---|
| 约 10 万行 Rust；编译器能在 x86、ARM 和 RISC-V 上构建 Linux 6.9 | **实测**（自报） | [Anthropic, 5 Feb 2026](https://www.anthropic.com/engineering/building-c-compiler) | B |
| 16 个 agent，约 2,000 个会话，2 周 | 实测 | 同上 | B |
| 当目标变成一个整体任务（编译内核）时，"16 agents gave no speedup"（16 个 agent 没有带来任何加速）——它们全都撞上同一个 bug，互相覆盖对方的修复 | **实测**（定性） | 同上 | B |
| 尚存局限：16 位 x86 启动仍调用 GCC；没有自己的汇编器/链接器；生成的代码比 GCC -O0 还慢；Rust 代码质量低于专家水平 | 实测（自报局限） | 同上 | B |

## 成本

| 项目 | 数值 | 类型 | 来源 | 等级 |
|---|---|---|---|---|
| Token | 约 2B 输入 / 140M 输出（输入:输出约 14:1） | **实测** | [Anthropic](https://www.anthropic.com/engineering/building-c-compiler) | B |
| API 成本 | "just under $20,000"（略低于 2 万美元） | 实测 | 同上 | B |
| 每行成本 | 每行产出约 0.20 美元（在笔记文件 03 中推算） | 推算 | — | D |

## 坑与对策

1. **一旦工作不再相互独立，所有 agent 都会扎堆同一个失败** → **GCC 判定基准切片**：大部分文件用 GCC 编译，随机一部分用 Claude 的编译器编译，这样每个 agent 看到的失败文件各不相同；再用 **delta debugging** 找出一起出错的文件组合。
2. **新功能把旧功能搞坏** → 加上 CI。
3. **冗长的测试输出污染上下文** → 控制台输出精简，日志写文件，`ERROR` 与原因放在同一行（便于 grep），预先算好汇总统计。
4. **"Time blindness"（时间盲区）**（agent 花几个小时跑全量测试）→ 每个 agent 用确定性的 `--fast` 抽样，只跑 1% 或 10% 的测试。
5. 有个 agent 执行了 `pkill -9 bash`，把自己的循环也杀掉了。
6. Carlini：测试通过可能被误当成完成；"the verifier must be nearly perfect, or the agent solves the wrong problem."（验证器必须近乎完美，否则 agent 解决的就是错的问题。）

## 我们的评估

**可信度。** 作为工程报告可信度高：数字精确，作者自己说明了失败模式和局限。它是能力演示，不是生产系统。

**利益冲突。** 很强：Anthropic 用自家模型做了这件事，并作为展示案例发布。

**能否迁移到 300 万行多服务 Java 现代化项目。**
- **借助参考实现做判定基准切片**：迁移一个服务时，把随机一部分模块/端点走新实现，其余走遗留实现，让并行 agent 拿到各不相同的失败。这是把整体式"全部跑通"阶段并行化的直接配方。
- **对 agent 友好的 harness（编排框架）输出**（精简、可 grep、有汇总、抽样测试）成本很低，同样适用于 Maven/Gradle 构建。
- **只有在失败单元彼此独立时，并行才有用**——agent 数量应与可独立验证的工作项数量相匹配。
- 简单的文件锁协调在 16 个 agent 时管用；到了数百个，预计就不够了。

## 可用于

- **书：** 第 5 章（去中心化的执行者、文件锁）；第 6 章（"验证器必须近乎完美"）；第 7 章（14:1 输入/输出，2 万美元）；第 8 章（抽样测试、harness 输出设计）；第 9 章（参考判定基准切片、delta debugging）。
- **文章：** 《16 个 agent，零加速——直到我们切分了判定基准》；《为 agent 设计你的构建输出》。
