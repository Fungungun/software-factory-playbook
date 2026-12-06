**English** · [简体中文](2025-airbnb-enzyme-to-rtl.zh-CN.md) <!-- lang-switch -->

# Airbnb: Enzyme → React Testing Library test migration with an LLM pipeline

Verification status: primary text (airbnb.tech copy) read 2026-12-02; the Medium original returned a block page (notes file 02, Q3; Verification log rows 6–7).

## Summary card

- **Source:** Charles Covey-Brandt, "Accelerating large-scale test migration with LLMs", Airbnb Tech blog, 1 Apr 2025 (Medium original Mar 2025) — https://airbnb.tech/?p=366 ; InfoQ coverage, Mar 2025 — https://www.infoq.com/news/2025/03/airbnb-llm-test-migration/ (C). KB ID: none yet.
- **Evidence grade:** B (first-party engineering blog).
- **Scale:** "nearly 3.5K React component test files"; 6 weeks; no LOC given.
- **Migration:** test framework Enzyme → React Testing Library (RTL), same language (TypeScript/JS).
- **Method:** per-file step-based state machine; each step validated (lint, TypeScript type-check, Jest tests); on failure, retry with a dynamic prompt including the errors, up to a limit; large context windows; then a "sample, tune, sweep" loop for the long tail. Origins: a mid-2023 hackathon converted "hundreds of Enzyme files to RTL in just a few days"; the scalable pipeline was built in 2024.
- **Verification method:** lint + type-check + the migrated tests must pass. Test intent/coverage asserted to be maintained, but no coverage numbers given.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| ~3.5k test files migrated in 6 weeks | **Measured** | [Airbnb Tech, 1 Apr 2025](https://airbnb.tech/?p=366) | B |
| 1.5 years of engineering time estimated to do it by hand | Estimated (baseline) | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| First bulk run: 75% of target files migrated in 4 hours; "nearly 900 files" failing validation | **Measured** | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| After 4 days of "sample, tune, sweep": 97% complete, "just under 100 files remaining"; long-tail files retried "50 to 100 times" | **Measured** | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| Last ~3% finished manually "in another week of work" | **Measured** | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| "Most" simple-to-medium files passed "by 10 attempts" | Measured (qualitative) | [Airbnb Tech](https://airbnb.tech/?p=366) | B |
| Original test intent and overall code coverage maintained | Claimed (no numbers, no method) | [Airbnb Tech](https://airbnb.tech/?p=366) | B (claim) |
| Total cost "far more efficient than our original manual migration estimate" | Claimed (no dollar figure) | [Airbnb Tech](https://airbnb.tech/?p=366) | B (claim) |

**Measured:** 3.5k files / 6 weeks; the 75% → 97% → 100% curve and its timing.
**Estimated:** 1.5-year manual baseline.
**Claimed:** coverage and intent preserved; cost-efficient.
**Predicted:** none.

## Cost

- LLM API cost not disclosed; "six weeks of engineering time" (team size not given).

## Pitfalls and fixes

- Long tail: ~900 files failed after the first run → fixed by sampling failures, tuning prompts/context, and re-sweeping, with 50–100 retries for hard files.
- Final ~3% not automatable → finished by hand starting from the LLM's failing output.
- Implicit risk (not addressed in the post): a migrated test that passes can assert less than the original.

## Our assessment

**Credibility.** High for what is reported: named author, bounded scope, a clear timeline and a measured first-pass rate. Weakness: coverage/assertion-strength preservation is asserted, not shown.

**Conflicts of interest.** Low: Airbnb does not sell the tooling.

**Transferable to a 3M-line multi-service Java modernization.**
- The **75% → 97% → 100% curve** is a realistic planning shape for any bulk transformation: fast first pass, days of tuning, a manual tail of a few percent. Budget human time for the tail.
- The per-unit **state machine with validation and error-fed retries** is the core work-unit pattern for Java test migrations (e.g. JUnit 4→5, Mockito upgrades) and for compile-fix loops.
- Add what Airbnb omitted: mutation testing or assertion counting to show migrated tests are not weaker.
- Limit: test files carry their own oracle; production code in a multi-service system does not.

## Usable for

- **Book:** Ch 2; Ch 5 (work-unit design: per-file state machine); Ch 6 (retry with error feedback, retry caps); Ch 9 (oracle weakening risk).
- **Posts:** "75% in 4 hours, the last 3% in a week: the shape of every AI migration"; "Sample, tune, sweep: a long-tail playbook."
