**English** · [简体中文](2026-github-copilot-runtime-rust.zh-CN.md) <!-- lang-switch -->

# GitHub: Copilot agent runtime, TypeScript → Rust, ported mostly by Copilot agents

Verification status: primary post read 2026-12-02 (notes file 02, Q7; Verification log row 30).

## Summary card

- **Source:** Stephen Toub (Distinguished Engineer, Microsoft), "Migrating the GitHub Copilot runtime to Rust using Copilot", GitHub Blog, published 16 Sep 2026, updated 23 Sep 2026 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/ . Comparison piece: The New Stack — https://thenewstack.io/github-copilot-anthropic-rust-migration/ (C). KB ID: none yet.
- **Evidence grade:** B (first-party engineering post), self-reported.
- **Scale:** 832,378 lines of production Rust + 468,689 lines of Rust unit tests; 174,675 lines of E2E TypeScript tests (kept as the oracle); 128 PRs to `main`; ~14.5-week porting window; 100% production Rust by 21 Aug 2026.
- **Migration:** cross-language: TypeScript → Rust, for a production agent runtime, shipped **incrementally** (no big-bang cutover).
- **Method:** "AI agents wrote most of the code"; one developer driving; a team supplied the interop layer, SDK FFI, packaging and reviews. Porting landed in 128 PRs while hundreds of other PRs a week kept landing on `main`.
- **Verification method:** E2E tests that were **not rewritten during the port** ("or else you lose your oracle"); Rust unit tests; incremental releases (135 releases during the window: 100 pre-release, 35 stable); tracking public quality-related issue trends.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| 832,378 LOC production Rust; 468,689 LOC Rust unit tests; 174,675 LOC E2E TS tests | **Measured** (self-reported) | [GitHub Blog, 16 Sep 2026](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| 128 porting PRs; 135 releases (100 pre-release, 35 stable) over ~14.5 weeks; 100% Rust by 21 Aug 2026 | **Measured** | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| "dozens of known port regressions, all fixed" by 14 Sep 2026; mostly correctness, some performance; some reached stable releases; none involved `unsafe` | **Measured** (known, not exact count) | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| Public quality-issue trends showed no "meaningful quality concern spike" | Measured (method not detailed) | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| "15.9x" faster on a multi-session workload, explicitly "not universally" faster | Measured (workload-specific) | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| "would have taken a whole team of developers a year or two before agents" | Estimated (counterfactual) | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| Author expects "a trickle of corner-case regressions" | Predicted | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | D |

## Cost

| Item | Value | Type | Source | Grade |
|---|---|---|---|---|
| Tokens | ~136.3B total; prompt-cache hit rate 96.22% | **Measured** | [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) | B |
| Token bill | ~$120,000 | Measured | same | B |
| Developer time | "roughly three weeks" (porting PRs ≈ 20% of the author's PRs) | Estimated (attribution) | same | B |
| Team support | interop layer, SDK FFI, packaging, reviews — not costed | Claimed | same | B |

## Pitfalls and fixes (root-cause families reported)

1. **Different behavioural contracts**: e.g. TypeScript `number` ported as `f64`, serialising IDs as `42.0`.
2. **Changed state / ownership / lifetime behaviour.**
3. **Omitted or partial migration** of features.
4. **Oracle tampering risk** → "Protect the oracle from the agent": the implementing agent must not weaken tests, update snapshots or raise baselines without oversight. The author says E2E tests should have been strengthened even more before starting.

## Our assessment

**Credibility.** High for a self-report: exact LOC, release counts, token bill, a candid regression taxonomy, and admission that regressions reached stable. Weakness: "dozens" is not an exact count; no post-release incident data; no independent audit.

**Conflicts of interest.** Strong: GitHub/Microsoft sells Copilot, and the port was done with Copilot.

**Transferable to a 3M-line multi-service Java modernization.**
- **Incremental landing while main keeps moving** (128 PRs, 135 releases, no freeze) is the right model for a live multi-service estate — a strangler pattern at PR granularity.
- **Freeze the oracle**: E2E/contract tests are read-only to implementing agents; snapshot or baseline changes need human sign-off. Strengthen them before starting.
- The three regression families map to Java modernization: numeric/serialisation contract drift (e.g. `BigDecimal`, date/time, JSON nulls), transaction/session lifecycle changes, and silently dropped features. Build checks for each.
- Cost anchor: ~$120k tokens + ~3 developer-weeks + team support for ~830k LOC (B). High cache hit rate (96%) is what makes the bill tolerable — design prompts for caching.

## Usable for

- **Book:** Ch 6 (protect the oracle); Ch 9 (E2E tests as oracle; regression taxonomy); Ch 11 (incremental delivery under a factory); Ch 12 (token bill, cache hit rate, human time).
- **Posts:** "Protect the oracle from the agent"; "Three ways an AI port breaks: contracts, lifetimes, omissions"; "$120k and three weeks: GitHub's port in numbers."
