**English** · [简体中文](2025-nubank-devin-etl-monolith.zh-CN.md) <!-- lang-switch -->

# Nubank (with Cognition's Devin): splitting a 6M+ LOC ETL monolith into sub-modules

Verification status: Devin customer page read 2026-12-02 (notes file 02, Q6; Verification log row 35).

## Summary card

- **Source:** Devin customer story, "Nubank" — https://devin.ai/customers/nubank (accessed 2026-12-02; covers work 2023–2025; publication date not recorded in notes). Devin customers index — https://devin.ai/customers . KB ID: none yet.
- **Evidence grade:** B as "the vendor says X"; marketing for the underlying result. No Nubank-authored engineering source found.
- **Scale:** "an 8 year old, multi-million lines of code monolith", "over 6 million lines of code"; "more than 1,000 engineers moving ~100,000 data class implementations over an expected timeline of 18 months".
- **Migration:** structural refactoring of a core ETL monolith into sub-modules (same language). Not a language migration.
- **Method:** Devin (autonomous coding agent) applied per data class; Nubank collected examples of earlier manual migrations, "some of which were fed to Devin for fine-tuning"; the rest formed a benchmark on which Devin's task-completion score doubled after fine-tuning.
- **Verification method:** not described publicly beyond the internal benchmark.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| Scope: >6M LOC; ~100,000 data classes; >1,000 engineers; 18-month expected timeline | Claimed (scope, from vendor) | [Devin, Nubank](https://devin.ai/customers/nubank) | B (vendor) |
| "8x engineering time efficiency gain" (page header) | Estimated | same | B (vendor) |
| "12x efficiency improvement in terms of engineering hours saved" (page body) — **same page carries both 8x and 12x** | Estimated | same | B (vendor) |
| "over 20x cost savings" | Estimated | same | B (vendor) |
| Task-completion score on internal benchmark doubled after fine-tuning | Measured (internal benchmark, no numbers) | same | B (vendor) |
| CTO Vitor Olivier "8x" quote | Claimed — **unconfirmed** (not found in fetched page text) | — | — |

Related Devin migration claims: AngelList Redshift → Snowflake "5.2x faster" ([AngelList](https://devin.ai/customers/angellist), B vendor, verified as listed); AHEAD "8x–40x faster engineering" ([AHEAD](https://devin.ai/customers/ahead), unconfirmed).

**Measured:** only the relative benchmark improvement. **Estimated:** 8x / 12x / 20x. **Claimed:** scope. **Predicted:** none.

## Cost

- No absolute figures. "20x cost savings" has no stated method; excludes the cost of building examples, tooling and the review backlog (our reading).

## Pitfalls and fixes

- Generic agent performance was insufficient → fine-tune on the organisation's own historical migrations and benchmark on held-out ones.

## Our assessment

**Credibility.** Scope is plausible and specific; the multipliers are inconsistent on the same page (8x vs 12x) and unmethodical. No defect data.

**Conflicts of interest.** Strong: vendor-authored case study.

**Transferable to a 3M-line multi-service Java modernization.**
- **Build a migration benchmark from your own past manual migrations** (before/after pairs), hold some out, and measure agent completion before scaling — the most reusable idea here, and it gives us an A-grade measurement opportunity.
- Highly repetitive per-class refactors (100k similar units) are the sweet spot; our estate's equivalents (DAO/repository rewrites, DTO mappings, config moves) should be identified early.

## Usable for

- **Book:** Ch 2 (vendor case); Ch 6 (in-house benchmark as a control signal); Ch 12 (how vendor multipliers are built).
- **Posts:** "8x or 12x? Reading vendor case studies"; "Your old migrations are your best benchmark."
