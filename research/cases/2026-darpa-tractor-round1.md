**English** · [简体中文](2026-darpa-tractor-round1.zh-CN.md) <!-- lang-switch -->

# DARPA TRACTOR: first independent evaluation of C → Rust translators (Round 1)

Verification status: Round 1 report, MIT LL benchmark page and DARPA programme page checked 2026-12-02 (notes file 01, Q3). Companion: the independent re-test of academic LLM C→Rust tools (arXiv 2611.23839), also checked against full text.

## Summary card

- **Source:**
  - Okhravi, Luther, McQuoid, Ogden, Mak, Strega, Burow (MIT Lincoln Laboratory), *First Test & Evaluation Report for TRACTOR C to Rust Translators*, 13 Oct 2026, Distribution A — https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf (linked from https://www.ll.mit.edu/tractor)
  - DARPA programme page — https://www.darpa.mil/research/programs/translating-all-c-to-rust (PM now listed as Stephen Kuhn; Dan Wallach was PM at launch, not re-checked)
  - Benchmark description: Okhravi et al., arXiv 2609.25121 — https://arxiv.org/abs/2609.25121 (excludes evaluation results)
  - Companion: Hassnain et al., "Re-Testing LLM-Based C-to-Rust Translations Against Their Original C", arXiv 2611.23839, 18 Nov 2026 — https://arxiv.org/abs/2611.23839
  - KB ID: none yet
- **Evidence grade:** B — and, unusually, **independent**: the test & evaluation organisation (MIT LL) is not a performer.
- **Scale:** small benchmark programs: 150 Battery 01 tests (basic C features); Milestone Projects P00 (Perlin noise library) and P01 (SPHINCS cryptographic library). Not a large legacy codebase.
- **Migration:** C → Rust (safe, idiomatic Rust "at the quality and style of a skilled Rust developer").
- **Method:** six performer teams — Aarno Labs, Galois, Intel, University of Washington, University of Wisconsin, Yale — using static/dynamic analysis, LLMs, or hybrids. New benchmark battery every six months.
- **Verification method:** independent held-out test batteries scored for functional correctness, safety (unsafe operations per test), performance vs C, and idiomaticity (readability/syntax/types, out of 3).

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| Best functional correctness: Yale 98.7% (148/150); Aarno Labs 95.3% (143/150) | **Measured (independent)** | [TRACTOR Round 1, 13 Oct 2026](https://github.com/DARPA-TRACTOR-Program/Reports/blob/main/First_TRACTOR_Evaluation_Report.pdf) | B |
| Average failure rate across performers: 17.8% | **Measured (independent)** | same | B |
| Safety: Intel best, ~1.55–1.56 unsafe ops per test, 59.3% of tests with zero unsafe; Aarno worst, 13.62 per test, 15.2% zero | **Measured (independent)** | same | B |
| Performance: Wisconsin fastest, median 4% overhead vs C | **Measured (independent)** | same | B |
| Idiomaticity: Intel best (2.67 / 2.89 / 2.67 out of 3) | Measured (rubric) | same | B |
| P00/P01: Aarno, Intel, Wisconsin, Yale reached 100% (40/40) functionality | **Measured (independent)** | same | B |
| "static-analysis-based approaches achieve higher functional correctness, while LLM-based approaches produce more idiomatic Rust; hybrids may be best"; LLM-pipeline performance "driven more by orchestration choices than by model selection" | Evaluators' conclusion | same | B |
| Battery 02 / Project 02 released by Sep 2026 | Claimed (search extract only) | — | unconfirmed |

### Companion: independent re-test of academic LLM C→Rust tools (arXiv 2611.23839, 18 Nov 2026; B)

| Figure | Type |
|---|---|
| 34 translators surveyed; only 1 reports testing its own correctness check; 11 release runnable C + Rust; all 11 re-tested | Measured |
| **All 11 ship defective translations**: 160 defects in 126 translations; 93 outright errors on ordinary inputs; 54 edge-input defects | **Measured (independent)** |
| The systems' own checks accepted 86 defective translations; for 81 of them the check never ran an exposing input | **Measured (independent)** |
| Harness power (mutation analysis) ranged from 20% of planted bugs caught (C2SaferRust) to 91% (PtrTrans) | Measured |
| Example: Syzygy's Zopfli emits nothing on empty input; its 10^6 random inputs never included empty input | Measured |

**Measured:** everything above (independent). **Estimated / Claimed / Predicted:** only the evaluators' "hybrids may be best" recommendation is an inference.

## Cost

- Not reported in the Round 1 summary we read. Funding and phase timelines not checked.

## Pitfalls and fixes

- LLM translators: more idiomatic but less correct; static-analysis translators: more correct but less idiomatic and/or more `unsafe`.
- Self-reported correctness checks are weak oracles (re-test). Recommendations from the re-test: compare every output against the original on inputs the repair loop never saw; check that a verifier actually reaches its assertion; release exactly what the check accepted; report how the check itself was tested.

## Our assessment

**Credibility.** The highest in this collection for *method*: independent evaluator, common held-out benchmark, multiple teams. Limitation: small programs, so it says nothing directly about multi-million-line systems.

**Conflicts of interest.** Low (government-funded independent T&E). Performers have an interest in their scores, but do not grade themselves.

**Transferable to a 3M-line multi-service Java modernization.**
- **Hybrid pipeline**: deterministic/static transformation for correctness, LLM for idiomatic refinement — matches OpenRewrite + LLM for Java.
- **Orchestration matters more than model choice** — invest in the pipeline, not in chasing models.
- **Test your oracle**: mutation-test the verification harness before trusting it; hold out inputs from the repair loop; include edge inputs (empty, null, max). This is cheap and directly applicable.
- **Independent evaluation**: have a separate team (or separate agent with separate tests) score the factory's output.

## Usable for

- **Book:** Ch 2 (the only independent multi-team evaluation); Ch 6 and Ch 9 (oracle strength, held-out inputs, mutation testing of harnesses); Ch 5 (hybrid deterministic + LLM).
- **Posts:** "The first independent scorecard for AI code translation"; "All 11 tools shipped bugs their own checks accepted"; "Rules for correctness, LLMs for style."
