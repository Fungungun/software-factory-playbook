**English** · [简体中文](2026-anthropic-linear-ci-load.zh-CN.md) <!-- lang-switch -->

# Anthropic and Linear: agentic coding multiplies CI load (25x jobs in 6 months; test suite ~4x)

Verification status: Anthropic article and Linear post verified 2026-12-02 (notes file 04, B2 and Verification log). Not a migration case — included because CI/test infrastructure is the binding constraint for any factory.

## Summary card

- **Source:**
  - Anthropic, "Agentic coding is straining CI — here's how we scaled test impact analysis at Anthropic", 14 Sep 2026 — https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
  - Mufeez Amjad, Linear, "CI bottleneck reworked", 21 Sep 2026 — https://linear.app/now/ci-bottleneck-reworked
  - Context: GitHub Octoverse 2026 reports agents starting >40% of PRs (verified in notes file 04; URL not recorded in the excerpt used here)
  - KB ID: none yet
- **Evidence grade:** B (first-party engineering posts). Anthropic's is also vendor marketing for agentic coding.
- **Scale:** Anthropic: whole-company CI. Linear: product monorepo test suite, ~2,000 new tests/week.
- **Migration:** none — infrastructure response to agent-driven code volume.
- **Method:** Anthropic: redesign of the test-impact-analysis (TIA) service — stateless listener workers appending results "to a journal in the in-memory store". Linear: consolidate CI checks, share Vitest module state, cut runner time per test.
- **Verification method:** n/a (infrastructure metrics).

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| "Our CI job volume increased 25x over 6 months" | **Measured** | [Anthropic, 14 Sep 2026](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic) | B |
| Engineers "on average ship 8x as much code per quarter as they did from 2021-2025"; "Claude authors 80% of that code" | Measured (self-reported, output-based) | same | B |
| Tests grew 10x with "a nominal amount of engineers" added | Measured | same | B |
| TIA quick fixes lasted "70 days, then 29 days, and then less than a day" (double cores; per-package sharding; daily restarts) | **Measured** | same | B |
| Advice: "assume your architecture will be at a 25x load within two quarters"; "account for 10-20x the perceived scale in your v0 designs"; "Keep state out of the process from the start" | Recommendation / prediction | same | B (as advice), D (as forecast) |
| Linear test suite almost quadrupled since start of 2026; "agents now write the majority of our tests"; ~2,000 tests added per week | **Measured** | [Linear, 21 Sep 2026](https://linear.app/now/ci-bottleneck-reworked) | B |
| Consolidating 7 checks into 2 jobs saved "roughly 87,000 runner-minutes per month, equivalent to 11.8% of our total CI usage" (June usage) | **Measured** | same | B |
| Slowest API shard ~300–379 s → ~195 s; total API-shard runner time ~32.8 → 22 min per run (shared Vitest module state — "the optimization with the highest correctness risk") | **Measured** | same | B |
| PR wait "from more than 6 minutes to just over 5"; runner time per test cut "roughly in half"; without the work the suite "would take roughly 11 minutes" | Measured / Estimated (counterfactual) | same | B |

## Cost

- Linear: 87k runner-minutes/month saved (11.8% of CI). Anthropic: no dollar figures.

## Pitfalls and fixes

- Single-writer stateful v0 service collapsed under agent load; successive patches bought less time each (70 → 29 → <1 day) → stateless workers + external state.
- Agents add tests faster than humans delete them → test selection/pruning becomes mandatory.
- Speed optimisations can carry correctness risk (Linear's shared module state).

## Our assessment

**Credibility.** High for infrastructure metrics (specific, first-party, with failure history). The "8x code / 80% by Claude" figures are output measures from the model vendor — treat as claimed productivity.

**Conflicts of interest.** Anthropic: strong (sells Claude). Linear: low.

**Transferable to a 3M-line multi-service Java modernization.**
- **Size CI control-plane services (test selection, flaky-test DB, merge-queue state) for 10–25x load before scaling agents.** Raw runner capacity is not the first thing to break.
- Budget for test-suite growth from agent-written tests; adopt test impact analysis / predictive test selection early.
- For Java: Gradle/Maven build caches, remote caching, and per-module test selection are prerequisites for a factory, not optimisations.

## Usable for

- **Book:** Ch 8 (the infrastructure bottleneck — core evidence); Ch 12 (CI cost line item).
- **Posts:** "70 days, 29 days, less than a day: how agent load breaks CI"; "Design your v0 for 20x."
