# Editorial guide: consolidation pass

The chapters were drafted in parallel, so the same material appears in several places. This guide decides where each topic lives.

## Canonical homes

The full treatment of a topic lives in its home chapter. Other chapters keep at most 1–3 sentences on it, with the key number, and point to the home ("see Chapter 9").

| Topic | Home | Others may keep |
|---|---|---|
| The bottleneck arc ("moved four times"), Spolsky, Lehman | Ch 1 | one-line callback |
| Case details and numbers (Bun, GitHub, Google, Amazon, Airbnb, Shopify/Lütke, Yegge, Microsoft, OpenAI Habitat, C compiler, Cursor, TRACTOR, vendor cases) | Ch 2 | the one number that makes the local point, plus "see Chapter 2" |
| Prediction scoring (Lütke 6–12 months, Yegge 18–24 months, Amodei, Microsoft 2030) | Ch 2 (scoring) and Ch 14 (what it means for the future) | Ch 13: Yegge's adaptation timeline in one line |
| Dependency graphs, coupling layers, slicing along strangler boundaries | Ch 3 | |
| Spec extraction, characterization tests as executable spec, spec ownership, formal models for state machines | Ch 4 | Ch 9 may reference |
| Factory topologies, work units ("own verdict, single writer"), agent roles, multi-agent research evidence, codemods vs agents | Ch 5 | |
| Reward hacking and overclaiming evidence, structural controls, completion-evidence contract | Ch 6 | Ch 9: one paragraph, "protect the oracle" |
| Token bills, coordination multipliers, model routing, governance oscillation, rules on a budget, tokens per verified change | Ch 7 | Ch 12 reuses the numbers in its cost model without re-deriving them |
| CI load, build caches, merge queues, per-agent environments, build broker | Ch 8 | |
| Verification ladder, differential testing and dual-run mechanics, data reconciliation, mutation analysis, held-out tests, LLM-judged equivalence, the independent C→Rust re-test, TRACTOR findings on correctness | Ch 9 | Ch 11 covers cutover *staging* of dual-run, not its mechanics |
| Review overload evidence (Faros, METR RCT, DORA), pace gates, risk tiers for human attention, digests, deskilling | Ch 10 | Ch 7: pace gates in one paragraph |
| Strangler ordering, cutover stages, rollback, post-release regressions, licensing and provenance | Ch 11 | |
| Full cost model and template, measured vs estimated savings | Ch 12 | Ch 2 keeps the measured-vs-estimated table for cases |
| Human roles, team structure, mandates and metrics, observability | Ch 13 | |
| Harness absorption, scaffold-contribution evidence, METR time horizons, "AI-ready means verifiable" | Ch 14 | Ch 1 / Preface: thesis statement only |

## Terminology (use exactly these terms)

- **oracle**: the executable judge of correctness; the agent cannot change it
- **work unit**: one slice of work with its own verdict and a single writer. Avoid "task", "ticket" and "chunk" for this.
- **single writer**: exactly one agent writes to a given work unit or file set at a time
- **held-out tests**: tests the implementing agents never see
- **pace gate**: a cap on agent output tied to measured human review capacity
- **tokens per verified change**: the cost metric (not "per merged change")
- **dual-run**: the same input goes to legacy and new and outputs are compared. "Shadow traffic" is the production-traffic form of dual-run.
- **re-platforming**: same-language changes (containers, Kubernetes, framework upgrades, DB access layers). **Rewrite** means a cross-language change.

## Evidence grades

- A speaker's own words, checkable against a transcript, are graded **B** for the quote. Any forecast is graded **D**. Write it as "B quote, D forecast".
- Thresholds the drafters proposed stay at **D** and say so.
- Do not upgrade anything marked "unconfirmed" or "not re-checked".

## Cross-references

Use "Chapter N" with the chapter title the first time it appears in a chapter. Check every reference against the chapter list in `book/README.md`.

## Length targets (excluding Sources)

- Ch 2: ≤ 6,500 words. Trim case detail; keep the comparison table.
- Ch 9: ≤ 7,000 words. Candidates: 9.7 translation validation, 9.11 LLM-judged equivalence, the 9.14 per-tier table.
- Other chapters: aim for 4,000–6,000 words and do not pad.

## Never

- Invent author experience. Keep every `[AUTHOR NOTE]` and `[LAB TODO]`.
- Name the author's employer or internal projects.
- Delete a source someone still cites.
