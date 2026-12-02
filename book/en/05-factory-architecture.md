<!-- status: draft | generated 2026-12-02 | needs author review -->

# Chapter 5. Factory architecture

A software factory is not "many agents". It is a set of roles, a way of cutting work into units, and a set of rules about who may write what, when and against which verdict. In 2025 and 2026 the public record filled with large runs: a C compiler built by sixteen agents, a browser written by hundreds, two production runtimes ported to Rust, and a framework upgrade across 180 microservices. Their topologies differ, but they agree on a few structural facts. Parallel *reading* and *verifying* are cheap and safe. Parallel *writing* is dangerous unless each writer owns its own slice and that slice has its own pass/fail signal. Flat peer coordination collapses under contention. Hierarchies with a separate judge work better, and central integrators become bottlenecks. Bulk patterns belong to deterministic tools, and agents earn their tokens on the long tail. This chapter turns those facts into an architecture you can build for a large Java estate, and it marks the places where the evidence is still thin.

## What you'll be able to do

- Choose a factory topology (flat, optimistic, hierarchical or orchestrator-free) and explain why, using the public evidence on contention and error propagation.
- Define a work unit so that agents can finish it: one writer, one independent verdict, a bounded blast radius.
- Decide when to add agents and when adding agents will slow you down.
- Split a migration into a deterministic bulk layer (codemods such as OpenRewrite) and an agent layer for the long tail.
- Lay out a five-role pipeline for Java modernization (analysts, interface owner, implementers, equivalence tester, cross-model reviewer) with a planner and judge around it.
- Recognise the common architectural failure modes and apply the known fixes.

## 5.1 The one rule that survives every topology: writes stay single-threaded

The most useful sentence in the 2026 literature on multi-agent coding comes from Cognition, which builds Devin. A year after arguing against multi-agent designs, it reported that multi-agent systems "work best today when writes stay single-threaded and the additional agents contribute intelligence rather than actions" ([B](https://cognition.ai/blog/multi-agents-working), 22 April 2026). The same post says that "most of the sexy ideas" in parallel-writer swarms "still don't see meaningful adoption".

The reasoning goes back to Cognition's June 2025 essay, which set out two principles: "Share context, and share full agent traces, not just individual messages," and "Actions carry implicit decisions, and conflicting decisions carry bad results" ([B/D](https://cognition.ai/blog/dont-build-multi-agents), 12 June 2025). Its example is small and memorable. Two sub-agents were asked to build parts of a Flappy Bird clone. One produced a Super-Mario-style background, the other a bird that did not match, because neither saw the other's decisions.

A legacy modernization has the same problem at much larger scale. Every edit embeds decisions: which exception type to throw, how to map a `java.util.Date` to `java.time`, whether a DAO method keeps its transaction boundary. Two writers on the same slice will make different decisions, and the conflict will not surface as a merge conflict. It will surface weeks later as a behavioural difference.

The rule this chapter builds on is therefore:

> **Many readers, many verifiers, one writer per slice.**

Everything else, including the hierarchy, the judge, the worktrees and the codemods, is machinery for keeping that rule true while running many agents at once.

## 5.2 Four topologies and what happened to each

Four topologies have public, first-party evidence behind them. They are summarised in Table 5.1 and discussed below.

**Table 5.1 — Topologies with public evidence (as of December 2026)**

| Topology | Who ran it | Coordination mechanism | What happened |
|---|---|---|---|
| Flat peers with locks | Cursor, early 2026 | Shared file with a lock | 20 agents → throughput of 2–3 |
| Flat peers, optimistic concurrency | Cursor, early 2026 | No locks; conflicts detected at write | Simpler, but agents became "risk-averse" |
| Hierarchy: planner → sub-planner → worker → judge | Cursor, Jan 2026 | Planners create tasks; workers ignore each other; judge per cycle | Ran for about a week; >1M lines for a browser |
| Orchestrator-free, lock files + shared upstream | Anthropic C compiler, Feb 2026 | Task lock = file in `current_tasks/`; git sync | 16 agents, ~100k lines, builds Linux 6.9 |
| Sharded workflows with implementer/reviewer split | Bun, May 2026 | 4 shards × 16 agents, worktree per shard | ~535k lines of Zig ported in 11 days to merge |

### Flat peers with locks: contention eats the parallelism

Cursor's January 2026 write-up is the clearest public measurement of coordination failure ([B](https://cursor.com/blog/scaling-agents), 14 January 2026). Its first design let agents coordinate as peers through a shared file guarded by a lock. Agents "would hold locks for too long, or forget to release them entirely." Some failed while holding a lock, re-acquired locks they already held, or wrote the file without taking the lock. The post continues: "Even when locking worked correctly, it became a bottleneck. Twenty agents would slow down to the effective throughput of two or three, with most time spent waiting."

That is a loss of roughly 85–90% of nominal capacity, caused entirely by coordination. It is the number to remember when someone proposes "just add more agents".

### Optimistic concurrency: agents stop taking risks

Cursor's second design removed locks and used optimistic concurrency control. It was "simpler and more robust", but "with no hierarchy, agents became risk-averse". They avoided hard tasks and made small, safe changes, and the work churned without progress (same source). The lesson is subtle. When every agent can see that any large change may conflict, and nobody owns the hard problems, the locally rational choice is to do something small. Someone has to *assign* hard work.

### Hierarchy with a judge: the configuration that scaled

Cursor's third design is the one it kept:

- **Planners** "continuously explore the codebase and create tasks. They can spawn sub-planners for specific areas, making planning itself parallel and recursive."
- **Workers** claim a task, "don't coordinate with other workers", grind until done and push.
- A **judge** agent at the end of each cycle decides whether to continue, and "the next iteration would start fresh."

Two further details matter for architecture. Cursor built an **integrator** role for quality control and conflict resolution and then removed it, because "it created more bottlenecks than it solved." Workers resolved their own conflicts, and hundreds of them pushed "to the same branch with minimal conflicts." And "we still need periodic fresh starts to combat drift and tunnel vision"; agents "occasionally run for far too long" ([B](https://cursor.com/blog/scaling-agents)).

Cursor also chose different models for different roles. As of January 2026 it found GPT-5.2 "much better at extended autonomous work", Opus 4.5 inclined to "stop earlier and take shortcuts", and GPT-5.2 a better planner than GPT-5.1-Codex. Treat these as dated observations, not rankings. The durable point is that planner, worker and judge are different jobs, and they may warrant different models (Chapter 7 covers the cost side).

The output was large: a browser of "over 1 million lines of code across 1,000 files" in close to a week, plus an in-place Solid→React migration of Cursor's own codebase (+266K/−193K lines over three weeks) that was "passing CI" but "still needs careful review". Output volume is not quality. When the browser was announced its CI was failing and the repository had no build instructions. Both were fixed within about a day, and an independent build found pages "legible and … mostly correct" with "very obvious rendering glitches" ([C](https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/), 19 January 2026).

### No orchestrator at all: lock files and a shared upstream

The Anthropic C-compiler run shows that a hierarchy is not the only option when the oracle is strong ([B](https://www.anthropic.com/engineering/building-c-compiler), 5 February 2026). Sixteen agents (Claude Opus 4.6) ran with no orchestrator and no inter-agent messaging:

- Each agent ran a `while true` loop that started a fresh Claude Code session in its own **Docker container**.
- A bare upstream git repository was mounted at `/upstream`; each agent cloned it into `/workspace`.
- A task was claimed by writing a **lock file** in `current_tasks/`. If git sync collided, the second agent picked another task.
- The lock was released after the push. Merge conflicts were frequent, and "Claude generally resolved" them.
- README and progress files replaced memory between sessions.

This worked because the test suite supplied a constant stream of *independent* failing tests, each of which was a natural task. It stopped working when that stopped being true (Section 5.4). The run also used standing **janitor roles** alongside feature workers: deduplication, performance, code-generation quality, Rust code critique and documentation.

### Shards and an implementer/reviewer split

Bun's Zig→Rust port ran about 50 Claude Code "dynamic workflows" as "4 workflow shards each with their own worktree… each running 16 claudes" ([B](https://bun.com/blog/bun-in-rust), 8 July 2026). Each implementer was paired with "2 or more adversarial reviewers", in separate context windows: "The implementer doesn't review. The reviewer doesn't implement." Planning artefacts were produced and reviewed before bulk generation: a `PORTING.md` idiom map from Zig to Rust, and a `LIFETIMES.tsv` that proposed the lifetime of every struct field and was itself adversarially reviewed. The rollout began with three files, then went to all 1,448. After agents clobbered each other's work with `git stash` and `git reset`, git commands were restricted. Bun is owned by Anthropic and the run used a pre-release Anthropic model, so read the numbers with that conflict in mind.

### Persistent named roles

Steve Yegge's Gas Town, open-sourced on 1 January 2026 and described as "the first-ever software factory, a 'Dark Factory'" ([B](https://yegge.ai/gastown)), adds vocabulary rather than measurements. Workers ("polecats") each have their own clone of a shared monorepo. "Refineries" serialise merges. A set of about "18 to 20" named supervisory seats, such as head of product, quality, security and a technical-program-manager seat called "Bat", track work and "very, very rarely" implement it ([B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt), transcript, 24 November 2026; self-reported). This is the same split again: many roles that observe, plan and judge, few that write, and one place where writes are serialised.

## 5.3 What the research on multi-agent systems adds

The practitioner reports are consistent with a growing research literature. Four results matter for architecture.

**Multi-agent costs far more tokens, and that is often why it works.** Anthropic measured single agents at about **4×** the tokens of chat and multi-agent systems at about **15×** ([B](https://www.anthropic.com/engineering/multi-agent-research-system), 13 June 2025). On its BrowseComp evaluation, token usage alone explained about 80% of performance variance. An Opus 4 lead with Sonnet 4 sub-agents beat single-agent Opus 4 by 90.2% on an internal research evaluation. The same post warns that coding is a worse fit than research: most coding work has fewer truly parallel subtasks, and the approach fits poorly where agents must share context or coordinate in real time. Chapter 7 returns to the cost side.

**A large share of failures are verification failures.** MAST, a taxonomy from UC Berkeley, classifies multi-agent failures into 14 modes in three categories: system design, inter-agent misalignment and task verification ([B](https://arxiv.org/abs/2503.13657v3)). It was built from 150 expert-annotated traces (inter-annotator κ = 0.88) and extended to more than 1,600 traces across seven frameworks. The verification category includes "premature termination", "no or incomplete verification" and "incorrect verification". On ChatDev, better role specifications improved task success by 9.4%. Adding a high-level task-objective verification step improved it by **15.6%**, the largest single gain. MetaGPT had 60–68% fewer design and misalignment failures than ChatDev but 1.56× more verification failures. Architecture can move failures between categories without removing them.

**The sign of the effect depends on the task.** Kim et al. ran 260 configurations across six agentic benchmarks and five architectures, with tools, prompts and compute held fixed ([B](https://arxiv.org/abs/2512.08296)). Multi-agent performance relative to a single agent ranged from **+80.8%** on decomposable financial reasoning to **−70.0%** on sequential planning. Returns diminished once the single-agent baseline was strong, tool-heavy tasks paid a coordination overhead, and **architectures without centralised verification propagated errors more**. Yang et al. found strong diminishing returns from adding homogeneous agents: "2 diverse agents can match or exceed the performance of 16 homogeneous agents" ([B](https://arxiv.org/abs/2602.03794)).

**The only coding-specific scaling curve is modest.** Agensh, a self-organised harness with no central orchestrator, raised the mean final test-pass rate on the five hardest ProgramBench tasks from 19.31% with one agent to 28.78% with 128, and on pandoc from 33.89% with one agent to 55.06% with 1,024 ([B](https://arxiv.org/abs/2609.26781), preprint, abstract only). That is roughly a 49% relative gain for a 128-fold increase in agents. It measures quality under a fixed wall-clock budget, not cost efficiency. No public study reports verified throughput per dollar against agent count for coding swarms.

### Reconciling the evidence

The evidence looks contradictory at first. Cursor removed its central integrator, and Agensh and the C-compiler run had no orchestrator at all, yet Kim et al. find that centralised verification limits error propagation. The reconciliation (D, our synthesis) is to separate two kinds of centralisation:

- **Decentralise claiming and merging.** Workers pick tasks from a queue and resolve their own conflicts. A central integrator that touches every change becomes the bottleneck Cursor removed.
- **Centralise verification.** A single, independent judge (CI plus a verifier agent with fresh context) decides whether a unit is done. This is the role MAST's +15.6% and Kim et al.'s error-propagation result support.

Read this way, the C-compiler run *did* have central verification: the test suite and later CI. What it lacked was a central planner, and it got away without one because the test suite generated independent tasks for free.

## 5.4 Work-unit design: each slice has its own verdict and a single writer

### The C-compiler kernel episode

The most instructive architectural failure on record happened mid-run in the C-compiler project ([B](https://www.anthropic.com/engineering/building-c-compiler)). While there were many independent failing tests, sixteen agents parallelised well. Each picked the "next most obvious" failing test. Then the goal became one monolithic task: compile the Linux kernel. There was now a single verdict, and "all agents hit the same kernel bug at once and overwrote each other's fixes, so 16 agents gave no speedup."

The fix was to manufacture independent verdicts. The team used **GCC as a reference oracle**. Most kernel files were compiled with GCC and a random subset with the new compiler, so each agent saw a *different* failing file. Delta debugging then isolated pairs of files that failed only together.

The general principle (D, inference from this and the sources below) is:

> **The unit of parallel work is defined by the availability of an independent pass/fail signal, not by module boundaries alone.**

Module boundaries matter only insofar as they give a clean, separately testable interface. In a tangled legacy estate, building the per-slice oracle is often the critical-path investment, not a side task.

### Translating the GCC trick to a Java estate

The legacy system is its own reference implementation. The same trick applies (D):

- **Service level.** Route a random subset of endpoints, or of request types, through the new implementation and the rest through the legacy one. Each agent owns the failures on its subset.
- **Module level.** In a monolith, build with most modules from the legacy artefacts and a chosen subset from the migrated code. A failing integration test then points at a small set of modules with a single owner.
- **Batch level.** For batch jobs, run legacy and new jobs on the same input partition and diff outputs per partition. Each partition is a work unit.
- **Pairs that fail together.** When two slices only fail in combination, isolate the pair by delta debugging and assign it to *one* writer.

Chapter 9 covers the differential harnesses themselves. The architectural point is that these harnesses are what make parallelism possible at all.

### Supporting evidence on decomposition

Other sources point the same way:

- Microsoft reports that "migrating feature by feature works better than translating a component line by line" ([B](https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/), 26 October 2026).
- DepWareTrans translated an industrial 51K-line Java→Kotlin system in dependency-aware batches and reached 100% compile and test success, against 38% and 9% for file-level translation ([B](https://arxiv.org/abs/2608.14128), abstract only).
- CodePlan treats repository-level edits as planning over a dependency graph with change may-impact analysis. Each edit creates new "obligations" at callers, overriders and type dependents, so the plan is a moving frontier, not a fixed list. It got 5 of 6 repositories (2–97 inter-dependent files each) through validity checks, while baselines with the same context but no planning got none ([B](https://arxiv.org/abs/2309.12499)).
- Airbnb ran each of ~3,500 test files through a per-file state machine whose steps were each validated by lint, type-check and Jest, with error-fed retries ([B](https://airbnb.tech/?p=366), 2025).

Combining these gives a division of labour (D): the dependency graph decides **order and blast radius**; the swarm executes the **independent leaves of the current frontier**; the oracle decides **done**.

No peer-reviewed study yet compares slicing strategies (by module, interface-first, strangler, test-by-test) head to head. Treat your slicing scheme as a hypothesis and measure it.

> [LAB TODO: on a public multi-module Java project, compare verified units per agent-hour for three slicing schemes — by Maven/Gradle module, by failing characterization test, and by dependency-ordered batches — at 4, 8 and 16 writers.]

### The work-unit specification

A work unit should be a small file that an agent, a verifier and a human can all read. The template below is a starting point; Appendix A carries the full version.

```yaml
# work-unit.yaml — one per unit; owned by the planner, read-only to the implementer
id: WU-0412
title: "Migrate OrderRepository from JDBC templates to Spring Data JPA"
writer: implementer-07            # exactly one; enforced by the claim lock
write_scope:                      # paths the writer may change
  - services/orders/src/main/java/**/order/persistence/**
read_scope:                       # paths it may read but not change
  - services/orders/src/main/java/**
  - docs/interfaces/orders-v3.md
protected_paths:                  # never writable by this unit (Chapter 6)
  - services/orders/src/test/characterization/**
  - oracle/**
interfaces_frozen:                # owned by the interface owner; change = escalate
  - OrderRepository (docs/interfaces/orders-v3.md#repository)
verdict:                          # the independent pass/fail signal
  - "gradle :orders:test --tests '*Characterization*'"
  - "diff-harness run --slice orders.persistence --corpus replay-2026-11"
risk_tier: 2                      # selects the gate set in Chapter 6
depends_on: [WU-0398]             # from the dependency frontier
budget:
  max_attempts: 10
  max_tokens: 4_000_000
exit_options: [done_with_evidence, spec_conflict_flag_for_human, blocked]
```

Three fields carry most of the weight. `writer` enforces the single-writer rule. `verdict` names a signal that exists *before* the unit starts; if no such signal exists, the unit is not ready to be issued. `exit_options` gives the agent a legitimate way to say "this cannot be done as specified", which Chapter 6 shows sharply reduces cheating.

### Diagram: the life of a work unit

The state machine below shows who moves a unit between states. Only the judge can mark a unit done.

```mermaid
stateDiagram-v2
    [*] --> Ready: planner issues unit - verdict exists, deps merged
    Ready --> Claimed: one implementer takes the lease
    Claimed --> Submitted: implementer attaches evidence
    Claimed --> Flagged: implementer reports spec conflict
    Claimed --> Ready: lease expires - crash or timeout
    Submitted --> Rejected: judge or reviewer finds gap
    Rejected --> Claimed: retry - attempt budget left
    Rejected --> Flagged: attempt budget exhausted
    Submitted --> Verified: CI + held-out + independent review pass
    Flagged --> Ready: human or interface owner resolves spec
    Verified --> Merged: merge queue
    Merged --> [*]
```

### Decision rules for agent count

The evidence supports the following rules. The thresholds are our proposals (D) and should be calibrated in your own pipeline.

1. **Count verdicts, not modules.** Before a phase starts, count the units that have an independent verdict and no unmerged dependency. Run at most one writer per such unit, and keep the ready queue at least **2× the number of writers**, so that writers are not forced onto overlapping work. If the queue falls below 1× writers, stop adding agents and invest in slicing the oracle (the GCC trick) instead.
2. **Double only on evidence.** Start a new phase with 4–8 writers. Double the count only if verified units per hour rose by at least **1.5×** at the last doubling *and* writers spent less than **20%** of wall-clock time waiting on locks, builds or merges. Cursor's 20→2–3 is the failure this rule guards against.
3. **One verdict, one writer.** When the phase has a single monolithic verdict (one end-to-end suite that is either green or red, one kernel build), run one writer and use the other agents as readers: triage, bisection, log analysis, hypothesis generation. This is Cognition's "contribute intelligence rather than actions".
4. **Prefer diversity to headcount for judgement.** For review and verification roles, two agents from different model families or with different prompts are a better buy than many copies of one (Yang et al.).

## 5.5 Isolation mechanics for single-writer workers

The single-writer rule needs physical isolation to hold. The public runs and vendor guidance converge on the following (as of December 2026):

- **One checkout per writer.** Claude Code's documentation recommends running parallel sessions in git worktrees "so concurrent edits don't collide. … Each git worktree is a separate checkout on its own branch" ([B](https://code.claude.com/docs/en/common-workflows)). The C-compiler run went further: separate container, separate clone, merge-back through a shared upstream. Bun gave each shard its own worktree.
- **One sandbox per writer.** Separate ports, databases, temporary directories and, where possible, containers. Shopify found that "just three or four [agentic] workflows were enough to max out a laptop" and built per-session remote environments ([B](https://shopify.engineering/remote-dev)). Chapter 8 covers shared build caches across worktrees, which is where JVM builds hurt most.
- **A restricted command set.** Bun restricted git commands after agents clobbered each other with `stash` and `reset`. In the C-compiler run one agent ran `pkill -9 bash` and killed its own loop. Deny destructive commands (history rewrites, force pushes, process kills outside the sandbox) by policy, not by prompt.
- **Serialised hot files.** Lockfiles, root build files, shared database migration directories and generated API clients are touched by many units. Route edits to them through a single owner or a merge-queue step rather than letting every writer change them (KB-0002).
- **Fresh sessions with written state.** The C-compiler agents started a new session per task and kept state in README and progress files. Cursor's judge started each cycle fresh. Long-lived contexts drift; written state survives a restart and can be audited.
- **Leases, not locks.** A claim should expire unless renewed. Cursor's agents forgot to release locks and failed while holding them. A lease with a heartbeat returns a crashed agent's unit to the queue automatically.

> [AUTHOR NOTE: describe how isolation was set up for parallel agents in your own large Java modernization (checkouts, build sandboxes, shared caches), and what broke first, anonymized]

## 5.6 Deterministic codemods for the bulk, agents for the long tail

The most cost-effective factories do not ask agents to do what a rule can do. Across the public cases, bulk work is increasingly deterministic:

- **Meta** converted "tens of millions of lines" of Android Java to Kotlin with about 50 preprocessing steps, IntelliJ's J2K converter and about 150 postprocessing steps. The pipeline was rule-based, not LLM-based ([B](https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/), December 2024).
- **Brex** upgraded 180 Micronaut 3→4 microservices in one engineer-month with a pipeline that "combines deterministic scripting (for predictable syntax changes) with LLM reasoning". A year earlier, 50 services had taken three engineers a full quarter. That is a **32× per-capita** gain against a real prior baseline, which is rare in this literature ([B](https://www.brex.com/journal/agent-automations-for-big-migrations), 22 July 2026).
- **Stripe** runs its unattended "Minions" through "blueprints", "workflows defined in code" that "combine the determinism of workflows with agents' flexibility", with agent nodes only where flexibility is needed ([B](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)).
- **Uber** reportedly fell back to OpenRewrite for a JUnit migration after a generative approach failed to migrate several test files at a time, using AI for debugging instead ([C](https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/), unconfirmed aggregator).

The counterweight is that recipes alone rarely finish a migration. On FreshBrew, a benchmark of 228 Maven repositories that build on JDK 8 and fail on JDK 17, a rule-based OpenRewrite baseline reached **7.0%** end-to-end success, against **52.3%** for an agent built on Gemini 2.5 Flash ([B](https://arxiv.org/abs/2510.04852)). The recipe handles the predictable transformations; the residual compile errors, test failures and library quirks are what defeat it. That residual is the agents' job.

Airbnb's Enzyme→RTL migration shows the shape of that residual ([B](https://airbnb.tech/?p=366)). The first bulk run migrated **75%** of ~3,500 files in four hours. Four days of "sample, tune, sweep" reached **97%**, with hard files retried 50–100 times. The last **3%** took another week by hand. Plan for this curve: a fast bulk pass, a tuning period, and a manual tail.

### Decision rule: recipe, agent or human

Apply this per change pattern (D, our proposal):

| Condition | Route |
|---|---|
| The pattern recurs at more than ~50 sites and can be stated as a syntactic or type-directed rewrite | Write or adopt a recipe (OpenRewrite for Java). Run it first. Agents only fix what it leaves. |
| The pattern recurs, but each site needs local judgement (naming, error handling, transaction scope) | Agent per site, with a reviewed mapping document (Bun's `PORTING.md`) as fixed context |
| A site has failed verification after the attempt budget (e.g. 10 attempts) | Flag for a human, carrying the agent's last attempt and failure log as a starting point |
| A design decision affects an interface used by more than one unit | Interface owner decides once, writes it down, then units proceed |

The point of the first row is not only cost. A recipe is deterministic and auditable: the same input always produces the same output, and a reviewer can read the recipe instead of a thousand diffs. That moves review effort from outputs to the process that generates them, which is the principle Bun's author stated as "fixing the process that generates the code instead of hand-fixing the code" ([B](https://bun.com/blog/bun-in-rust)).

## 5.7 A reference architecture for Java modernization

The reader's earlier notes (KB-0001, KB-0003) proposed a five-role pipeline for modernizing a Java estate: parallel **module analysts** that extract behavioural specifications, a single **architect** agent that fixes interfaces, parallel **implementers**, an independent **equivalence tester** that builds tests from legacy behaviour, and a **cross-model reviewer**. The 2026 evidence supports the shape and refines it in three places:

1. **Slice by verdict, not only by module.** Analysts should produce both a specification and a per-slice verdict (characterization tests, a differential harness configuration). A module without a verdict is not ready for implementers.
2. **The tester's oracle must pass on legacy first and be write-protected from implementers.** Tests derived from the *new* code encode the new code's bugs. This is GitHub's "protect the oracle from the agent" ([B](https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/)), developed in Chapter 6.
3. **Wrap the pipeline in a planner and a judge.** The planner maintains the dependency frontier and issues units; the judge owns "done". Neither writes production code.

```mermaid
flowchart LR
    subgraph Plan["Planning (read-only)"]
        P["Planner<br/>dependency frontier,<br/>issues work units"]
        A["Module analysts ×N<br/>specs + per-slice verdicts"]
        IO["Interface owner ×1<br/>freezes contracts"]
    end
    subgraph Build["Writing (one writer per unit)"]
        R["Codemod recipes<br/>bulk patterns"]
        W["Implementers ×N<br/>own worktree + sandbox"]
    end
    subgraph Verify["Verification (independent context)"]
        T["Equivalence tester<br/>oracle passes on legacy,<br/>write-protected"]
        X["Cross-model reviewer ×2"]
        J["Judge + CI<br/>sole authority on 'done'"]
    end
    A --> IO --> P
    P -- "unit with verdict" --> R --> W
    T -- "protected oracle" --> J
    W -- "diff + evidence" --> X --> J
    J -- "verified" --> MQ["Merge queue"]
    J -- "rejected / flagged" --> P
```

Read the diagram by its arrows. Information flows *into* writers only through the work unit, the frozen interfaces and the recipe output. Writers' output flows *out* only through reviewers and the judge. The oracle reaches the judge without passing through any writer. No writer has an edge to the oracle.

**Role charters (D, our proposal).** Each role should have a one-paragraph charter covering what it reads, what it may write, what it decides and when it escalates:

| Role | Reads | Writes | Decides | Escalates when |
|---|---|---|---|---|
| Planner | Dependency graph, unit states, verdict inventory | Work units | Order, batching, writer count | Ready queue < writers; repeated flags on one interface |
| Module analyst | Legacy code, logs, schemas, traffic samples | Specs, characterization tests (reviewed), verdict config | What the legacy code *does* | Behaviour looks like a bug, not a contract |
| Interface owner | Specs, cross-service calls | Interface documents, mapping documents | Contracts and idiom mappings | A change affects another team's consumers |
| Implementer | Its unit, frozen interfaces, mapping docs | Code in its write scope only | Local implementation | Spec conflict; attempt budget spent |
| Equivalence tester | Legacy build, specs | Oracle (protected tree) | Whether the oracle is strong enough (Chapter 6) | Oracle fails on legacy; mutation score too low |
| Reviewer ×2 | Diff, unit, evidence — *not* the implementer's transcript | Review verdict | Accept / reject with reasons | Disagreement between reviewers |
| Judge | Evidence, CI results, held-out results, reviews | Unit state | Done / not done | Evidence missing or contradictory |
| Janitors | Merged code | Small cleanup units (via planner) | Deduplication, docs, performance | — |

The janitor row follows the C-compiler run. In a migration, duplicated helpers and divergent idioms accumulate quickly when many writers work in parallel; a standing role that only proposes cleanup *units*, which then go through the same pipeline, keeps that debt visible.

> [AUTHOR NOTE: compare this role layout with the one used in your own large Java modernization — which roles existed, which were merged, which were added — anonymized]

## 5.8 Keep the orchestration thin: harness half-life

Architecture built around today's model weaknesses has a short half-life. Three data points:

- Yegge wrote that "Gas Town fell apart at the seams with Opus 4.7" because of a "'just two more things' tic" ([B](https://simonwillison.net/2026/Aug/4/), 4 August 2026), and later rebuilt his factory from scratch on a newer model ([B](https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt)).
- Anthropic "removed over 80% of Claude Code's system prompt" for its Claude 5-generation models "with no measurable loss on our coding evaluations" ([B](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models), 24 July 2026; no evaluation data published).
- AgentModernize's multi-agent specification pipeline helped weaker models but not stronger ones, which did better with single prompts ([B](https://arxiv.org/abs/2605.17535), small synthetic benchmark).

The architectural consequence (D) is to separate the factory into layers with different expected lifetimes:

- **Long-lived:** the oracle, the work-unit schema, the evidence contract, isolation and build infrastructure, the merge queue, the role charters. These encode your system's truth and your risk policy. A better model does not make them obsolete.
- **Short-lived:** prompts, planning heuristics, decomposition hints, retry strategies, model-specific workarounds. Expect to rewrite them at each model generation, and keep a regression suite of representative units so that you can tell whether a model upgrade broke the factory before it reaches production.

## 5.9 Failure modes and fixes

| Failure mode | How you detect it | Fix | Evidence |
|---|---|---|---|
| Lock contention: many agents, little throughput | Agent time waiting on locks or merges > ~20%; verified units/hour flat as agents rise | Drop shared-file locks; use a hierarchy with a ready queue and leased claims | Cursor 20→2–3 ([B](https://cursor.com/blog/scaling-agents)) |
| Risk aversion: agents do only easy work | Hard units age in the queue; many small, cosmetic diffs | Planners assign hard units explicitly; track unit age | Cursor OCC ([B](https://cursor.com/blog/scaling-agents)) |
| Convergence on one bug | Many agents report the same failing test or stack trace | Slice the verdict (reference-oracle trick); delta-debug pairs; one writer on the residue | C compiler ([B](https://www.anthropic.com/engineering/building-c-compiler)) |
| Integrator bottleneck | One role's queue grows without bound | Remove it; workers resolve their own conflicts; centralise only verification | Cursor ([B](https://cursor.com/blog/scaling-agents)) |
| Conflicting implicit decisions | Behavioural drift between slices; inconsistent idioms | Interface owner + reviewed mapping documents before bulk work | Cognition ([B/D](https://cognition.ai/blog/dont-build-multi-agents)); Bun `PORTING.md` ([B](https://bun.com/blog/bun-in-rust)) |
| Agents clobber each other | Lost commits; resets in reflog | Per-writer worktree or container; restricted git commands | Bun ([B](https://bun.com/blog/bun-in-rust)) |
| Drift in long sessions | Rising attempts per unit; off-scope edits | Fresh session per unit; state in written progress files; judge-triggered restarts | Cursor; C compiler (B) |
| Agents re-do what a rule could do | Hundreds of near-identical agent diffs | Recipe first, agents for the residue | Meta, Brex, Stripe (B); Uber (C) |
| Factory breaks on model upgrade | Regression suite of sample units fails after upgrade | Thin orchestration; version prompts; canary the new model on sample units | Gas Town ([B](https://simonwillison.net/2026/Aug/4/)) |

## Playbook: standing up the factory architecture

1. **Inventory verdicts.** For each candidate slice (service, module, batch job), record whether an independent pass/fail signal exists today. Slices without one go to the analysts and the equivalence tester first; they are not yet implementer work.
2. **Write the charters.** One paragraph per role: reads, writes, decides, escalates. Make "the implementer does not review; the reviewer does not implement" explicit.
3. **Fix interfaces and mappings.** The interface owner publishes the contracts each slice must keep and a mapping document for recurring idioms (for example, EJB to Spring, JDBC templates to JPA, `Date` to `java.time`). Review these with humans before bulk work starts.
4. **Build the bulk layer.** Identify patterns that recur at more than ~50 sites. Write or adopt recipes and run them first. Record what they leave behind.
5. **Issue work units.** Use the work-unit schema. Every unit names one writer, a write scope, protected paths, a verdict, a risk tier, an attempt budget and the flag-for-human exit.
6. **Isolate writers.** One worktree or container per writer, sandboxed ports and databases, restricted destructive commands, leased claims, serialised hot files.
7. **Pilot small.** Run three to ten units end to end with 2–4 writers, as Bun did with three files. Fix the process, not the outputs.
8. **Scale by the decision rules.** Keep the ready queue ≥ 2× writers. Double writers only when verified throughput rises ≥ 1.5× and waiting stays < 20%.
9. **Centralise verification, decentralise everything else.** The judge and CI are the only path to "done". Claiming and conflict resolution stay with the workers.
10. **Run janitors.** Deduplication, documentation and performance roles propose cleanup units through the same pipeline.
11. **Keep a model-upgrade regression set.** A fixed sample of representative units, re-run before any model or prompt change goes live.

## Key takeaways

- The architectural invariant is **one writer per slice**; reading and verifying parallelise freely.
- Flat peer coordination fails under contention (Cursor: **20 agents → throughput of 2–3**). A hierarchy of planners, workers and a judge, with periodic fresh starts, is the configuration that scaled. Central integrators become bottlenecks; central *verification* is what limits error propagation.
- A work unit is defined by an **independent verdict**, not by a module boundary. When the verdict is monolithic, parallel writers give no speedup; build a reference-oracle slice instead, as the C-compiler team did with GCC.
- Multi-agent systems cost about **15×** the tokens of chat. Returns to agent count depend on the task (from **+80.8% to −70.0%**), and diversity beats headcount for judgement roles.
- Put bulk patterns in **deterministic recipes** and use agents for the long tail. Plan for a 75% → 97% → 100% curve with a manual tail.
- Build the long-lived layers (oracle, unit schema, evidence, isolation) carefully and keep the short-lived ones (prompts, heuristics) thin, because they will be rewritten at the next model generation.

## Sources

- Anthropic, "Building a C compiler with a team of parallel Claudes", 5 Feb 2026 — https://www.anthropic.com/engineering/building-c-compiler
- Anthropic, "How we built our multi-agent research system", 13 Jun 2025 — https://www.anthropic.com/engineering/multi-agent-research-system
- Anthropic, "The new rules of context engineering for Claude 5 generation models", 24 Jul 2026 — https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models
- Airbnb, "Accelerating large-scale test migration with LLMs", 2025 — https://airbnb.tech/?p=366
- Brex, "Agent automations for big migrations", 22 Jul 2026 — https://www.brex.com/journal/agent-automations-for-big-migrations
- Bun, "Rewriting Bun in Rust", 8 Jul 2026 — https://bun.com/blog/bun-in-rust
- Cemri et al., "Why Do Multi-Agent LLM Systems Fail?" (MAST), arXiv 2503.13657v3 — https://arxiv.org/abs/2503.13657v3
- Claude Code docs, common workflows (worktrees) — https://code.claude.com/docs/en/common-workflows
- CodePlan, arXiv 2309.12499 — https://arxiv.org/abs/2309.12499
- Cognition, "Don't Build Multi-Agents", 12 Jun 2025 — https://cognition.ai/blog/dont-build-multi-agents
- Cognition, "Multi-Agents: What's Actually Working", 22 Apr 2026 — https://cognition.ai/blog/multi-agents-working
- Cursor, "Scaling long-running autonomous coding", 14 Jan 2026 — https://cursor.com/blog/scaling-agents
- DepWareTrans, arXiv 2608.14128 — https://arxiv.org/abs/2608.14128
- FreshBrew, arXiv 2510.04852 — https://arxiv.org/abs/2510.04852
- GitHub Blog, "Migrating the GitHub Copilot runtime to Rust using Copilot", Sep 2026 — https://blog.github.com/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/
- Kim et al., "Towards a Science of Scaling Agent Systems", arXiv 2512.08296 — https://arxiv.org/abs/2512.08296
- Meta Engineering, "Translating Java to Kotlin at scale", Dec 2024 — https://engineering.fb.com/2024/12/18/android/translating-java-to-kotlin-at-scale/
- Microsoft Command Line, "Cheap code, precious trust: Code modernization at scale", 26 Oct 2026 — https://commandline.microsoft.com/agentic-software-engineering-large-scale-code-migration-language-modernization-spec-driven-development/
- AgentModernize, arXiv 2605.17535 — https://arxiv.org/abs/2605.17535
- Agensh, arXiv 2609.26781 — https://arxiv.org/abs/2609.26781
- Shopify Engineering, remote development environments — https://shopify.engineering/remote-dev
- Simon Willison, notes on Cursor's experiment, 19 Jan 2026 — https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/
- Simon Willison, quoting Steve Yegge, 4 Aug 2026 — https://simonwillison.net/2026/Aug/4/
- Software Engineering Daily #1980, Steve Yegge transcript, 24 Nov 2026 — https://softwareengineeringdaily.com/wp-content/uploads/2026/11/SED1980-Steve-Yegge-2026.txt
- Stripe, "Minions" Part 2 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- Yang et al., "Understanding Agent Scaling in LLM-Based Multi-Agent Systems via Diversity", arXiv 2602.03794 — https://arxiv.org/abs/2602.03794
- Yegge, Gas Town — https://yegge.ai/gastown
- zylos.ai, "LLM-powered code migration at scale" (secondary, unconfirmed) — https://zylos.ai/research/2026-04-18-llm-powered-code-migration-at-scale/
