**English** · [简体中文](2026-wiz-python-cpp-to-go.zh-CN.md) <!-- lang-switch -->

# Wiz (with Claude Code): pypdf Python → Go and fastText C++ → Go

Verification status: Claude customer page read 2026-12-02 (notes file 02, Q6; Verification log row 38). Page publication date not recorded in the notes; figures are **[as of 2026-12-02]**. File year = year accessed.

## Summary card

- **Source:** Anthropic customer story, "Wiz" — https://claude.com/customers/wiz . KB ID: none yet.
- **Evidence grade:** B as a vendor claim (customer story on the model vendor's site); no Wiz-authored engineering post found.
- **Scale:** pypdf: 50,000 lines of Python → 18,413 lines of Go. fastText: "a 20,000-line C++ data classification library" → 5,434 lines of Go (including Go assembly).
- **Migration:** cross-language library ports: Python → Go; C++ → Go.
- **Method:** Claude Code; split as "10 hours of active development and 10 hours of testing" for pypdf. No orchestration detail.
- **Verification method:** a testing phase (10 hours) is mentioned; method not described. Production performance observed.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| pypdf 50k LOC Python → 18,413 LOC Go "in roughly 20 hours" (10 dev + 10 testing) | Measured (self-reported via vendor) | [Claude, Wiz](https://claude.com/customers/wiz) | B (vendor) |
| Baseline "2-3 human months" | Estimated | same | B (vendor) |
| "2x+ faster PDF processing in production" | Measured (self-reported, no method) | same | B (vendor) |
| fastText 20k LOC C++ → 5,434 LOC Go "in just two days", incl. Go assembly | Measured (self-reported via vendor) | same | B (vendor) |

**Measured (self-reported):** durations, LOC, production speed-up. **Estimated:** 2–3-month baseline. **Claimed / Predicted:** none beyond above.

## Cost

- Not published.

## Pitfalls and fixes

- None published. The large LOC reduction (50k → 18k; 20k → 5.4k) suggests either a subset of functionality was ported or substantial restructuring — scope equivalence is not shown (our inference, D).

## Our assessment

**Credibility.** Specific numbers and a production outcome, but vendor-hosted, no test strategy, and unclear feature parity given the LOC ratios.

**Conflicts of interest.** Strong: published by the model vendor.

**Transferable to a 3M-line multi-service Java modernization.**
- Self-contained libraries with clear inputs/outputs (parsers, classifiers) are the easiest cross-language targets — in a Java estate, look for such leaf libraries as early wins.
- The 50/50 split between development and testing time is a useful planning heuristic for agent-driven ports (D).
- Always verify feature parity when LOC shrinks sharply.

## Usable for

- **Book:** Ch 2 (small library-scale ports); Ch 12 (dev vs test time split).
- **Posts:** "50k → 18k lines: when a port shrinks, check what was left behind."
