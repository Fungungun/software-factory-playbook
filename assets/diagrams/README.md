**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Diagrams

Mermaid sources (`src/*.mmd`) and rendered SVGs (`svg/*.svg`) for every diagram in `book/en/` and `posts/blog/`.
File name: `<source-file>--<n>.mmd`, where `n` is the diagram's position in that file.

All 32 diagrams were rendered with `@mermaid-js/mermaid-cli` 12.2.0 on 2026-12-03 without errors.

The Markdown files are the source of truth. If you edit a diagram there, re-extract and re-render:

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i assets/diagrams/src/<name>.mmd -o assets/diagrams/svg/<name>.svg
```
