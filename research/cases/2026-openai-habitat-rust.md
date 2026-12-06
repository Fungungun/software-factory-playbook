**English** · [简体中文](2026-openai-habitat-rust.zh-CN.md) <!-- lang-switch -->

# OpenAI: Habitat online storage service, Python → Rust, by 2 engineers with Codex

Verification status: primary post read 2026-12-02 (notes file 02, Q7; Verification log row 31).

## Summary card

- **Source:** Jon Lee, Chaomin Yu, Ben Ries, "Rapidly scaling online storage to serve over 1 billion ChatGPT users" (part one), OpenAI, 11 Sep 2026 — https://openai.com/index/scaling-storage-one-billion-users-part-one/ . Critique: explainx — https://explainx.ai/blog/openai-habitat-python-rust-rewrite-two-engineers-2026 (C; likely AI-generated summary site). KB ID: none yet.
- **Evidence grade:** B (first-party post), self-reported; no method for the rewrite or the efficiency measurements.
- **Scale:** a production online storage service. Python peak: >20M requests/second. Habitat as a whole (incl. storage layer): >70M requests/second and 500 PB. **No LOC given.**
- **Migration:** cross-language: Python → Rust, "the entire service", Q2 2026.
- **Method:** "with just 2 engineers, Codex, and GPT‑5.5". No orchestration detail.
- **Verification method:** **not described** ("We plan to share more learnings in a future blog").

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| Entire service rewritten in Rust in Q2 2026 by 2 engineers with Codex | Claimed (no LOC, no duration beyond "Q2") | [OpenAI, 11 Sep 2026](https://openai.com/index/scaling-storage-one-billion-users-part-one/) | B |
| Rust service handles 95% of production requests | **Measured** (self-reported, no method) | same | B |
| 6x more CPU-efficient, 15x more memory-efficient than the Python version; "significantly lower average and tail latencies" | **Measured** (self-reported, no method; latency not quantified) | same | B |
| >20M rps at Python's peak vs >70M rps / 500 PB for Habitat overall | Measured (different scopes — earlier "conflict" resolved) | same | B |
| "no independent verification" | Critique | [explainx](https://explainx.ai/blog/openai-habitat-python-rust-rewrite-two-engineers-2026) | C |

**Measured (self-reported):** traffic share, CPU/memory ratios. **Estimated:** none. **Claimed:** 2 engineers, entire service. **Predicted:** none.

## Cost

- No token or engineering-hour figures. Human input: 2 engineers over (at most) a quarter.

## Pitfalls and fixes

- None published.

## Our assessment

**Credibility.** The production outcome (95% of traffic on Rust, big efficiency gains) is a strong signal that the rewrite works in production. But we do not know codebase size, test strategy, rollout method, or incidents. Python → Rust efficiency gains mostly reflect the language/runtime change, not AI.

**Conflicts of interest.** Strong: OpenAI sells Codex and GPT‑5.5 and names them.

**Transferable to a 3M-line multi-service Java modernization.**
- Shows that a **single, well-bounded service** can be rewritten by a very small team with agents and cut over gradually (95% traffic implies a traffic-split rollout). This is the "one service at a time" unit for a multi-service estate.
- Efficiency gains of this size are not expected for Java → modern Java; do not borrow the 6x/15x as a business case.
- We should wait for the promised follow-up before citing the method.

## Usable for

- **Book:** Ch 2 (production cutover evidence, thin method); Ch 11 (traffic-split cutover at 95%).
- **Posts:** "Two engineers, one service, no method: what Habitat does and doesn't tell us."
