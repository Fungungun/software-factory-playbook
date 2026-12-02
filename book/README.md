# Book: The Software Factory — draft status

Thesis: **verification, not generation, now gates legacy modernization.** See `OUTLINE.md` and `WRITING-BRIEF.md`.

All chapters are AI-generated first drafts (2026-12-02) and need author review.

| # | Chapter | Words | AUTHOR NOTE | LAB TODO |
|---|---|---|---|---|
| 00 | [Preface](en/00-preface.md) | 1451 | 2 | 1 |
| 01 | [Chapter 1. The legacy wall](en/01-the-legacy-wall.md) | 6688 | 2 | 4 |
| 02 | [Chapter 2. The field so far](en/02-the-field-so-far.md) | 7809 | 1 | 1 |
| 03 | [Chapter 3. Mapping the territory](en/03-mapping-the-territory.md) | 5364 | 3 | 2 |
| 04 | [Chapter 4. Recovering intent](en/04-recovering-intent.md) | 5625 | 2 | 2 |
| 05 | [Chapter 5. Factory architecture](en/05-factory-architecture.md) | 6211 | 2 | 1 |
| 06 | [Chapter 6. Control signals](en/06-control-signals.md) | 5247 | 2 | 2 |
| 07 | [Chapter 7. Coordination economics](en/07-coordination-economics.md) | 5207 | 3 | 2 |
| 08 | [Chapter 8. The infrastructure bottleneck](en/08-the-infrastructure-bottleneck.md) | 6875 | 3 | 3 |
| 09 | [Chapter 9. Verification and equivalence](en/09-verification-and-equivalence.md) | 8457 | 3 | 2 |
| 10 | [Chapter 10. Humans in the loop](en/10-humans-in-the-loop.md) | 5606 | 3 | 2 |
| 11 | [Chapter 11. Cutover and risk](en/11-cutover-and-risk.md) | 5280 | 1 | 1 |
| 12 | [Chapter 12. The economics](en/12-the-economics.md) | 4892 | 2 | 1 |
| 13 | [Chapter 13. Organizing the team](en/13-organizing-the-team.md) | 4361 | 3 | 1 |
| 14 | [Chapter 14. When the harness dissolves into the model](en/14-when-the-harness-dissolves.md) | 4532 | 1 | 1 |

## Review checklist (for the author)

1. **Fill in AUTHOR NOTE placeholders** with your own (anonymized) experience. This is where the book becomes yours.
2. **LAB TODO placeholders** list experiments that would turn D-grade claims into A-grade data. Prioritize them for `lab/`.
3. **Thresholds marked D** (mutation-score floors, pace-gate ratios, slice sizes, etc.) are proposals by the drafter and need calibration.
4. **Sources marked "not re-checked" or "unconfirmed"** need a check before publication.
5. **Length:** chapters 2 and 9 run long; trim candidates are noted in the drafting reports (Ch 9: sections 9.7, 9.11, 9.14 table; Ch 8: Bazel vendor list in 8.3).
6. **Cross-chapter consistency:** chapters were drafted in parallel. One pass is needed for repeated material and cross-references.
