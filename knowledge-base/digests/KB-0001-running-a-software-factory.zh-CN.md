[English](KB-0001-running-a-software-factory.md) · **简体中文** <!-- lang-switch -->

# KB-0001：Running a Software Factory: Agents, Builds, Verification and Governance

- 原件：私人笔记，不在公开仓库中
- 来源：用户自己的调研笔记（Claude Doc，2026-11-29），整合了 4 个输入
- 类型：内部笔记（二次整合）
- 主题标签：`factory-architecture` `multi-agent` `build-infra` `verification` `governance` `token-economics` `legacy-modernization`

## 一句话

代码一旦变便宜，software factory 的产能就由代码之外的一切决定：共享物理资源、验证与集成、治理与节奏、组织设计——吞吐量由最慢的工位决定。

## 要点

1. **四类约束**：共享资源（编译、缓存、磁盘、内存、端口、测试环境）；验证与集成（生成速度超过 review/CI/合并/发布）；治理与节奏（规则积累到锁死 vs. 去掉规则就过度生产）；组织设计（持久角色、权限、交接、每个产出有人类负责人）。
2. **多 agent 的价值不只是速度**：上下文隔离、独立验证、最小权限、模型混用降本、Best-of-N、故障隔离、SDLC 关卡与可审计性。代价：交接信息丢失、token 成本数倍、调试难、协调开销。
3. **设计规则**：读和验证可以随便并行；写要单线程或按模块所有权划分并先固定接口；交接结构化产物并附决策理由；架构决策只有一个 owner agent。
4. **验证阶梯**（由便宜到强）：静态检查 → 独立于实现编写的测试（来自 spec 或遗留行为的等价测试）→ 属性测试/模糊测试 → 显式状态机 → 形式化模型（TLA+）→ 跨模型 review。按风险选级别。
5. **规模化集成**：merge queue、小 PR + 附证据、CI 容量随 agent 数扩展、测试结果按输入缓存、风险分级关卡、提前压测代码托管和 CI。
6. **治理反制措施**：规则有预算和过期时间、节奏闸门（每日消息预算、字数上限）、角色章程、可观测性当生产系统做、证据优先于声明、模型路由与每任务 token 预算、先上只读 TPM/观察者 agent。
7. **遗留现代化结构**：并行模块分析师提取行为 spec → 单一架构师 agent 固定接口 → 按模块并行实现 → 独立测试 agent 从遗留行为生成等价测试。
8. **构建与依赖存储**：见 KB-0002。

## 可引用论断

| 论断 | 出处 | 证据等级 | 备注 |
|---|---|---|---|
| Yegge 的工厂约 18–20 个持久命名角色，他做 CEO | SE Daily #1980（2026-11-24）一手访谈 | B | 一手播客，需核对 transcript |
| 规则膨胀到 400–600 条"围栏"后工厂锁死；重置为 14 条后日均约 300 个变更，包括不想要的功能 | 同上 | B | 好素材：说明"振荡"问题 |
| 去掉关卡后 512GB Mac Studio 扛不住，构建迁到云 VM | 同上 | B | |
| 满负荷 API 等价成本约 150 万美元/年 | 同上 | B/C | 估算值 |
| 第一批 AI 员工应是只观察、报告、建议的 TPM agent | 同上 | B | 观点 |
| Shopify 内部源码仓库系统一个周末重写，因为 PR 合并率涨到历史 10–100 倍 | BigGo Finance 对 Lütke 访谈的转述（2026-11-22） | C | **二手聚合站转述**，需找 David Senra 访谈原文 |
| 核心技能从写代码变成"verification engineering" | 同上 | C | 需追溯原访谈 |
| 重建四步：显式状态机 → TLA+ 模型 → 安全扫描 → 用更安全语言重建并对照 spec 验证 | 同上 | C | 对本书方法论很关键，必须追溯原文 |
| 6–12 个月内大部分人写的生产代码要被替换；每次重写约 2000 美元 token；接近无 bug、最高快 100 倍 | 同上 | D | 预测，作为可检验论断，不作基线 |
| Yegge 估计组织适应 agent 同事需要 18–24 个月 | SE Daily #1980 | C | 预测 |

## 概念与实体

Software factory、持久角色席位、Beads（版本化 issue tracker + 知识图谱）、tmux、振荡（锁死 ↔ 过度生产）、信任重置、节奏闸门、verification engineering、验证阶梯、merge queue、风险分级关卡、TPM agent、模型路由、tokens per merged change。人物：Steve Yegge、Tobi Lütke、David Senra、Kevin Ball。

## 可用于

- 书：第 5 章（工厂架构）、第 6 章（控制信号）、第 7 章（协调经济学）、第 8 章（基础设施）、第 9 章（验证）、第 10 章（人在回路）、第 13 章（组织）
- 帖子选题：
  - "代码变便宜之后，瓶颈在哪？"——四类约束
  - Yegge 的 600 条规则 → 14 条 → 每天 300 个变更：工厂振荡问题
  - 验证阶梯：按风险选验证强度
  - 多 agent 的 7 个真实价值（不是速度）

## 待核实 / 待追溯

- [ ] 找到 David Senra × Tobi Lütke 访谈原文，核对所有 Lütke 引语（目前只有聚合站转述）
- [ ] 读 SE Daily #1980 transcript 原文，核对 Yegge 的数字
- [ ] Shopify 2025 年 AI 使用备忘录原文
- [ ] "Tokens per merged change" 有没有公开的行业基准
- [ ] 振荡问题有没有控制论/排队论角度的已有研究

## 核实更新（2026-12-02）

关键更正摘要：
- Yegge 数字（18–20 席位、400–600 → 14 条围栏、230–300 个变更/天、18 个月到两年）已在 SE Daily #1980 transcript 中核实（B）；过量产出的功能被判为 "garbage" 并回滚。
- 512GB Mac Studio 的说法**未核实**。
- 约 150 万美元/年是按 API 标价折算的用量，同一访谈里实际支出约 5,000–12,000 美元/月，**不能当成本基准**（D）。
- Lütke（David Senra 访谈 transcript，2026-11-22，升为 B）："10–100 倍"指 PR 合并**速率**；"周末重写"他本人说是比喻；"verification engineering" 和四步法核实；"6–12 个月"是全行业预测、语境是网络安全；"2,000 美元"指一个假设的数据库层 Rust 重写，不是每次重写的成本。
- 验证阶梯要补三级：对照遗留系统的差分/双跑 + 数据对账；held-out 测试 + 对测试本身做变异分析；人工审核 spec/定理陈述。

本卡部分论断已对照一手来源核实或更正，详见文献综述附录 A：
`research/literature-review/reports/AI software factories for legacy modernization.md` → "Appendix A. Corrections and updates to the reader's prior notes"。
以综述为准，本卡上面的原始表格保留作历史记录。
