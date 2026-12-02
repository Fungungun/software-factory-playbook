# Book Outline (working draft)

Working title: **The Software Factory: Rebuilding Legacy Systems with AI Agents**

Audience: senior engineers, architects and engineering leaders who own a large legacy codebase and are being asked to "modernize it with AI".

Thesis (from the literature review, `research/literature-review/reports/`): **verification, not generation, now gates legacy modernization.** Agents can write most of a large migration, but only when there is an executable oracle they cannot change. Model progress absorbs prompt and planning scaffolding; it does not absorb the oracle, the spec, the build/CI control plane, or output governance. Being "AI-ready" means being verifiable.

Promise: after reading, you can plan, run, verify and cost a factory-driven modernization of a multi-million-line system — and know where it breaks.

---

## Part I — Why now

1. **The legacy wall.** Why decades-old, multi-million-line systems resist human-only rewrites. What a 100-person, 1-year effort typically fails on.
2. **The field so far.** Public case studies of AI-driven migrations: what was attempted, what was claimed, what was actually shown. (Evidence-graded.)

## Part II — Understanding the system before touching it

3. **Mapping the territory.** Dependency graphs, service boundaries, dead code, hidden coupling (shared DB tables, config, runtime reflection).
4. **Recovering intent.** Extracting specs and behavior from code, tests, logs and production traffic. Turning tacit knowledge into machine-checkable contracts.

## Part III — Building the factory

5. **Factory architecture.** Planner / worker / verifier roles, work-unit design, how to slice a tangled codebase into units agents can finish.
6. **Control signals.** Why agents overclaim and how to make "done" machine-verifiable. Gates, evidence requirements, adversarial verifiers.
7. **Coordination economics.** Where tokens actually go. Reducing agent-to-agent sync overhead. Shared state vs. message passing.
8. **The infrastructure bottleneck.** Build, test and CI capacity as the real limit. Incremental builds, test impact analysis, caching, dedicated infra team.

## Part IV — Proving it works

9. **Verification and equivalence.** Differential testing, golden tests, traffic replay, shadow deployments, data migration verification.
10. **Humans in the loop.** Information overload and how to design review: what humans should see, decide and sign off.

## Part V — Running it for real

11. **Cutover and risk.** Strangler patterns, rollback, incremental delivery under a factory.
12. **The economics.** Cost model: tokens, compute, build infra, human time. When it pays off, when it doesn't.
13. **Organizing the team.** New roles: factory architect, verification engineer, infra owner.

## Part VI — What's next

14. **When the harness dissolves into the model.** Tracking which of today's techniques models absorb, and what remains essential.

## Appendices

- A. Checklists and templates (work-unit spec, verification gate, cost tracker)
- B. Lab reports from public-codebase experiments
- C. Glossary
