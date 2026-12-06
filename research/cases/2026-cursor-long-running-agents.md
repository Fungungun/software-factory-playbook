**English** · [简体中文](2026-cursor-long-running-agents.zh-CN.md) <!-- lang-switch -->

# Cursor: long-running autonomous agents — FastRender browser, Solid→React migration and other runs

Verification status: primary post fetched 2026-12-02; Willison's hands-on check read (notes file 03, Verification log rows 5–6). Follow-up posts confirmed to exist but not read.

## Summary card

- **Source:**
  - Wilson Lin, "Scaling long-running autonomous coding", Cursor blog, 14 Jan 2026 — https://cursor.com/blog/scaling-agents
  - Simon Willison, 19 Jan 2026 — https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/ (C, independent hands-on)
  - Fortune, 23 Jan 2026 — https://fortune.com/2026/01/23/cursor-built-web-browser-with-swarm-ai-agents-powered-openai/ (C); Gigazine, 20 Jan 2026 — https://gigazine.net/gsc_news/en/20260120-cursor-scaling-agents (C)
  - Follow-ups (not read): https://cursor.com/blog/self-driving-codebases ; https://cursor.com/blog/long-running-agents
  - KB ID: none yet
- **Evidence grade:** B (first-party), with an independent C-grade hands-on check of the browser.
- **Scale:** browser: >1M LOC across 1,000 files in close to a week; hundreds of concurrent workers. Other runs: Solid→React (+266K/−193K, >3 weeks); Java LSP (7.4K commits, 550K LOC), Windows 7 emulator (14.6K commits, 1.2M LOC), Excel (12K commits, 1.6M LOC) — still running at time of post.
- **Migration:** mostly greenfield; one in-place framework migration (Solid → React, Cursor's own codebase); one Rust rewrite of video rendering.
- **Method:** evolved through three designs: (1) flat agents coordinating via a shared file with locks; (2) optimistic concurrency control; (3) **hierarchy**: planners (recursively spawning sub-planners) → workers (claim a task, ignore others, push) → a judge at the end of each cycle; next iteration starts fresh. An integrator role was built and removed. Different models per role.
- **Verification method:** CI and judge agent; Solid→React "passing CI but still needs careful review". No behavioural oracle described for the browser beyond rendering.

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| Flat locking: "Twenty agents would slow down to the effective throughput of two or three" | **Measured** (self-reported) | [Cursor, 14 Jan 2026](https://cursor.com/blog/scaling-agents) | B |
| OCC without hierarchy: agents became "risk-averse", avoided hard tasks | Measured (qualitative) | same | B |
| Integrator removed — "it created more bottlenecks than it solved"; hundreds of workers pushed to one branch "with minimal conflicts" | Measured (qualitative) | same | B |
| Browser: "over 1 million lines of code across 1,000 files", ran "close to a week" | **Measured** (output volume) | same | B |
| Solid→React in-place migration: +266K/−193K edits over >3 weeks; passing CI; "still needs careful review" | Measured (volume); quality unverified | same | B |
| Video-rendering Rust rewrite 25x faster, merged | Measured (self-reported) | same | B |
| Java LSP 7.4K commits / 550K LOC; Win7 emulator 14.6K / 1.2M; Excel 12K / 1.6M (in progress) | Measured (volume) | same | B |
| "trillions of tokens" deployed across all experiments (not browser alone) | Measured (unspecific) | same | B |
| GPT-5.2 "much better at extended autonomous work"; Opus 4.5 "tends to stop earlier and take shortcuts"; "The prompts matter more" than harness/model | Claimed (observations) | same | B |
| At announcement CI was failing and no build instructions existed; fixed within ~24h; Willison built it: pages "legible and … mostly correct" with "very obvious rendering glitches" | Measured by a third party (hands-on) | [Willison, 19 Jan 2026](https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/) | C |
| "much code adapted from existing crates" | Claimed by critics — **unconfirmed** | — | — |
| "Planners should wake up when their tasks complete" | **Predicted / future work**, not implemented | [Cursor](https://cursor.com/blog/scaling-agents) | B quote / D forecast |

## Cost

- No per-project token or dollar cost; "trillions of tokens" across experiments. Fortune flags the cost of hundreds of long-running agents as a caveat (C).

## Pitfalls and fixes

- Lock contention, forgotten locks, agents failing while holding locks → drop locks; use hierarchy.
- Risk-aversion under OCC → planners assign hard tasks explicitly.
- Central integrator as bottleneck → removed; workers resolve their own conflicts.
- Drift and tunnel vision; agents "occasionally run for far too long" → periodic fresh starts.
- Output volume ≠ quality: browser shipped with failing CI.

## Our assessment

**Credibility.** The coordination findings (20→2–3, risk-aversion, integrator removal) are credible and specific. Output volumes are real but say little about quality; LOC is the wrong metric for a browser. The migration evidence (Solid→React) explicitly still needs review.

**Conflicts of interest.** Strong: Cursor sells the agent platform; the run used OpenAI models (Fortune).

**Transferable to a 3M-line multi-service Java modernization.**
- **Planner → sub-planner → worker → judge**, with fresh restarts, is a sensible default topology; avoid shared-file locking and central integrators.
- Use per-role model choice (strong planner/judge, cheaper workers) — a cost lever.
- Treat "passing CI" as necessary, not sufficient (Solid→React caveat); add behavioural oracles.
- Do not use LOC/commit counts as progress metrics; use "units passing the differential gate".

## Usable for

- **Book:** Ch 5 (hierarchy, why flat fails); Ch 7 (lock contention numbers); Ch 6 (judge, fresh restarts); Ch 2 (1M-LOC browser as hype vs reality).
- **Posts:** "20 agents, throughput of 3: why flat agent swarms fail"; "Kill the integrator"; "A million lines that didn't build: LOC is not progress."
