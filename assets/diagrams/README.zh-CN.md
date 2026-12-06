[English](README.md) · **简体中文** <!-- lang-switch -->

# 图表

`book/en/` 和 `posts/blog/` 中每一张图的 Mermaid 源文件（`src/*.mmd`）和渲染出的 SVG（`svg/*.svg`）。
文件名：`<source-file>--<n>.mmd`，其中 `n` 是该图在源文件中的位置序号。

全部 32 张图已于 2026-12-03 用 `@mermaid-js/mermaid-cli` 12.2.0 渲染，没有报错。

Markdown 文件才是唯一的事实来源。如果你在 Markdown 里修改了某张图，请重新提取并重新渲染：

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i assets/diagrams/src/<name>.mmd -o assets/diagrams/svg/<name>.svg
```
