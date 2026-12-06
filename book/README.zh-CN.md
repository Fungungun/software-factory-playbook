[English](README.md) · **简体中文** <!-- lang-switch -->

# 书稿：软件工厂——草稿状态

核心论点：**如今卡住遗留系统现代化的是验证，而不是生成。** 参见 `OUTLINE.md` 和 `WRITING-BRIEF.md`（仅英文）。

所有章节都是 AI 生成的初稿（2026-12-02），做过一轮一致性编辑（2026-12-03，见 `EDITORIAL-LOG.md`），仍需作者审阅。

| # | 章节 | 字数（英文版，不含来源） | AUTHOR NOTE | LAB TODO |
|---|---|---|---|---|
| 00 | [前言](zh/00-preface.md) | 1552 | 2 | 1 |
| 01 | [第 1 章 遗留之墙](zh/01-the-legacy-wall.md) | 6124 | 2 | 4 |
| 02 | [第 2 章 领域现状](zh/02-the-field-so-far.md) | 6511 | 1 | 1 |
| 03 | [第 3 章 摸清地形](zh/03-mapping-the-territory.md) | 5230 | 3 | 2 |
| 04 | [第 4 章 恢复意图](zh/04-recovering-intent.md) | 5372 | 2 | 2 |
| 05 | [第 5 章 工厂架构](zh/05-factory-architecture.md) | 5858 | 2 | 1 |
| 06 | [第 6 章 控制信号](zh/06-control-signals.md) | 5069 | 2 | 2 |
| 07 | [第 7 章 协调经济学](zh/07-coordination-economics.md) | 4890 | 3 | 2 |
| 08 | [第 8 章 基础设施瓶颈](zh/08-the-infrastructure-bottleneck.md) | 6511 | 3 | 3 |
| 09 | [第 9 章 验证与等价性](zh/09-verification-and-equivalence.md) | 6995 | 3 | 2 |
| 10 | [第 10 章 人在回路中](zh/10-humans-in-the-loop.md) | 5226 | 3 | 2 |
| 11 | [第 11 章 切换与风险](zh/11-cutover-and-risk.md) | 4695 | 1 | 1 |
| 12 | [第 12 章 经济账](zh/12-the-economics.md) | 4517 | 2 | 1 |
| 13 | [第 13 章 组织团队](zh/13-organizing-the-team.md) | 3827 | 3 | 1 |
| 14 | [第 14 章 当 harness 融入模型](zh/14-when-the-harness-dissolves.md) | 4537 | 1 | 1 |

## 审阅清单（作者用）

1. **填写 AUTHOR NOTE 占位符**，写入你自己（经过匿名化）的经验。这本书从这里开始真正成为你的书。
2. **LAB TODO 占位符**列出了能把 D 级论断变成 A 级数据的实验。请为 `lab/` 排好优先级。
3. **标为 D 的阈值**（变异分数下限、节奏闸门比例、切片大小等）是起草者的提议，需要校准。
4. **标为"未重新核实"或"未确认"的来源**在出版前需要核查。
5. **第一轮编辑已完成**（2026-12-03）：按 `EDITORIAL-GUIDE.md` 中的"内容归属章节"表去除了重复，统一了术语和交叉引用，精简了第 2 章和第 9 章。细节和各章待解决问题见 `EDITORIAL-LOG.md`。
6. **仍待作者决定的事项：**
   - 第 9 章把验证层级编为 1–3，第 10 章把注意力层级编为 0–3。二选一，统一一种编号。
   - 前言和第 5 章引用了附录 A 和附录 B，但它们还不存在（计划：A = 检查清单与模板，B = 实验报告）。
   - 第 7 章的 token 估算示例与第 12 章的成本模板有重叠。
   - 图编号风格不一致（"Figure 8-1" 与 "Figure 10.1"）。

## 渲染（不调用 LLM，不消耗 token）

```bash
./build-book.sh
```

输出到 `build/book/`（已加入 gitignore）：`book.html`（单个自包含文件）、`book.pdf`（A4）、`book.epub`。

中文版：

```bash
./build-book.sh --lang zh
```

构建 `book/zh/` 中的章节，输出到 `build/book-zh/`。

- 需要 Node 18+ 和 pandoc（`brew install pandoc`）。首次运行会安装依赖并下载 Chromium。
- 图表按内容哈希缓存在 `assets/diagrams/` 中。只有改动过的图表才会重新渲染：首次完整构建约 40 秒，之后约 10 秒。
- 选项：
  - `--formats html,pdf`：只构建部分格式。
  - `--hide-notes`：读者预览版，不含 `[AUTHOR NOTE]` / `[LAB TODO]` 块。
  - `--src book/zh --out build/book-zh --title "..."`：构建其他语言版本。
