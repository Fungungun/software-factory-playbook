**English** · [简体中文](2026-uber-agentic-sdlc-software-factory.zh-CN.md) <!-- lang-switch -->

# Uber: "Agentic SDLC" and the in-house software factory (250+ automated migrations, ~9M LOC)

Verification status: AI Engineer talk page read 2026-12-02 (notes file 02, Q6; Verification log row 40). Pragmatic Engineer (paywalled), uReview blog and ZenML summaries not verified. CI papers from notes file 04 verified against arXiv.

## Summary card

- **Source:**
  - Talk: Uday Kiran Medisetty, Adam Huda, "Agentic SDLC at Uber: Building Blocks for Uber's Software Factory", AI Engineer World's Fair 2026 — https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory
  - Pragmatic Engineer, "How Uber uses AI for development" — https://newsletter.pragmaticengineer.com/p/how-uber-uses-ai-for-development?open=false (C, paywalled)
  - Uber blog, uReview (Aug 2025) — https://www.uber.com/blog/ureview/ (not fetched); ZenML summary — https://www.zenml.io/llmops-database/building-a-managed-software-factory-with-agentic-ai (C)
  - JUnit/OpenRewrite relay — https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/ (C, low-confidence aggregator)
  - CI: Juloori et al., "CI at Scale: Lean, Green, and Fast", arXiv 2501.03440 — https://arxiv.org/abs/2501.03440v1
  - KB ID: none yet
- **Evidence grade:** B for the talk-page figures; C for everything else about agents.
- **Scale:** 250+ automated migrations covering ~9M lines cumulatively; ~65k weekly diffs (C).
- **Migration:** many automated migrations (types not specified on the talk page); JUnit migration (C).
- **Method (C, unverified):** "Shepherd" orchestration layer; "Minion" agents; uReview automated code review. Hybrid deterministic + AI for JUnit (OpenRewrite for the transformation, AI for debugging).
- **Verification method:** not described on the talk page.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| ">70% of PRs now **involve** local or cloud agents" (earlier notes said "produce" — corrected) | Measured (adoption) | [AI Engineer talk page, 2026](https://ai.engineer/talks/agentic-sdlc-at-uber-building-blocks-for-uber-s-software-factory) | B |
| "lines of code per engineer doubled year over year" | Measured (output) | same | B |
| ">250 automated migrations, cumulatively covering nine million lines of code" | Measured (volume) | same | B |
| Talk page itself: "These measure adoption, output, and toil reduction" | Caveat | same | B |
| 11% of PRs opened by agents; 65–72% of code AI-generated inside IDEs | Measured (different metrics; conflicts in appearance with ">70% involve") | [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/how-uber-uses-ai-for-development?open=false) | C (unconfirmed) |
| uReview analyses >90% of ~65k weekly diffs; median 4-minute review; >75% "useful" rating; 5,000+ Minion diffs | Claimed | [ZenML summary](https://www.zenml.io/llmops-database/building-a-managed-software-factory-with-agentic-ai); [Uber blog](https://www.uber.com/blog/ureview/) | C (unconfirmed) |
| JUnit: GenAI failed to migrate several test files at a time → OpenRewrite for deterministic transformation, AI for debugging | Claimed (counter-evidence) | [zylos.ai](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/) | C (unconfirmed) |
| CI: resource usage −53%, CPU −44%, P95 wait −37% (ML-predicted build times, speculation threshold) across Go/iOS/Android monorepos | **Measured** | [arXiv 2501.03440](https://arxiv.org/abs/2501.03440v1) | B |

**Measured:** adoption/output metrics; CI improvements. **Estimated / Predicted:** none. **Claimed:** orchestration components; review stats.

## Cost

- No agent cost figures. CI savings above are infrastructure, not agent cost.

## Pitfalls and fixes

- Pure GenAI on batched JUnit migrations failed → deterministic OpenRewrite + AI (C).
- Metric confusion: "involve agents" vs "opened by agents" vs "AI-generated in IDE" are different numbers.

## Our assessment

**Credibility.** Moderate. The talk page is primary but gives adoption/output metrics, which it itself labels as such — not quality or effort. Most detail comes from unverified summaries.

**Conflicts of interest.** Low-moderate (in-house platform; conference talk as recruiting/brand).

**Transferable to a 3M-line multi-service Java modernization.**
- Uber is the closest organisational analogue: many services, many repos/monorepos, Java among the languages, a platform team running **hundreds of automated migrations**. The idea of a migration platform as a product (not one-off projects) is directly relevant.
- **OpenRewrite + AI** for Java test and API migrations is the hybrid to try first.
- Invest in CI efficiency early (ML build-time prediction, prioritising short builds) — agent load will grow.
- Define metrics carefully: separate adoption, output, accepted changes, effort saved, and defects.

## Usable for

- **Book:** Ch 5 (migration platform as a product); Ch 8 (CI at scale); Ch 12 (metric hygiene: involve vs produce).
- **Posts:** "'70% of PRs involve agents' — what that does and doesn't mean"; "Why Uber went back to OpenRewrite for JUnit."
