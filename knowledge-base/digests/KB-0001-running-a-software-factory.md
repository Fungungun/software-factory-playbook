**English** · [简体中文](KB-0001-running-a-software-factory.zh-CN.md) <!-- lang-switch -->

# KB-0001: Running a Software Factory: Agents, Builds, Verification and Governance

- Original: private notes, not in the public repository
- Source: the user's own research notes (Claude Doc, 2026-11-29), consolidating 4 inputs
- Type: internal note (secondary synthesis)
- Topic tags: `factory-architecture` `multi-agent` `build-infra` `verification` `governance` `token-economics` `legacy-modernization`

## In one sentence

Once code is cheap, a software factory's capacity is set by everything other than code: shared physical resources, verification and integration, governance and pacing, and organizational design — throughput is set by the slowest station.

## Key points

1. **Four classes of constraint**: shared resources (builds, caches, disk, memory, ports, test environments); verification and integration (generation outpaces review/CI/merging/release); governance and pacing (rules pile up until the factory locks up vs. removing rules leads to overproduction); organizational design (persistent roles, permissions, handoffs, a human owner for every output).
2. **The value of multi-agent is not just speed**: context isolation, independent verification, least privilege, cost savings from mixing models, Best-of-N, fault isolation, SDLC gates and auditability. Costs: information lost at handoffs, several times the token cost, harder debugging, coordination overhead.
3. **Design rules**: reading and verification can be parallelized freely; writing must be single-threaded or split by module ownership, with interfaces fixed first; hand off structured artifacts along with the reasoning behind decisions; architectural decisions have exactly one owner agent.
4. **Verification ladder** (cheapest to strongest): static checks → tests written independently of the implementation (equivalence tests derived from the spec or from legacy behaviour) → property-based testing / fuzzing → explicit state machines → formal models (TLA+) → cross-model review. Choose the level by risk.
5. **Integration at scale**: merge queues, small PRs with attached evidence, CI capacity that scales with the number of agents, test results cached by input, risk-tiered gates, load-testing the code host and CI ahead of time.
6. **Governance countermeasures**: rules with budgets and expiry dates, pace gates (daily message budgets, word limits), role charters, treating observability as a production system, evidence over claims, model routing and per-task token budgets, and starting with a read-only TPM/observer agent.
7. **Structure for legacy modernization**: parallel module analysts extract behavioural specs → a single architect agent fixes the interfaces → parallel implementation per module → an independent test agent generates equivalence tests from legacy behaviour.
8. **Build and dependency storage**: see KB-0002.

## Quotable claims

| Claim | Source | Evidence grade | Notes |
|---|---|---|---|
| Yegge's factory has about 18–20 persistent named roles, with him as CEO | SE Daily #1980 (2026-11-24), first-hand interview | B | First-hand podcast; transcript needs checking |
| After rules grew to 400–600 "guardrails" the factory locked up; after resetting to 14 it produced about 300 changes a day, including unwanted features | Same as above | B | Good material: illustrates the "oscillation" problem |
| With the gates removed, a 512GB Mac Studio couldn't cope and builds moved to cloud VMs | Same as above | B | |
| Full-load API-equivalent cost of about $1.5M/year | Same as above | B/C | Estimate |
| The first AI employees should be TPM agents that only observe, report and advise | Same as above | B | Opinion |
| Shopify's internal source repository system was rewritten over a weekend because the PR merge rate rose to 10–100× its historical level | BigGo Finance's retelling of an interview with Lütke (2026-11-22) | C | **Second-hand aggregator retelling**; need to find the original David Senra interview |
| The core skill shifts from writing code to "verification engineering" | Same as above | C | Needs tracing to the original interview |
| Four steps to rebuild: explicit state machine → TLA+ model → security scan → rebuild in a safer language and verify against the spec | Same as above | C | Critical to this book's methodology; must be traced to the original |
| Within 6–12 months most human-written production code will be replaced; each rewrite costs about $2,000 in tokens; near bug-free, up to 100× faster | Same as above | D | Prediction; treat as a testable claim, not a baseline |
| Yegge estimates organizations need 18–24 months to adapt to agent colleagues | SE Daily #1980 | C | Prediction |

## Concepts and entities

Software factory, persistent role seats, Beads (a versioned issue tracker + knowledge graph), tmux, oscillation (lock-up ↔ overproduction), trust reset, pace gate, verification engineering, verification ladder, merge queue, risk-tiered gates, TPM agent, model routing, tokens per merged change. People: Steve Yegge, Tobi Lütke, David Senra, Kevin Ball.

## Can be used for

- Book: Chapter 5 (factory architecture), Chapter 6 (control signals), Chapter 7 (coordination economics), Chapter 8 (infrastructure), Chapter 9 (verification), Chapter 10 (human in the loop), Chapter 13 (organization)
- Post topics:
  - "Once code is cheap, where is the bottleneck?" — the four classes of constraint
  - Yegge's 600 rules → 14 rules → 300 changes a day: the factory oscillation problem
  - The verification ladder: choose verification strength by risk
  - 7 real benefits of multi-agent (and speed isn't one of them)

## To verify / to trace

- [ ] Find the original David Senra × Tobi Lütke interview and check every Lütke quote (so far only an aggregator's retelling)
- [ ] Read the SE Daily #1980 transcript and check Yegge's numbers
- [ ] The original text of Shopify's 2025 AI usage memo
- [ ] Is there a public industry benchmark for "tokens per merged change"?
- [ ] Is there existing research on the oscillation problem from a control-theory / queueing-theory angle?

## Verification update (2026-12-02)

Summary of key corrections:
- Yegge's numbers (18–20 seats, 400–600 → 14 guardrails, 230–300 changes/day, 18 months to two years) have been verified against the SE Daily #1980 transcript (B); the overproduced features were judged "garbage" and rolled back.
- The 512GB Mac Studio claim is **unverified**.
- The ~$1.5M/year figure is usage converted at API list prices; in the same interview actual spend was about $5,000–12,000/month, so it **cannot be used as a cost baseline** (D).
- Lütke (David Senra interview transcript, 2026-11-22, upgraded to B): "10–100×" refers to the PR merge **rate**; he himself called the "weekend rewrite" a figure of speech; "verification engineering" and the four-step method are verified; "6–12 months" is an industry-wide prediction made in a cybersecurity context; "$2,000" refers to a hypothetical Rust rewrite of a database layer, not the cost of every rewrite.
- The verification ladder needs three more rungs: differential testing / dual-run against the legacy system + data reconciliation; held-out tests + mutation analysis of the tests themselves; human review of specs / theorem statements.

Some claims on this card have been verified or corrected against primary sources; see Appendix A of the literature review:
`research/literature-review/reports/AI software factories for legacy modernization.md` → "Appendix A. Corrections and updates to the reader's prior notes".
The review takes precedence; the original table above is kept as a historical record.
