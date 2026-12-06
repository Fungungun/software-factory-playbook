[English](KB-0002-shared-builds-for-parallel-agents.md) · **简体中文** <!-- lang-switch -->

# KB-0002：Shared Builds and Dependency Storage for Many Parallel Coding Agents

- 原件：私人笔记，不在公开仓库中
- 来源：用户自己的调研笔记（Claude Doc，2026-11-29），评估一篇网上关于"100 个并行 agent 下的代码库管理"的提案
- 类型：内部笔记（技术评估）
- 主题标签：`build-infra` `caching` `dependency-management` `garbage-collection` `multi-agent`

## 一句话

问题是真的、而且被 agent 工作负载放大了，但解法不是新的：内容寻址存储 + 内容寻址构建缓存 + 基于根和租约的追踪式 GC；真正缺的是"按引用保留"和"在途去重"。

## 要点

1. 提案三需求 ↔ 已有 CS 概念：共享包存储 = 内容寻址存储（pnpm、uv、Nix、Cargo）；编译一次到处复用 = 密封的内容寻址构建缓存（Bazel AC+CAS、sccache、ccache）；中央服务器管理生命周期 = 引用图上的垃圾回收（Nix 自 2004 年起就这么做）。
2. 提案说 Bazel/sccache 缓存"单向、不能管理保留"不准确：bazel-remote 有 LRU，Bazel 7.4+ 自己 GC 磁盘缓存。真正的缺口是**按引用保留**（看是否还有活跃仓库需要），而不是按最近使用。
3. 提案设计的弱点：客户端上报引用计数脆弱（agent 崩溃就泄漏）；与 lockfile 重复；源码和二进制混为一谈；单点故障；注册步骤有摩擦；**缺在途去重**（20 个 agent 同时 miss）；**缺资源预算**（100 个并发编译器先耗尽内存）。
4. 更稳的设计五层：输入存储（内容寻址，reflink/hardlink，同一文件系统）→ Action Cache + 输出 CAS（路径归一化）→ 构建代理（single-flight 去重、CPU/内存预算、可选远程执行）→ 带租约的根注册表（心跳续租，过期自动移除）→ 回收器（活集 = 活跃根 lockfile 闭包 + 近期输出，其余进回收站）。
5. 采用还是自建：多语言 monorepo 用 Bazel/Buck2 + 本地 bazel-remote/Buildbarn；Cargo 用共享 build-dir + mbx/cargo-hauler；JS/Python 用 pnpm/uv；只有跨工具的根与租约注册表值得自建。
6. 多 agent 共用代码库的实践清单：每 agent 一个 worktree 和输出目录；密封可复现构建；内循环用 `check` 类命令；端口/数据库/临时目录/容器按 agent 隔离；测试结果缓存；杀孤儿进程；按模块所有权分工；短分支 + merge queue；共享热点文件（lockfile、迁移文件）串行修改；所有缓存设预算并定期 GC。

## 可引用论断

| 论断 | 出处 | 证据等级 | 备注 |
|---|---|---|---|
| 在 Bazel 远程缓存模型中，淘汰是服务端的职责 | Bazel remote caching 文档 | B | 链接在原件 |
| Bazel 7.4+ 会 GC 本地磁盘缓存 | Bazel 文档 / flag `--experimental_disk_cache_gc_max_size` | B | |
| Buildbarn 返回 AC 命中前检查所有输出是否仍在 CAS | Buildbarn ADR 0002 | B | |
| Cargo 用 SQLite 记录缓存最后使用时间，约每天自动清理 | Rust 博客 2023-12-11 | B | |
| 跨 workspace 共享构建缓存是 Rust 2026 项目目标 | rust-lang goals 2026 | B | |
| cargo-hauler、mbx、mitts 是 2025–2026 年专为并行 agent 出现的构建代理 | 各项目页面 | B | 年轻项目，待评估 |
| "节省 80% 以上编译时间和磁盘" | 被评估的提案 | D | 取决于命中率，需实测 |

## 概念与实体

内容寻址存储（CAS）、Action Cache、Remote Execution API、密封构建、single-flight、jobserver、GC roots、租约（Java RMI / Network Objects）、追踪 vs. 引用计数、两阶段删除。工具：Nix、pnpm、uv、Cargo、Bazel、Buck2、bazel-remote、Buildbarn、BuildBuddy、NativeLink、sccache、ccache。文献：Build Systems à la Carte（Mokhov et al.）、Dolstra 博士论文、GC Handbook、Google monorepo（CACM 2016）。

## 可用于

- 书：第 8 章（基础设施瓶颈）核心素材；附录 A 清单
- 帖子选题：
  - "100 个 agent 同时编译：你的机器先死在内存，不是磁盘"
  - "Agent 时代的构建缓存，缺的不是缓存，是在途去重"
  - "别用引用计数管理 agent 的依赖，用租约"
- Lab：在公开 Java 项目上实测多 agent 并发构建的命中率、内存峰值、去重收益（[internal project] 编译瓶颈的公开版本）

## 待核实 / 待追溯

- [ ] Java/Maven/Gradle 生态的对应方案（原件偏 Rust/JS/Python）：Gradle build cache、Gradle Enterprise/Develocity、Maven build cache extension —— 与 [internal project] 类场景直接相关
- [ ] 被评估的那篇原始网帖的链接

## 核实更新（2026-12-02）

本卡部分论断已对照一手来源核实或更正，详见文献综述附录 A：
`research/literature-review/reports/AI software factories for legacy modernization.md` → "Appendix A. Corrections and updates to the reader's prior notes"。
以综述为准，本卡上面的原始表格保留作历史记录。
