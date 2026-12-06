[English](README.md) · **简体中文** <!-- lang-switch -->

# Software Factory Playbook

用 AI software factory 做大型遗留系统现代化（legacy modernization）的研究、实战、书稿与内容中心。

> **Languages / 语言**：默认语言为英文，中文译本为同目录下的 `*.zh-CN.md` 文件，书稿中文版在 `book/zh/`。约定与术语表见 [`docs/i18n.md`](docs/i18n.md)。中文版书稿用 `./build-book.sh --lang zh` 构建。

> 目标：1–2 年内，成为"用 AI 重建大型老系统"这个领域公认的专家——不是靠包装，而是靠可复现的实战、可验证的数据和真正能用的方法论。

## 目录

| 目录 | 放什么 |
|---|---|
| `docs/` | 定位、质量标准、保密规则、路线图——先读这里 |
| `knowledge-base/` | 所有原始输入（原件 + 摘要卡 + 索引），见其 README |
| `research/` | 我们的综合分析：文献综述（`literature-review/`）、业界案例（`cases/`） |
| `notes/` | 零散 insight、想法池，每条一个文件或追加到月度文件 |
| `field-notes/` | 实战记录：公开项目实验 + 匿名化的一线经验 |
| `lab/` | 公开实战项目：编排配置、脚本、成本与质量数据 |
| `book/en/` `book/zh/` | 书稿，英文先行，按章节分文件；英文版用 `./build-book.sh` 构建，中文版用 `./build-book.sh --lang zh` 构建 |
| `posts/` | X / LinkedIn / 博客草稿与已发布存档 |
| `video/` | 视频脚本、分镜、标题与缩略图想法 |
| `assets/diagrams/` | 架构图、流程图源文件（优先 Mermaid / Excalidraw 等可版本化格式） |

## 内容流转

```
实战 / 研究 ─▶ notes/ ─▶ X 帖子（测反响）─▶ 博客 / LinkedIn 长文 ─▶ 书的章节 ─▶ 视频
                 ▲                                                       │
                 └──────────────── 读者反馈、新问题 ◀────────────────────┘
```

## 三条铁律

1. **干货标准**：每件产出都要过 [`docs/quality-bar.zh-CN.md`](docs/quality-bar.zh-CN.md)。
2. **保密**：任何公司内部信息不得进入本仓库，见 [`docs/confidentiality.zh-CN.md`](docs/confidentiality.zh-CN.md)。
3. **可验证**：观点要么有来源，要么有我们自己的实验数据，要么明确标注为"推测"。
