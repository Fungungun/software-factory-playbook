<!-- status: draft | generated 2026-12-02 | needs author review -->

# Chapter 7. Coordination economics

Once a factory runs, two budgets bind it: tokens and human attention. Public data on the first is now good enough to reason with. The largest 2026 runs published their token counts, and they share one cost shape: agents spend most of their tokens *reading* (the repository, the docs, the test output, each other's work) and comparatively few writing. Coordination multiplies that reading. A multi-agent system costs about fifteen times the tokens of a chat; a team of agents in plan mode costs about seven times a single session. Public data on the second budget, human attention, says it is already the scarcer one, and that factories which ignore it oscillate between producing nothing and producing more than anyone can absorb. This chapter shows where the tokens go, what the public runs cost per session and per line, which levers move the bill, and how to govern a factory's output rate so that tokens turn into verified changes rather than rework. It closes with the one metric we recommend you track from day one: tokens per verified change.

## What you'll be able to do

- Read a factory's token bill and say where the money went: re-reading, caching, output, coordination, rework.
- Estimate token cost for a migration from the public anchors, and list what that estimate leaves out.
- Apply the cost levers that have public evidence: caching, context hygiene, sampled tests, model routing, and agent counts sized to verifiable work.
- Choose between shared state and message passing for agent coordination.
- Recognise governance oscillation (too many rules, then too much output) and run a rule budget and pace gates to avoid it.
- Define, instrument and report tokens per verified change.

## 7.1 Where the tokens go

### The public runs are dominated by input

Three large runs published enough to see the cost shape (Table 7.1). All figures are self-reported by the organisation that did the work, at API list prices.

**Table 7.1 — Token bills of public large runs**

| Run | Tokens | Cost | Output | Derived ratios (D, computed here) |
|---|---|---|---|---|
| Anthropic C compiler, Feb 2026 ([B](https://www.anthropic.com/engineering/building-c-compiler)) | ~2B input, 140M output | Just under $20,000 | ~100k lines of Rust; 16 agents; ~2,000 sessions; 2 weeks | Input:output ≈ 14:1; ≈ $10 per session; ≈ $0.20 per line; ≈ $625 per agent-week |
| Bun Zig→Rust, May 2026 ([B](https://bun.com/blog/bun-in-rust)) | 5.9B uncached input, 72B cached reads, 690M output | ~$165,000 | 535,496 lines of Zig → ~780k lines of Rust in 11 days | Input:output ≈ 113:1; cached share of input ≈ 92%; ≈ $0.31 per source line |
| GitHub Copilot runtime TS→Rust, Sep 2026 ([B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)) | ~136.3B total; 96.22% prompt-cache hit rate | ~$120,000 | 832,378 lines of production Rust over ~14.5 weeks | ≈ $0.14 per line |

For a smaller, older reference point, Syzygy ported Zopfli (~3,000 lines of C) to safe Rust for about $2,500 with late-2024 models, about $0.83 per line ([B](https://arxiv.org/abs/2412.14234)).

Two observations follow.

First, **reading dominates**. In the C-compiler run, every one of ~2,000 fresh sessions re-read enough of the repository, notes and test output to act; output was 7% of the token count. In Bun's run, output was under 1%. The work of an agent fleet is mostly comprehension, repeated for every session.

Second, **caching is what makes the bill tolerable**. Bun's 72B cached reads and GitHub's 96% cache hit rate mean that most of the re-reading was billed at the provider's discounted cached-input rate (check your provider's current price sheet; as of December 2026 cached reads are priced well below uncached input across the major vendors). A harness that breaks cache prefixes, for example by putting timestamps or random ordering at the top of the context, can multiply the bill without changing the work.

### Coordination multiplies the reading

Several sources quantify the multiplier:

- **Anthropic research system.** Single agents use about **4×** the tokens of chat; multi-agent systems about **15×**. Token usage alone explained about **80%** of performance variance on BrowseComp; token usage, tool calls and model choice together explained about 95% ([B](https://www.anthropic.com/engineering/multi-agent-research-system), 13 June 2025).
- **Claude Code agent teams.** "Agent teams use approximately 7x more tokens than standard sessions when teammates run in plan mode, because each teammate maintains its own context window and runs as a separate Claude instance" ([B](https://code.claude.com/docs/en/costs), as of December 2026). Agent teams are disabled by default.
- **Cursor.** Cursor reports "trillions of tokens" across its long-running experiments (a browser, an in-place framework migration, a Java language server, a Windows 7 emulator and a spreadsheet), without a per-project breakdown ([B](https://cursor.com/blog/scaling-agents), 14 January 2026).

Putting the public evidence together, coordination tokens go to five places (D, our synthesis):

1. **Duplicated context loading.** Every fresh worker re-reads the repository, the specs and the progress notes. This is the bulk of the 14:1 and 113:1 ratios.
2. **Re-running tests and reading their output.** Verbose test logs land in context. The C-compiler team found agents spending hours on full test runs and polluting context with output.
3. **Merge-conflict resolution.** Frequent in the C-compiler run; resolved by agents, at a token cost.
4. **Planning and judging cycles.** Planners re-read state to issue units; judges re-read evidence. These are the price of the hierarchy that Chapter 5 recommends, and usually worth it.
5. **Wasted work from collisions.** Sixteen agents on the same kernel bug, or twenty agents waiting on a lock with the throughput of two or three ([B](https://cursor.com/blog/scaling-agents)). Tokens spent on work that is then overwritten or discarded.

Add a sixth category the bills do not show: **rework from rejected or rolled-back output**. Tokens spent on a unit that fails verification, or that merges and is later reverted, buy nothing. Section 7.5 shows that this category can dwarf the others when governance fails.

> [AUTHOR NOTE: describe where tokens went in your own large Java modernization (share of reading vs writing, test output, build logs, conflict resolution), as orders of magnitude only, anonymized]

> [LAB TODO: instrument a factory run on a public Java codebase and break total tokens down by role (planner, implementer, reviewer, judge) and by category (initial context load, tool output, test logs, generation, retries, discarded units).]

## 7.2 What a session, a line and a developer-day cost

### Per session and per line

From Table 7.1, public large runs cost roughly **$0.14–0.31 per line** of migrated or generated code at API prices, and the C-compiler run about **$10 per session** (D, computed). These numbers are useful anchors and easy to misuse. Each run had a strong, pre-existing oracle: GCC and existing test suites for the compiler, a language-independent test suite with about a million assertions for Bun, 174,675 lines of end-to-end tests for GitHub. None of them is a multi-service legacy estate with weak tests.

A naive extrapolation to a 5M-line port gives roughly **$0.7–1.6M in tokens** (D). That figure excludes:

- building the oracle: characterization suites, differential harnesses, data reconciliation (Chapter 9);
- build and CI capacity: Anthropic's CI job volume rose **25×** in six months ([B](https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic)) (Chapter 8);
- human review, which the Bun and GitHub reports either do not cost or cost only as the lead engineer's time (about three developer-weeks for GitHub's port, plus a supporting team);
- stabilisation after merge (Bun's release came months after its 11-day merge);
- the size penalty: on RepoMod-Bench, agent success fell from 91.3% on repositories under 10K lines to 15.3% above 50K ([B](https://arxiv.org/abs/2602.22518)). Lower success means more attempts and more rework per verified line.

### Per developer-day

Day-to-day agent use is far cheaper than factory runs. As of December 2026, Claude Code's documentation gives an enterprise average of about **$13 per developer per active day** and **$150–250 per developer per month**, with costs "below $30 per active day for 90% of users" ([B](https://code.claude.com/docs/en/costs)). Use this as a floor for interactive use, not as a factory benchmark.

### A cautionary figure

Steve Yegge said his factory's "actual API credit usage is like 1.5 million a year" at full throttle. In the same interview he described 21 Claude Max subscriptions, about $5,000 a month in actual spend, and a factory that "wants me to spend 12,000 a month" ([B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) for the quotes, 24 November 2026). The $1.5M is list-price-equivalent usage under flat-rate subscriptions, internally inconsistent with the cash figures, and should not be used as a benchmark (D as a cost figure).

### Cost per agent-week vs engineer-week

On the C-compiler numbers, one agent-week cost about $625 in tokens (D, computed: $20,000 ÷ 16 agents ÷ 2 weeks). That is far below the loaded cost of an engineer-week. The comparison is misleading on its own, because the agent-week produced output that still needed the verification the author insists on, and the review-bottleneck data in Section 7.5 suggest that the human cost moves downstream rather than disappearing.

## 7.3 Levers that move the bill

Four levers have public evidence. A fifth, from benchmark audits, tells you what scaffolding is and is not for.

### Lever 1: Cache hit rate and context hygiene

Because input dominates, the cheapest token is one you do not re-send uncached. GitHub's 96.22% cache hit rate is the public benchmark to aim at. The C-compiler harness shows the hygiene that keeps context small and stable ([B](https://www.anthropic.com/engineering/building-c-compiler)):

- terse console output, with full logs written to files rather than to context;
- `ERROR` on the same line as its reason, so that `grep` finds it;
- precomputed summary statistics instead of raw output;
- README and progress files instead of long-lived memory.

Claude Code's cost documentation lists the same levers at product level (as of December 2026): clear context between tasks, match the model to the job, delegate verbose operations to sub-agents, move rarely needed instructions out of the always-loaded project file into on-demand skills, and reduce tool-server overhead ([B](https://code.claude.com/docs/en/costs)).

For Java builds specifically (D): Maven and Gradle produce very long logs. Wrap them so that the agent sees a short summary (modules built, tests run, failures with file and line), and the full log is a file path it can open if needed.

### Lever 2: Sampled tests in the inner loop

The C-compiler team gave each agent a deterministic `--fast` option that ran a **1% or 10%** sample of the test suite, to counter agents' "time blindness" ([B](https://www.anthropic.com/engineering/building-c-compiler)). The full suite ran at the gate. Sampling cuts both wall-clock and the tokens spent reading test output. Make the sample deterministic per agent (seeded by agent or unit id), so that different agents cover different tests and failures are reproducible. Chapter 8 covers test impact analysis, which is the principled version of the same idea.

### Lever 3: Model routing

Use expensive models where judgement matters and cheaper ones where volume does:

- Anthropic's research system used an Opus 4 lead with Sonnet 4 sub-agents and beat single-agent Opus 4 by 90.2% ([B](https://www.anthropic.com/engineering/multi-agent-research-system)).
- Cursor chose different models for planner and worker roles ([B](https://cursor.com/blog/scaling-agents)).
- Claude Code's documentation recommends Sonnet for agent-team teammates and small, self-contained team tasks ([B](https://code.claude.com/docs/en/costs), as of December 2026).

A routing table for a migration factory (D, our proposal):

| Role | Model class | Why |
|---|---|---|
| Planner, interface owner, judge | Frontier | Few calls, high leverage; errors propagate to every unit |
| Implementer on recipe residue, Tier 0–1 units | Mid-tier | High volume, strong oracle catches mistakes |
| Implementer on Tier 2 units | Frontier | Contracts, persistence, money; rework is expensive |
| Reviewers | Two different families | Diversity beats headcount for judgement ([B](https://arxiv.org/abs/2602.03794)) |
| Log summarisers, triage | Small | Mechanical; output is read by other agents |

Re-evaluate the table at every model release; the price and capability of each class moves quickly (Section 7.4).

### Lever 4: Size the fleet to verifiable work

Coordination benefit scales with the number of *independent, verifiable* units, not with the number of agents (Chapter 5). Agents beyond that number add re-reading, collisions and waiting, all of which cost tokens. Yang et al.'s finding that "2 diverse agents can match or exceed the performance of 16 homogeneous agents" ([B](https://arxiv.org/abs/2602.03794)) is also a cost finding: diversity is the cheaper lever for judgement-heavy roles. Chapter 5's rule (ready queue ≥ 2× writers; double only when verified throughput rises ≥ 1.5×) is the cost control as much as the throughput control.

### What scaffolding buys: cost, not capability

A variance decomposition of SWE-bench Pro V2 found that the task explained 32% of solve/fail variance, the model 2.7% and the **scaffold 0.3%**; "What the scaffold moves is the cost," with about a 2× spread in tokens per solved task across scaffolds ([B](https://arxiv.org/abs/2610.24206)). For factory design (D): judge harness changes mainly by their effect on tokens per verified change, not by small differences in pass rate on a benchmark.

## 7.4 Price trends and how to budget under them

Epoch AI found that the price to reach a fixed level of performance fell by **9× to 900× per year** across six benchmarks, with a **median of 50× per year**; the fastest drops were the most recent, which makes their persistence less certain ([B](https://epoch.ai/data-insights/llm-inference-price-trends), 12 March 2025). GPT-4-level performance on one benchmark became about 40× cheaper per year.

Yegge argues the opposite from the user's side: "Inference costs are not dropping the way that they should," and tokens are the next 18 months' constraint ([B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt) quote, D as forecast). Both can be true. The price of a *fixed* capability falls fast, but factories always run the *newest* capability, and they use more tokens per task as harnesses allow longer runs.

Budgeting rules that follow (D):

- **Budget in tokens per verified change, then convert to dollars.** Token consumption per unit is a property of your factory; price per token is a property of the market. Keeping them separate lets you see whether a cost change came from your process or your vendor.
- **Re-price quarterly.** A routing table set in one quarter is likely to be wrong two quarters later.
- **Do not defer a project waiting for cheaper tokens.** For a modernization, tokens are rarely the dominant cost (Section 7.2); the oracle, CI capacity and review are. Those do not get 50× cheaper per year.

## 7.5 Coordination design: shared state, messages and pace

### Shared state vs message passing

Anthropic's research system listed early multi-agent failure modes that are coordination costs in disguise: spawning 50 sub-agents for simple queries, endless searches, **excessive updates distracting other agents**, and duplicated work from vague briefs ([B](https://www.anthropic.com/engineering/multi-agent-research-system)). Every message an agent reads is a token cost and a distraction.

The public factories that scaled use **shared, versioned state** rather than conversation:

- The C-compiler run had no inter-agent messaging at all. The shared git upstream, lock files and progress notes were the only coordination channel ([B](https://www.anthropic.com/engineering/building-c-compiler)).
- Cursor's workers "don't coordinate with other workers"; planners communicate through tasks ([B](https://cursor.com/blog/scaling-agents)).
- Gas Town uses Beads, a versioned issue tracker, as the work ledger and shared memory ([B](https://yegge.ai/gastown)).

Cognition's counter-principle, "share full agent traces, not just individual messages" ([B/D](https://cognition.ai/blog/dont-build-multi-agents)), is not a contradiction. It argues that when one agent must act on another's decisions, a lossy summary is dangerous. The resolution (D) is to make the decisions themselves durable artefacts (interface documents, mapping documents, work units, evidence bundles) that any agent can read, rather than either chatty messages or full transcripts.

Decision rule (D):

| Coordination need | Mechanism |
|---|---|
| Who works on what | Work ledger with leased claims (Chapter 5) |
| What was decided about an interface or idiom | Versioned document owned by the interface owner |
| What a unit produced and why it is done | Evidence bundle (Chapter 6) |
| Urgent stop or reprioritisation | Planner changes unit states; no broadcast to workers |
| Free-form agent-to-agent chat | Avoid. If needed, budget it (messages per agent per day) |

### Governance oscillation: fences, floods and rollback

The clearest public failure of factory governance comes from Yegge's account of his own factory ([B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt), self-reported anecdote):

1. Post-mortem rulings accumulated into "four to 600 fences", after which "no moves became legal". The factory stopped.
2. A model proposed cutting to 14 fences plus a "trust reset". The factory then landed "230 to 300" features and fixes a day.
3. Players judged much of the new output "garbage". It had to be rolled back, and "hard human stops" were added.
4. His conclusion: "Coding's not the bottleneck anymore. The actual bottleneck is deciding what's important."

Read in token terms, the second and third steps are the expensive ones. Every token spent producing the rolled-back features bought negative value: the work had to be undone, and undoing it cost more tokens and human time. **Rollback is rework, and rework is the largest hidden line in a factory's bill** (D).

The same pattern shows up in industry telemetry. Faros reported that across 10,000+ developers in 2025, high-AI-adoption teams merged **98% more PRs** while PR review time rose **91%** ([B](https://www.faros.ai/blog/ai-productivity-paradox-report-2025), vendor telemetry). By April 2026, median time in review was up **441.5%** and incidents per PR up 242.7% ([B](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways)). By September 2026, the rise in PRs merged with no review had grown to **76.3%** (a relative rise, not a share) and time in QA was up 300.6% ([B](https://www.faros.ai/blog/ai-speed-trap-takeaways)). Shopify's CEO put the social version in one line: "The failure case now of lazy work is not lack of output, it's actually over output" ([B](https://fs.blog/knowledge-project-podcast/tobi-lutke-3/)). Google throttled its JUnit change generation so that reviewers were not overwhelmed ([B](https://arxiv.org/abs/2501.06972)).

No peer-reviewed, control-theoretic treatment of factory governance was found as of December 2026. The diagram below is our model (D) of the loop and of where the two controls in the next sections act.

```mermaid
flowchart LR
    G["Agents generate<br/>units"] --> Q["Review & verification<br/>queue"]
    Q --> M["Merged changes"]
    M --> F["Field feedback:<br/>reverts, incidents,<br/>user rejection"]
    F -- "post-mortem adds rules" --> RB["Rule set"]
    RB -- "too many rules:<br/>no legal moves" --> G
    PG["Pace gate:<br/>cap = measured review capacity"] -- "throttles" --> G
    Q -- "queue depth, age" --> PG
    BUD["Rule budget:<br/>max N, expiry, owner"] -- "prunes" --> RB
    F -- "rework rate" --> PG
```

The two failure states of the oscillation map onto the two feedback edges. Too many rules starve generation (Yegge's 400–600 fences). Too few, with no pace gate, flood the queue and the field (the 230–300 a day and the rollback). Stable operation needs both a **rule budget** that prunes the rule set and a **pace gate** that ties generation to the measured capacity to verify and absorb it.

### Rules on a budget

The reader's earlier notes proposed treating factory rules like a budgeted resource. A concrete version (D, thresholds are proposals):

- **Cap the active rule set.** Start with a hard cap (for example, 25 rules for the factory and 10 per role). Yegge's factory locked at 400–600 and restarted at 14; the right number is far nearer the second.
- **Every rule has an owner, an origin and an expiry.** Origin is the incident or post-mortem that created it. Default expiry is 90 days; renewal requires evidence that the rule fired and prevented a real defect in the period.
- **One in, one out at the cap.** Adding a rule at the cap requires retiring one.
- **Measure rule cost.** Log every time a rule blocks or modifies an agent action. A rule that blocks a large share of attempts (for example, more than 10%) is either catching a systemic problem that should be fixed upstream, or it is a fence that has become a wall.
- **Prefer structural controls to prose rules.** A write-protected path (Chapter 6) is one control that does not grow the prompt; a paragraph in a system prompt asking agents not to edit tests is a rule that costs tokens on every call and does not work reliably.

### Pace gates

A pace gate limits how much the factory generates to what the downstream stations can verify and absorb. Little's law gives the arithmetic: work in progress equals throughput times time in system. If reviewers can sign off R Tier-2 units a day, any generation rate above R grows the queue without bound, and queue age is what turns into stale, conflicting, rolled-back work (D).

Pace-gate rules (D, thresholds are proposals):

1. **Measure review capacity per tier** over a rolling two-week window: verified units per day, by tier.
2. **Cap issuance at about 80% of measured capacity** for tiers that require human sign-off, leaving slack for rework and flags.
3. **Stop issuing new units in a tier when the queue exceeds two days of capacity** or the oldest item exceeds a set age (for example, three working days). Planners switch agents to readers' work: analysis, oracle strengthening, janitor units.
4. **Gate scope, not only volume.** New features or behaviour changes not in the migration plan go to a human decision before any agent works on them. Yegge's rollback was overproduction of *features*; a migration factory's equivalent is "improvements" nobody asked for.
5. **Use observers first.** The reader's earlier notes, following Yegge, propose that the first agents on a new factory be read-only "technical program manager" agents that track, report and suggest. They cost little and produce the capacity measurements the pace gate needs.

> [AUTHOR NOTE: describe how agent output was paced against review capacity in your own large Java modernization, and what happened when it was not, anonymized]

## 7.6 The metric: tokens per verified change

### Why a new metric

Lines of code, PR counts and "percentage of code written by AI" all reward volume, and Section 7.5 shows that volume is where factories fail. The reader's earlier notes asked whether a public benchmark for "tokens per merged change" exists. **None was found** as of December 2026; the closest public data points are the runs in Table 7.1. We propose a stricter version that counts only changes that passed verification and survived.

### Definition

**Tokens per verified change (TPVC)** over a period is:

> TPVC = (all tokens consumed by all agents in the period) ÷ (verified changes in the period)

where:

- **All tokens** includes every role (planners, implementers, reviewers, judges, summarisers), every attempt, every discarded unit and every rollback, broken down into uncached input, cached input and output.
- A **verified change** is a work unit that (a) passed every gate for its risk tier under the completion-evidence contract (Chapter 6), (b) merged, and (c) was not reverted or implicated in a regression within a survival window (for example, 14 days for Tier 0–1 and 30 days for Tier 2).

Report it with three companions, because TPVC alone can be gamed by issuing trivial units:

| Metric | Formula | What it catches |
|---|---|---|
| Cost per verified change | TPVC × blended price, by tier | Vendor price changes; routing mistakes |
| Human minutes per verified change | Review + flag-handling + rework time ÷ verified changes | Cost pushed downstream to people |
| Rework rate | Tokens on rejected, reverted or discarded units ÷ all tokens | Governance oscillation; weak oracle |
| Cache hit rate | Cached input ÷ all input | Harness hygiene regressions |

Normalise by tier and by unit size class. A Tier 2 unit that ports a persistence layer is not comparable with a Tier 0 recipe fix-up.

### Instrumentation procedure

1. **Tag every model call** with unit id, role, attempt number and model. Most agent harnesses expose token usage per call; capture uncached input, cached input and output separately.
2. **Join to unit outcomes** from the judge's log: verified, rejected, flagged, merged, reverted (with dates).
3. **Close the survival window** before counting a change as verified. Report provisional TPVC weekly and final TPVC when the window closes.
4. **Attribute rollbacks.** When a merged unit is reverted, move it out of the verified count and add the revert's own tokens to the period.
5. **Publish a weekly table** by tier: verified changes, TPVC, cost per verified change, human minutes per verified change, rework rate, cache hit rate.
6. **Use it to decide.** Model routing changes, harness changes and agent-count changes should each be evaluated on TPVC and human minutes per verified change, ideally as an A/B split on comparable units. METR's experience suggests that with-and-without-AI trials are becoming impractical ([B](https://metr.org/blog/2026-02-24-uplift-update/)); within-pipeline comparisons of harness variants are what remain.

> [LAB TODO: report TPVC, human minutes per verified change and rework rate for a factory run on a public Java codebase, by tier, for at least two model-routing configurations.]

### A worked estimate

A worked example shows how the pieces combine. Every number below is an assumption for illustration (D), not a measurement:

| Item | Assumption | Result |
|---|---|---|
| Estate | 3M lines of Java; 60% handled by recipes, 40% by agents | 1.2M lines of agent work |
| Agent token cost per line | $0.14–0.31 from Table 7.1, ×2 for a weaker oracle and the size penalty | $0.28–0.62 per line |
| Agent token cost | 1.2M × $0.28–0.62 | ≈ $0.34–0.74M |
| Rework allowance | 25% of tokens on rejected or reverted units | ≈ +$0.08–0.19M |
| Token total | | ≈ $0.4–0.9M |
| Not included | Oracle construction, CI capacity (Chapter 8), human review and flag handling, stabilisation | Usually larger than the token total |

The lesson of the example is in the last row. For a legacy modernization, the token bill is likely to be the smallest of the major costs, and the one that falls fastest. Chapter 12 builds the full cost model.

> [AUTHOR NOTE: if appropriate, compare the order of magnitude of this estimate with your own experience of token versus human and infrastructure costs on a large Java modernization, anonymized and without exact figures]

## 7.7 Failure modes and fixes

| Failure mode | Detection | Fix |
|---|---|---|
| Re-reading explodes the bill | Input:output ratio rising; cache hit rate falling | Stable context prefixes; terse harness output; logs to files; fresh sessions with written notes |
| Test output floods context | Large tool-output share in token breakdown | Summarised build and test output; deterministic sampled tests in the inner loop |
| Frontier model used for everything | High cost per verified change on Tier 0–1 units | Routing table by role and tier; re-price quarterly |
| More agents, same verified output | TPVC rising with agent count; wait time > 20% | Size fleet to the ready queue (Chapter 5); invest in oracle slicing |
| Agents chatting | Messages per unit rising; duplicated work | Replace messages with ledger, documents and evidence bundles; budget messages |
| Over-fencing: nothing moves | Units blocked by rules; flag rate spikes; throughput near zero | Rule budget with expiry; prune to a small core; replace prose rules with structural controls |
| Flooding: output outruns review | Review queue > 2 days of capacity; rising no-review merges; rising reverts | Pace gate at ~80% of measured capacity; stop issuing when queue is deep |
| Rollback of overproduced work | Rework rate high; reverts cluster after a throughput spike | Scope gate for unplanned features; survival window in TPVC so the cost shows |
| Cost metric gamed with trivial units | TPVC falls while human minutes per change rise | Report TPVC by tier and size class, with companion metrics |

## Playbook: running the factory on a budget

1. **Instrument before scaling.** Tag every model call with unit, role, attempt and model; capture cached and uncached input and output separately.
2. **Set a context hygiene standard.** Stable prompt prefixes, summarised build output, logs to files, fresh sessions with progress notes. Target a cache hit rate in the 90s, as Bun and GitHub achieved.
3. **Write the routing table.** Frontier models for planning, interface ownership, judging and Tier 2 implementation; mid-tier for Tier 0–1 implementation; two families for review.
4. **Sample tests in the inner loop.** Deterministic per-agent 1–10% samples during development; the full oracle at the gate.
5. **Size the fleet to verifiable work.** Ready queue ≥ 2× writers; double only on evidence (Chapter 5).
6. **Coordinate through state.** A work ledger, versioned interface and mapping documents, and evidence bundles. No free-form agent chat without a budget.
7. **Start with observers.** Deploy read-only tracking agents first to measure review capacity per tier.
8. **Install the pace gate.** Cap issuance at ~80% of measured review capacity for human-gated tiers; stop issuing when the queue exceeds two days.
9. **Put rules on a budget.** Cap, owner, origin, 90-day expiry, one in one out; log every block.
10. **Report TPVC weekly**, by tier, with cost, human minutes, rework rate and cache hit rate. Decide routing, harness and fleet-size changes on these numbers.

## Key takeaways

- Agent fleets spend their tokens **reading**: about 14:1 input to output in the C-compiler run and about 113:1 in Bun's, with 92–96% of input served from cache in the large ports. Caching and context hygiene are first-order cost levers.
- Coordination multiplies cost: about **15×** chat for multi-agent systems and about **7×** a standard session for agent teams in plan mode.
- Public large runs cost about **$0.14–0.31 per line** in tokens. Those runs had strong oracles; the token bill excludes oracle building, CI, review and stabilisation, which usually cost more.
- Fixed-capability prices fall at a median **50× per year**, but factories run frontier models; budget in tokens per verified change and convert to dollars separately.
- Governance oscillates between **too many rules** (400–600 fences, nothing moves) and **too much output** (230–300 changes a day, rolled back as garbage). Rule budgets and pace gates tied to measured review capacity are the controls.
- Track **tokens per verified change**, with a survival window, alongside human minutes per verified change and rework rate. No public benchmark exists yet; yours will be the first data you can trust.

## Sources

- Anthropic, "Building a C compiler with a team of parallel Claudes", 5 Feb 2026 — https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, "How we built our multi-agent research system", 13 Jun 2025 — https://www.anthropic.com/engineering/multi-agent-research-system
- Anthropic, "Agentic coding is straining CI: here's how we scaled test impact analysis at Anthropic", 2026 — https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic
- Bun, "Rewriting Bun in Rust", 8 Jul 2026 — https://bun.com/blog/bun-in-rust
- Claude Code docs, costs — https://code.claude.com/docs/en/costs
- Cognition, "Don't Build Multi-Agents", 12 Jun 2025 — https://cognition.ai/blog/dont-build-multi-agents
- Cursor, "Scaling long-running autonomous coding", 14 Jan 2026 — https://cursor.com/blog/scaling-agents
- Epoch AI, "LLM inference price trends", 12 Mar 2025 — https://epoch.ai/data-insights/llm-inference-price-trends
- Faros AI, "AI Productivity Paradox Report 2025" — https://www.faros.ai/blog/ai-productivity-paradox-report-2025
- Faros AI, "AI Acceleration Whiplash" takeaways, 12 Apr 2026 — https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways
- Faros AI, "The Speed Trap" takeaways, 18 Sep 2026 — https://www.faros.ai/blog/ai-speed-trap-takeaways
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot", Sep 2026 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Google, "How is Google using AI for internal code migrations?", arXiv 2501.06972 — https://arxiv.org/abs/2501.06972
- Lütke on The Knowledge Project, transcript, Sep 2026 — https://fs.blog/knowledge-project-podcast/tobi-lutke-3/
- METR, "We are Changing our Developer Productivity Experiment Design", 24 Feb 2026 — https://metr.org/blog/2026-02-24-uplift-update/
- RepoMod-Bench, arXiv 2602.22518 — https://arxiv.org/abs/2602.22518
- Scaffold variance decomposition on SWE-bench Pro V2, arXiv 2610.24206 — https://arxiv.org/abs/2610.24206
- Software Engineering Daily #1980, Steve Yegge transcript, 24 Nov 2026 — https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Syzygy, arXiv 2412.14234 — https://arxiv.org/abs/2412.14234
- Yang et al., agent scaling via diversity, arXiv 2602.03794 — https://arxiv.org/abs/2602.03794
- Yegge, Gas Town — https://yegge.ai/gastown
