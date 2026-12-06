**English** · [简体中文](2026-stripe-minions-scala-to-java.zh-CN.md) <!-- lang-switch -->

# Stripe: "Minions" one-shot coding agents (1,300+ merged PRs/week) and a Scala → Java migration with Claude Code

Verification status: both Stripe "Minions" posts and the Claude customer page read 2026-12-02 (notes file 02, Q6; Verification log rows 37, 39). Publication dates of these pages were not recorded in the notes; figures are **[as of 2026-12-02]**.

## Summary card

- **Source:**
  - Stripe, "Minions: Stripe's one-shot end-to-end coding agents" (Part 1) — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents
  - Part 2 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
  - Anthropic customer story, Stripe — https://claude.com/customers/stripe
  - Port's "software factory" page about Stripe — https://software-factories.port.io/stripe (C, third-party marketing)
  - KB ID: none yet
- **Evidence grade:** B (Stripe's own engineering blog) for Minions; B as vendor claim for the Claude page.
- **Scale:** >1,300 merged PRs per week from Minions; Claude Code deployed to 1,370 engineers; Scala→Java: 10,000 lines.
- **Migration:** (1) Minions: general tasks, **not specifically migrations**; (2) a 10k-line Scala → Java migration.
- **Method:** Minions are "fully unattended and built to one-shot tasks", orchestrated by **"blueprints"** — "workflows defined in code" that "combine the determinism of workflows with agents' flexibility", with agent nodes such as "Implement task" and "Fix CI failures".
- **Verification method:** CI + human review of every Minion PR ("while they're human-reviewed, they contain no human-written code").

## Results

| Figure | Type | Source (date) | Grade |
|---|---|---|---|
| "Over a thousand pull requests merged each week… completely minion-produced", human-reviewed, "no human-written code" | **Measured** (self-reported) | [Stripe Part 1](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents) | B |
| "Over 1,300 Stripe pull requests (up from 1,000 as of Part 1) merged each week" | **Measured** (self-reported) | [Stripe Part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2) | B |
| "Migrated 10,000 lines of Scala to Java in four days" | Measured (self-reported, via vendor) | [Claude, Stripe](https://claude.com/customers/stripe) | B (vendor) |
| "estimated at ten engineering weeks without AI assistance" | Estimated (baseline) | same | B (vendor) |
| Claude Code deployed to 1,370 engineers | Claimed | same | B (vendor) |
| "the team hasn't isolated metrics attributable to any single AI assistant" | Caveat on the page itself | same | B |

**Measured:** weekly merged Minion PRs; 4 days for 10k lines. **Estimated:** 10-week baseline. **Claimed:** deployment size. **Predicted:** none.

## Cost

- Not published.

## Pitfalls and fixes

- Blueprints exist precisely because unconstrained agents are unreliable for one-shot tasks: deterministic workflow skeleton, agent nodes only where flexibility is needed.
- No PR-level defect or revert rate published.

## Our assessment

**Credibility.** Minions numbers are first-party and specific, but they measure volume of merged PRs, not task difficulty or defects. The Scala→Java figure is small-scale (10k lines) and the vendor page itself admits attribution is not isolated.

**Conflicts of interest.** Minions: low (in-house tool). Claude page: strong (vendor).

**Transferable to a 3M-line multi-service Java modernization.**
- **Blueprint pattern** (code-defined workflow with agent nodes: implement → run CI → fix CI failures → open PR) is the right granularity for a factory's work-unit runner. Deterministic steps should be code, not prompts.
- One-shot, unattended PRs with mandatory human review is a workable operating model at >1,000 PRs/week — but review load must be planned (see Google, Shopify).
- Scala→Java (JVM→JVM) at 10k lines in days is a data point for small cross-language moves inside a JVM estate.

## Usable for

- **Book:** Ch 5 (blueprints: deterministic workflow + agent nodes); Ch 10 (human review at 1,300 PRs/week); Ch 2.
- **Posts:** "Blueprints: why Stripe's agents run inside code-defined workflows"; "1,300 PRs a week — who reviews them?"
