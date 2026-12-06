[English](KB-0003-multi-agent-vs-single-agent.md) · **简体中文** <!-- lang-switch -->

# KB-0003：Multi-Agent vs Single-Agent in a Software Factory: Key Points

- 原件：私人笔记，不在公开仓库中
- 来源：用户自己的笔记（Claude Doc，2026-11-29）
- 类型：内部笔记（提纲）
- 主题标签：`multi-agent` `factory-architecture` `legacy-modernization`

## 一句话

KB-0001 "Why multi-agent" 一节的提纲版，外加一套 Java 现代化的角色配置。

## 要点

- 优势、代价、设计规则与 KB-0001 一致（详见该摘要卡）。
- **Java 现代化角色配置**：并行模块分析师 → 单一架构师 agent → 并行实现者 → 独立等价测试者 → 跨模型 reviewer。

## 可用于

- 书：第 5 章（工厂架构）的角色示意图
- 图：`assets/diagrams/` 画一张五角色流水线图

## 待核实 / 待追溯

- 无独立论断，以 KB-0001 为准

## 核实更新（2026-12-02）

本卡部分论断已对照一手来源核实或更正，详见文献综述附录 A：
`research/literature-review/reports/AI software factories for legacy modernization.md` → "Appendix A. Corrections and updates to the reader's prior notes"。
以综述为准，本卡上面的原始表格保留作历史记录。
