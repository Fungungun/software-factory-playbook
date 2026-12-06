**English** · [简体中文](2026-brex-micronaut-cursor.zh-CN.md) <!-- lang-switch -->

# Brex: Micronaut 3 → 4 across 180 microservices with a self-hosted agent pipeline (plus Cursor's Faire and Navan stories)

Verification status: Brex post, Cursor Faire and Navan pages read 2026-12-02 (notes file 02, Q6; Verification log rows 36, 41).

## Summary card

- **Source:** Sofhia de Souza Gonçalves, "Agent automations for big migrations", Brex Journal (Eng Blog), 22 Jul 2026 — https://www.brex.com/journal/agent-automations-for-big-migrations . Related vendor pages: Cursor, "Faire", 26 May 2026 — https://cursor.com/blog/faire ; Cursor, "Navan", 16 Oct 2026 — https://cursor.com/blog/navan . KB ID: none yet.
- **Evidence grade:** B (customer's own engineering blog) for Brex; B (vendor page) for Faire and Navan.
- **Scale:** Micronaut used "across over 500 microservices"; 180 microservices migrated in this run.
- **Migration:** framework major-version upgrade (Micronaut 3 → 4), JVM, **multi-service** — the closest public analogue to a multi-service Java modernization.
- **Method:** "a pipeline of custom self-hosted AI agents in Cursor"; dual-agent system; a PR-generation agent triggered by Linear tickets that "combines deterministic scripting (for predictable syntax changes) with LLM reasoning", runs local builds and self-corrects.
- **Verification method:** local builds and self-correction; (details of test gating and review not in notes).

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| Prior year: 50 services Micronaut 3→4 "took us 3 engineers working full time for an entire quarter" | **Measured baseline** (real prior effort) | [Brex, 22 Jul 2026](https://www.brex.com/journal/agent-automations-for-big-migrations) | B |
| With agents: "a single engineer [migrated] 180 microservices in just one month" | **Measured** (self-reported) | same | B |
| "32x per capita acceleration" | Derived from the two measurements above (services per engineer-month) | same | B |
| Faire: "2x increase in weekly PR throughput"; "18 month migration for a full team reduced to one engineer and a fleet of agents"; "2,000+ automated agent runs per week" | Claimed / Estimated (vendor) | [Cursor, Faire, 26 May 2026](https://cursor.com/blog/faire) | B (vendor) |
| Navan: Spring Boot migration across "8 applications and 15 libraries" in "about a week, without freezing development"; ~200 engineers on Cursor cloud agents | Claimed (vendor) | [Cursor, Navan, 16 Oct 2026](https://cursor.com/blog/navan) | B (vendor) |

Sanity check (ours, D): 50 services / (3 engineers × 3 months) ≈ 5.6 services per engineer-month; 180 / (1 × 1) = 180 → ≈ 32x. Consistent with the stated figure. Caveat: the 50 migrated first may have been harder (or easier) than the next 180; the pipeline build effort is not counted.

**Measured:** baseline and result, both real efforts. **Estimated:** Faire's "18 month" baseline. **Claimed:** Navan's one week. **Predicted:** none.

## Cost

- Token cost not given. Human: 1 engineer × 1 month for the run; pipeline construction effort not stated.

## Pitfalls and fixes

- Purely LLM edits for predictable syntax changes are wasteful/unreliable → **deterministic scripts for the predictable part, LLM for the rest**.
- Work intake via tickets (Linear) gives a natural work-unit queue and audit trail.

## Our assessment

**Credibility.** The strongest vendor-adjacent case: written by the customer's engineer, bounded scope, and a **real prior baseline** rather than an estimate. Missing: defect/rollback data, test gate details, pipeline build cost.

**Conflicts of interest.** Moderate: published on Brex's blog, but promotes Cursor; Faire/Navan are vendor pages.

**Transferable to a 3M-line multi-service Java modernization.**
- Most directly transferable case for the **framework-upgrade** layer across many JVM services: ticket-per-service intake → deterministic recipe → LLM fix-up → local build → PR.
- **Measure your own baseline first**: migrate a small batch of services by hand (or use a past effort) and log hours; then measure the factory on the next batch. That is how to produce a Brex-style real multiplier.
- Expect the multiplier to apply to *homogeneous* services; heterogeneous legacy services will be lower (D).

## Usable for

- **Book:** Ch 2 (best real-baseline multiplier); Ch 5 (ticket-driven work units, deterministic + LLM); Ch 12 (how to measure a real speed-up).
- **Posts:** "32x, measured: how Brex upgraded 180 microservices"; "Script the predictable, prompt the rest."
