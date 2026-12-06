**English** · [简体中文](positioning.zh-CN.md) <!-- lang-switch -->

# Positioning

## In one sentence

Help engineering teams use AI software factories to reliably rebuild large, old, tangled systems as modern ones — and prove that the rebuilt system is correct.

## Background (as of late 2026)

- Many companies are doing the same thing: decades-old systems with millions of lines of code and hundreds of intertwined services that need to move to containers, Kubernetes, the cloud, PostgreSQL, or a new language (Java/C++ → Rust, etc.).
- Doing it purely by hand is extremely expensive: a hundred people working for a year may still not finish.
- Almost every visible industry case is taking the AI software factory route: hundreds of agents in parallel (for example, cloud agents plus a large fleet of workstations). Several cases have already shown it can work.
- **But there is no systematic methodology.** The problems the industry keeps hitting — all of which we have also hit on a large frontline project:
  1. **Information overload**: agent output far exceeds what humans can digest.
  2. **Coordination overhead**: agents contend for resources and synchronize with each other; a large share of tokens goes into synchronization, and output does not match cost.
  3. **Weak control signals**: without clear, machine-verifiable completion criteria, agents overclaim or even fabricate results.
  4. **Infrastructure bottlenecks**: builds, unit tests, integration tests and CI/CD cannot keep up with agent output; this needs dedicated infra capability.

## Core thesis

1. This is one of the main storylines of the software industry over the next 1–2 years.
2. Today's methodology (slicing, orchestration, verification, infra) is essentially **a harness built around model capability**.
3. Much of that harness may be absorbed by the models within 6–12 months, ending up as "one sentence: rewrite this project in Rust".
4. But **"how do you prove the rebuilt system is correct"** will not go away; it will only matter more. Verification, equivalence and risk control are the long-term moat.

## Two layers of content

| Layer | Content | Lifespan |
|---|---|---|
| Durable layer | Verification and equivalence, dependency graphs and slicing, control-signal design, migration risk and rollback, organization and roles, economics framework | Years |
| Time-sensitive layer | Specific tool usage, orchestration techniques, measured costs, tracking model capability | Months; dated and updated regularly |

The process of "harness absorption" by the models is itself tracked as an ongoing storyline.

## Channels

- **Book**: English first, then a Chinese edition. The depth of a classic reference "black book".
- **X**: dense insight posts and threads, to test which ideas resonate.
- **YouTube**: tutorials, hands-on demos, talking head.
- **TikTok / short video**: clips cut from long videos; one point explained thoroughly.
- **LinkedIn / blog**: long-form, aimed at engineering managers and decision-makers.

## Sources of credibility

1. Reproducible hands-on work on public projects (`lab/`) — the core.
2. Experience from a large frontline project (anonymized).
3. Systematic research into industry cases (`research/`).
