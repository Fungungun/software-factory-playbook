**English** · [简体中文](README.zh-CN.md) <!-- lang-switch -->

# Book: The Software Factory — draft status

Thesis: **verification, not generation, now gates legacy modernization.** See `OUTLINE.md` and `WRITING-BRIEF.md`.

All chapters are AI-generated first drafts (2026-12-02), edited once for consistency (2026-12-03, see `EDITORIAL-LOG.md`), and need author review.

| # | Chapter | Words (excl. Sources) | AUTHOR NOTE | LAB TODO |
|---|---|---|---|---|
| 00 | [Preface](en/00-preface.md) | 1552 | 2 | 1 |
| 01 | [Chapter 1. The legacy wall](en/01-the-legacy-wall.md) | 6124 | 2 | 4 |
| 02 | [Chapter 2. The field so far](en/02-the-field-so-far.md) | 6511 | 1 | 1 |
| 03 | [Chapter 3. Mapping the territory](en/03-mapping-the-territory.md) | 5230 | 3 | 2 |
| 04 | [Chapter 4. Recovering intent](en/04-recovering-intent.md) | 5372 | 2 | 2 |
| 05 | [Chapter 5. Factory architecture](en/05-factory-architecture.md) | 5858 | 2 | 1 |
| 06 | [Chapter 6. Control signals](en/06-control-signals.md) | 5069 | 2 | 2 |
| 07 | [Chapter 7. Coordination economics](en/07-coordination-economics.md) | 4890 | 3 | 2 |
| 08 | [Chapter 8. The infrastructure bottleneck](en/08-the-infrastructure-bottleneck.md) | 6511 | 3 | 3 |
| 09 | [Chapter 9. Verification and equivalence](en/09-verification-and-equivalence.md) | 6995 | 3 | 2 |
| 10 | [Chapter 10. Humans in the loop](en/10-humans-in-the-loop.md) | 5226 | 3 | 2 |
| 11 | [Chapter 11. Cutover and risk](en/11-cutover-and-risk.md) | 4695 | 1 | 1 |
| 12 | [Chapter 12. The economics](en/12-the-economics.md) | 4517 | 2 | 1 |
| 13 | [Chapter 13. Organizing the team](en/13-organizing-the-team.md) | 3827 | 3 | 1 |
| 14 | [Chapter 14. When the harness dissolves into the model](en/14-when-the-harness-dissolves.md) | 4537 | 1 | 1 |

## Review checklist (for the author)

1. **Fill in AUTHOR NOTE placeholders** with your own (anonymized) experience. This is where the book becomes yours.
2. **LAB TODO placeholders** list experiments that would turn D-grade claims into A-grade data. Prioritize them for `lab/`.
3. **Thresholds marked D** (mutation-score floors, pace-gate ratios, slice sizes, etc.) are proposals by the drafter and need calibration.
4. **Sources marked "not re-checked" or "unconfirmed"** need a check before publication.
5. **Editing pass 1 is done** (2026-12-03): duplication removed using the canonical-home table in `EDITORIAL-GUIDE.md`, terminology and cross-references unified, Ch 2 and Ch 9 trimmed. Details and per-chapter open issues are in `EDITORIAL-LOG.md`.
6. **Decisions still open for the author:**
   - Ch 9 numbers its verification tiers 1–3 and Ch 10 numbers its attention tiers 0–3. Choose one scale.
   - The Preface and Ch 5 refer to Appendices A and B, which don't exist yet (planned: A = checklists & templates, B = lab reports).
   - Ch 7's worked token estimate overlaps Ch 12's cost template.
   - Figure numbering style is inconsistent ("Figure 8-1" vs "Figure 10.1").
## Rendering (no LLM, no tokens)

```bash
./build-book.sh
```

Output goes to `build/book/` (gitignored): `book.html` (single self-contained file), `book.pdf` (A4), `book.epub`.

- Needs Node 18+ and pandoc (`brew install pandoc`). The first run installs the dependencies and downloads Chromium.
- Diagrams are cached by content hash in `assets/diagrams/`. Only changed diagrams re-render: a full first build takes about 40 s, later builds about 10 s.
- Options:
  - `--formats html,pdf`: build only some formats.
  - `--hide-notes`: reader preview without `[AUTHOR NOTE]` / `[LAB TODO]` blocks.
  - `--src book/zh --out build/book-zh --title "..."`: build another language.
- Chinese edition: `./build-book.sh --lang zh` builds the chapters in `book/zh/` and writes to `build/book-zh/`.
