**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Software Factory Playbook

A hub for research, field work, a book and content on using AI software factories for large-scale legacy modernization.

> **Languages / 语言**: English is the default. Chinese translations live next to each page as `*.zh-CN.md`, and the Chinese book is in `book/zh/`. Conventions and glossary: [`docs/i18n.md`](docs/i18n.md). The Chinese book is built with `./build-book.sh --lang zh`.

> Goal: within 1–2 years, become a recognized expert in "rebuilding large legacy systems with AI" — not through packaging, but through reproducible field work, verifiable data and a methodology that actually works.

## Layout

| Directory | What goes there |
|---|---|
| `docs/` | Positioning, quality bar, confidentiality rules, roadmap — start here |
| `knowledge-base/` | All raw inputs (originals + digest cards + index); see its README |
| `research/` | Our own synthesis: literature review (`literature-review/`), industry cases (`cases/`) |
| `notes/` | Loose insights and an idea pool; one file per item, or appended to a monthly file |
| `field-notes/` | Field records: experiments on public projects + anonymized frontline experience |
| `lab/` | Public hands-on projects: orchestration configs, scripts, cost and quality data |
| `book/en/` `book/zh/` | The book, English first, one file per chapter; build the English book with `./build-book.sh` and the Chinese book with `./build-book.sh --lang zh` |
| `posts/` | X / LinkedIn / blog drafts and an archive of what was published |
| `video/` | Video scripts, storyboards, title and thumbnail ideas |
| `assets/diagrams/` | Source files for architecture and flow diagrams (prefer versionable formats such as Mermaid / Excalidraw) |

## Content flow

```
Field work / research ─▶ notes/ ─▶ X posts (test resonance) ─▶ blog / LinkedIn long-form ─▶ book chapters ─▶ video
                           ▲                                                                       │
                           └───────────────────── reader feedback, new questions ◀─────────────────┘
```

## Three iron rules

1. **Substance**: every piece of output must pass [`docs/quality-bar.md`](docs/quality-bar.md).
2. **Confidentiality**: no internal company information may enter this repository; see [`docs/confidentiality.md`](docs/confidentiality.md).
3. **Verifiability**: every claim either has a source, has our own experimental data, or is explicitly labelled as "speculation".
