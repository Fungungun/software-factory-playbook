**English** · [简体中文](2026-bun-zig-to-rust.zh-CN.md) <!-- lang-switch -->

# Bun: Zig → Rust rewrite with ~64 parallel Claude Code agents

Verification status: primary post read in full 2026-12-02 (notes file 02, Q7; Verification log rows 25–29). Anthropic's migration guide read (notes file 04, A1). InfoQ and critiques are secondary.

## Summary card

- **Source:**
  - Jarred Sumner, "Rewriting Bun in Rust", bun.com, 8 Jul 2026 — https://bun.com/blog/bun-in-rust
  - Anthropic, "How Anthropic runs large-scale code migrations with Claude Code", 16 Jul 2026 — https://claude.com/blog/ai-code-migration
  - InfoQ, Sep 2026 — https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/ (C)
  - The Register, 14 Jul 2026 (Andrew Kelley criticism) — https://www.theregister.com/devops/2026/07/14/zig-creator-calls-buns-claude-rust-rewrite-unreviewed-slop/5270743 (C)
  - DEV Community cost critique — https://dev.to/jamilxt/anthropic-rewrote-bun-in-rust-with-64-claude-agents-for-165k-the-real-bill-is-higher-68g (C)
  - KB ID: none yet
- **Evidence grade:** B (first-party engineering post with unusually detailed numbers), self-reported; owner is the model vendor.
- **Scale:** 535,496 lines of Zig (excl. comments), 1,448 `.zig` files → ~780,000 lines of Rust (PR showed "+1 million lines added"); 6,778 commits; 11 days to merge (3 May → merged 14 May 2026).
- **Migration:** cross-language, systems runtime: Zig → Rust (JavaScript runtime/bundler/package manager).
- **Method:** ~50 Claude Code "dynamic workflows" run continuously; "4 workflow shards each with their own worktree… each running 16 claudes" (64 agents); "1 implementer, 2 or more adversarial reviewers per implementer… The implementer doesn't review. The reviewer doesn't implement" (separate context windows). Planning artefacts: `PORTING.md` (Zig→Rust idiom mapping) and `LIFETIMES.tsv` (proposed lifetime of every struct field, itself adversarially reviewed). Rollout: 3 files first, then all 1,448. Pre-release Claude "Fable 5" model.
- **Verification method:** "A language-independent test suite with a million assertions" run against both implementations; adversarial review; 24/7 coverage-guided fuzzing of every parser (100 billion executions); merge only when 100% of tests passed in CI on all platforms and the author manually checked tests were actually running, not skipped. Principle: "fixing the process that generates the code instead of hand-fixing the code".

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| 535,496 Zig LOC → ~780,000 Rust LOC in 11 days, 6,778 commits | **Measured** (self-reported) | [bun.com, 8 Jul 2026](https://bun.com/blog/bun-in-rust) | B |
| Peak ~1,300 lines of code per minute | Measured (self-reported) | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| CI failing test files fell from 972 to 23 in two days | **Measured** | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 100% of the test suite passing in CI on all platforms at merge (the "99.8%" figure circulating is from a Hacker News comment, not the post) | **Measured** | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| ~4% of Rust code in `unsafe` blocks | Measured | [bun.com](https://bun.com/blog/bun-in-rust); [Anthropic guide, 16 Jul 2026](https://claude.com/blog/ai-code-migration) | B |
| Fuzzing: 100 billion executions, ~15 resulting PRs | Measured | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| 19 known regressions introduced, all fixed | **Measured** (known at time of writing) | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| Bun v1.4.0 fixes 128 bugs that reproduce in v1.3.14 | Measured (self-reported) | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| Full effort took ~4 months to release; 11 rounds of Claude Code Security review; bundling memory 609 MB vs >6.7 GB; HTTP throughput +2–5% | Claimed (secondary) | [InfoQ, Sep 2026](https://www.infoq.com/news/2026/09/bun-AI-rewrite-zig-rust-4-months/) | C |
| "By hand… 3 engineers with full context on the codebase about a year" | Estimated (counterfactual) | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| Port "shipped inside Claude Code in June 2026" | Claimed — **conflicts** with v1.4.0 being the first Rust release (post dated 8 Jul); Claude Code v2.1.181+ shipping on it is only in secondary sources | [Anthropic guide](https://claude.com/blog/ai-code-migration); [Stackmaven](https://stackmaven.io/news/bun-rust-rewrite-claude-agents/) (C) | B/C (unresolved) |

**Measured:** LOC, commits, days, tokens, test pass rate, regression count.
**Estimated:** 3 engineers × 1 year manual counterfactual.
**Claimed:** production use inside Claude Code; performance/memory gains (secondary).
**Predicted:** none.

## Cost

| Item | Value | Type | Source | Grade |
|---|---|---|---|---|
| Tokens pre-merge | 5.9B uncached input, 690M output, 72B cached input reads | **Measured** | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| Dollar cost | "around $165,000 at API pricing" (list price, not necessarily paid) | Measured tokens × list price | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| Human time | 11 days of the author's monitoring to merge; post-merge stabilisation to release not costed | Claimed | [bun.com](https://bun.com/blog/bun-in-rust) | B |
| "The real bill is higher" | Critique | [DEV Community](https://dev.to/jamilxt/anthropic-rewrote-bun-in-rust-with-64-claude-agents-for-165k-the-real-bill-is-higher-68g) | C |

Rough derived ratio (ours, D): ~$165k / ~535k source LOC ≈ $0.31 per source line, excluding human time and post-merge work.

## Pitfalls and fixes

- **Agents clobbering each other** with `git stash`/`reset` → restrict git commands per agent.
- **Cyclic crate dependencies** surfaced ~16,000 compiler errors when fixed.
- **Stubbing to "make it compile"**: told to make crates compile, Claude stubbed out functions → reviewers instructed to reject stubs.
- **Semantic traps in syntactically identical code**: e.g. a side effect inside `debug_assert!` disappears in release builds; Rust bounds checks exposed a ported off-by-one. Most of the 19 regressions were of this kind.
- **Release lag**: 11 days is time-to-merge; release came months later.

## Our assessment

**Credibility.** The most detailed public AI port: exact LOC, tokens, dollar cost, regression count, and failure stories. Weaknesses: single author's account; no independent audit; the "unreviewed slop" criticism from Zig's creator (C) is unaddressed by data on human review depth; a date conflict about when it shipped in Claude Code.

**Conflicts of interest.** Severe: Bun was acquired by Anthropic in Dec 2025 (disclosed), used an unreleased Anthropic model, and Anthropic uses the case in its own migration guide.

**Transferable to a 3M-line multi-service Java modernization.**
- **Language-independent behavioural test suite as the oracle** is the single most important transferable element. For Java services: external API contract tests, recorded request/response fixtures, batch-output golden files — runnable against old and new.
- **Implementer ≠ reviewer**, with ≥2 adversarial reviewers in separate contexts; explicit "no stubs" rule.
- **Mapping artefacts before generation** (`PORTING.md`, `LIFETIMES.tsv`) → for Java: a framework-mapping doc (e.g. EJB→Spring), a per-entity persistence/transaction mapping table, reviewed before bulk work.
- **Pilot on 3 units, then fan out.**
- **Cost anchor:** ~$120k–$165k in tokens for ~500–800k LOC (with GitHub's case). Scaling linearly to 3M LOC suggests high six figures in tokens (D, our extrapolation; multi-service coordination and weaker oracles likely raise it).
- Not transferable as-is: a single repo with a mature, language-independent test suite; one author with full context. A multi-service Java estate rarely has that oracle — it must be built first.

## Usable for

- **Book:** Ch 2; Ch 5 (shards, worktrees, implementer/reviewer split); Ch 6 (no-stub rule, "fix the process not the code"); Ch 7 and Ch 12 (token breakdown and cost); Ch 9 (language-independent oracle, fuzzing); Ch 11 (merge vs release gap).
- **Posts:** "$165k, 11 days, 19 regressions: reading the Bun port honestly"; "Syntactically identical, semantically different: the bug class AI ports create"; "Fix the factory, not the code."
