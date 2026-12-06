---
status: draft
generated: 2026-12-02
review: needs author review
channel: blog
suggested_publish_date: 2027-01-07
evidence_checked: 2026-12-02
main_source: research/literature-review/reports/AI software factories for legacy modernization.md
---
**English** · [简体中文](2027-01-07-six-step-plan-30-year-java-estate.zh-CN.md) <!-- lang-switch -->

# A Six-Step Plan for Modernizing a 30-Year Java Estate with an AI Factory

*Evidence grades: **B** = primary public source; **C** = secondary relay; **D** = my inference or forecast. The plan itself is D: a synthesis from public evidence, not a measured result. Tool references are [as of 2026-12].*

Picture the estate: about 30 years old, several million lines of Java, hundreds of services that call each other in ways nobody has fully drawn, an Oracle database underneath, and a mandate to move to containers, Kubernetes, cloud, PostgreSQL, and perhaps a new language for some services.

First, the honest part. **There is no public, independently audited AI migration at this scale.** The closest public analogues each match only part of the profile: Nubank's split of a 6M+ line monolith is vendor-reported with no defect data ([Devin](https://devin.ai/customers/nubank); B as claim); Brex upgraded 180 Micronaut services within one language ([Brex](https://www.brex.com/journal/agent-automations-for-big-migrations); B); Uber reports 250+ automated migrations covering 9M lines ([AI Engineer](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory); B, talk page). I found no public, measured case of agent-driven re-platforming onto Kubernetes, no AI-specific Oracle→PostgreSQL case, and no Java→Rust rewrite at comparable scale.

So this is not a recipe copied from someone who did it. It is the sequence the public evidence implies. The ordering is the point: it follows the critical path, not the exciting part.

## The six steps at a glance

| Step | What | Exit criterion (D) | Main evidence |
|---|---|---|---|
| 1 | Build the oracle before generating anything | Per-service oracle passes on legacy, is write-protected, has a measured mutation score | Bun, GitHub, Microsoft, C→Rust re-test (B) |
| 2 | Size CI and build for 10–25× load | Cache hits across worktrees; merge queue; tested 25× load plan | Anthropic, Shopify, Gradle docs (B) |
| 3 | Slice by verifier along strangler boundaries; same-language first | Every slice has its own verdict; first wave is same-language | RepoMod-Bench, Google, Brex, DepWareTrans (B) |
| 4 | Single-writer workers, interface owner, adversarial reviewers, deterministic recipes for bulk | No agent reviews its own output; bulk patterns handled by codemods | Bun, Cognition, Meta, Brex, Stripe (B) |
| 5 | Cap agent output at measured review capacity | WIP limit tied to reviewer throughput; risk tiers enforced | Google, Faros, Yegge (B) |
| 6 | Record cost per verified change and provenance per file | Dashboards exist from day one | Main review; licensing disputes (B/C) |

```mermaid
flowchart LR
    S1[1. Oracle] --> S2[2. CI control plane]
    S2 --> S3[3. Slice by verifier]
    S3 --> S4[4. Workers + reviewers]
    S4 --> S5[5. Output budget]
    S5 --> S6[6. Cost + provenance ledger]
    S6 -. feedback on weak slices<br/>and cost outliers .-> S1
    S5 -. review capacity .-> S4
```

*Reading the diagram: steps 1–3 are mostly done before agents produce migrated code at volume. Steps 4–6 run continuously, and their measurements feed back into where the oracle needs strengthening.*

## Step 1: Build the oracle before generating anything

Every credible large rewrite in 2026 started with an executable oracle the agents could not edit: Bun's ~1M-assertion suite, GitHub's 174,675 lines of protected E2E tests, Microsoft's differential and held-out tests ([bun.com](https://bun.com/blog/bun-in-rust); [GitHub Blog](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/); [Microsoft Command Line](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/); B). A 30-year estate rarely has one. Build it from the running legacy system:

- **Characterization tests** (Feathers' golden masters) that pass on the legacy build.
- **Dual-run harnesses for read paths**, in the style of GitHub's Scientist (always return the old result, log mismatches; GitHub replaced its merge engine starting at 1% of requests) or Twitter's Diffy (compares a candidate with two known-good instances to cancel non-deterministic noise, and skips POST/PUT/DELETE by default "for safety reasons") ([GitHub, 2015](https://github.blog/2015-12-15-move-fast/); [Diffy README](https://raw.githubusercontent.com/twitter-archive/diffy/master/README.md); B).
- **Replica-based state comparison for write paths**, since shadowing writes against production is unsafe (D).
- **Oracle→PostgreSQL reconciliation**: row counts, hashes and format-normalized comparisons using Google's Data Validation Tool, Ora2Pg's checks (which require "no data change on both side during the check") or AWS DMS validation (B, not re-checked).
- **Mutation analysis of the suite itself.** In the C→Rust re-test, harness strength ranged from 20% to 91% of planted bugs caught ([arXiv 2611.23839](https://arxiv.org/abs/2611.23839); B).
- **A held-out tranche** the agents never see.

Note what is missing from public evidence: **no public, quantified case of shadow-traffic verification applied to an LLM-driven migration** was found. You will be generating your own evidence here.

## Step 2: Size the build and CI control plane for 10–25× load

Anthropic's CI job volume rose 25× in six months; Shopify's CI "had to scale by an order of magnitude, almost overnight" ([Anthropic](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic); [Shopify Engineering](https://shopify.engineering/under-the-river); B). For a Java estate, that means relocatable Gradle or Maven caches shared across agent worktrees (Gradle inputs without declared path sensitivity default to ABSOLUTE and miss across paths), predictive test selection with full nightly runs (Meta halved test infrastructure cost with it), a speculative merge queue, and per-agent environments ([Gradle docs](https://docs.gradle.org/current/userguide/build_cache_concepts.html); [arXiv 1810.05286](https://arxiv.org/abs/1810.05286); B).

## Step 3: Slice by verifier along strangler boundaries; same-language first

Agent pass rates on RepoMod-Bench fell from **91.3%** under 10K lines to **15.3%** above 50K ([arXiv 2602.22518](https://arxiv.org/abs/2602.22518); B). Dependency-batched translation of an industrial 51K-line Java→Kotlin system reached 100% compile and test success against 38% and 9% for file-level translation ([arXiv 2608.14128](https://arxiv.org/abs/2608.14128); B, abstract). So:

- Use Fowler's **Strangler Fig** to replace incrementally, and define each slice by the availability of an **independent pass/fail signal**, not by module boundaries alone.
- Do **same-language re-platforming first**: containers, Kubernetes manifests, framework upgrades, database access layers. That is where the strongest evidence is (Google's within-language migrations, Brex's 32× against a real baseline, Navan's Spring Boot migration across 8 applications and 15 libraries in about a week, per [Cursor/Navan](https://cursor.com/blog/navan); B vendor).
- Do **cross-language rewrites only for services whose oracle is strong**. Dynamic→static translation scored under 10% on RepoTransBench ([arXiv 2412.17744](https://arxiv.org/abs/2412.17744); B), and no public Java→Rust precedent exists at this scale.

## Step 4: Single-writer workers, an interface owner, adversarial reviewers, deterministic recipes

- **Single writer per slice**, in its own worktree or container. Cognition: multi-agent systems "work best today when writes stay single-threaded" ([Cognition](https://cognition.ai/blog/multi-agents-working); B).
- **One owner for interfaces** between slices, human or a single architect agent with human sign-off.
- **Separate implementers and reviewers.** Bun: "The implementer doesn't review. The reviewer doesn't implement."
- **Deterministic recipes for bulk patterns.** Meta's Java→Kotlin conversion of tens of millions of lines was rule-based; Brex combined "deterministic scripting (for predictable syntax changes) with LLM reasoning" ([Meta](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/); [Brex](https://www.brex.com/journal/agent-automations-for-big-migrations); B). For Java, OpenRewrite-style recipes are the obvious candidate for the bulk; LLMs take the long tail.
- **Security gates.** Veracode found LLM-generated code introduced OWASP Top 10 vulnerabilities in 45% of test cases, with Java the riskiest at over 70% ([Veracode, Jul 2025](https://www.veracode.com/press-release/ai-generated-code-poses-major-security-risks-in-nearly-half-of-all-development-tasks-veracode-research-reveals/); B, vendor).

## Step 5: Cap agent output at measured review capacity

Google throttled change generation so reviewers were not overwhelmed; Faros telemetry shows median review time up 441.5% in April 2026 ([arXiv 2501.06972](https://arxiv.org/abs/2501.06972); [Faros](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways); B). Set a WIP limit from measured reviewer throughput, and route human attention by risk tier: contracts, interfaces, data and auth get two humans; oracle-covered mechanical changes can auto-merge with an audit sample.

## Step 6: Record cost per verified change and provenance per file

Token cost per *verified* change (passed the protected oracle) is the number that tells you whether the factory works. No public benchmark of it exists; public reference points are roughly $0.14–0.31 per line for the GitHub, C-compiler and Bun runs (D, computed from B sources). Record provenance too: which file was translated from which source, by which model, with how much human authorship. There is no court ruling yet on licence laundering through LLM rewrites, and the chardet relicensing dispute is the leading test case ([Phoronix](https://phoronix.com/news/chardet-llm-rewrite-relicense); C).

## What could change this plan

If METR's task horizon keeps doubling every ~3.6 months ([METR Q4 2026](https://metr.org/blog/2026-11-20-q4-2026-capability-update/); B), steps 3 and 4 will get simpler: bigger slices, less orchestration. Steps 1, 2, 5 and 6 will not. They encode facts about your system and your organization that no model has.

[AUTHOR NOTE: optional: one anonymized sentence on which step you have seen teams skip most often on large estates, and the consequence. Generic only.]

## What to do Monday

1. **Inventory oracles** for your top 20 services: none / unit only / E2E or contract / golden I/O / dual-run / data reconciliation.
2. **Pick a pilot slice** that is small (<10K lines of verification scope), same-language, and has the strongest oracle you found.
3. **Baseline CI and review** (jobs/day, cache hit rate, PRs reviewed per person per week) before any agent runs.
4. **Write the definition of done**: protected oracle passes, held-out tranche passes, evidence bundle attached, tier-appropriate human review.
5. **Start the ledger**: cost per verified change and provenance per file, from the first PR.

That is the series. The recurring thread: in 2027, a modernization program's advantage comes less from how much code its agents can write and more from how quickly it can prove the result is right.
